import * as fs from "fs";
import * as path from "path";
import { Worker } from "worker_threads";
import {
  IStoragePersistenceAdapter,
  EventLogRecord,
  StorageStats,
} from "./storage-persistence-adapter.interface";
import {
  ResearchRecord,
  ResearchFilter,
  KnowledgeItem,
  KnowledgeRelation,
  ADRRecord,
  ADRVote,
  SessionRecord,
  AgentTask,
} from "../types";
import { MigrationManager } from "../migrations/migration-manager";

export interface NodeSqliteStorageAdapterOptions {
  dbPath: string;
  busyTimeoutMs?: number;
  synchronous?: "NORMAL" | "FULL" | "OFF";
  autoRunMigrations?: boolean;
  useWorker?: boolean;
  maxQueueSize?: number;
}

export function isSqliteSupported(): { supported: boolean; reason?: string } {
  const versionParts = process.versions.node.split(".").map(Number);
  const [major, minor] = versionParts;
  if (major < 22 || (major === 22 && minor < 5)) {
    return {
      supported: false,
      reason: `Native 'node:sqlite' requires Node.js >= 22.5.0 (current runtime: Node.js ${process.version}). JSON backend is supported and recommended for this environment.`,
    };
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require("node:sqlite");
    return { supported: true };
  } catch (err: any) {
    return {
      supported: false,
      reason: `Failed to load 'node:sqlite': ${err.message}`,
    };
  }
}

interface WorkerPendingRequest {
  resolve: (val: any) => void;
  reject: (err: any) => void;
  timer: NodeJS.Timeout;
}

const SQLITE_WORKER_INLINE = `
const { parentPort } = require('worker_threads');
let db = null;

parentPort.on('message', (msg) => {
  if (!msg || !msg.id) return;
  const { id, type } = msg;

  try {
    switch (type) {
      case 'init': {
        const { dbPath, synchronous = 'NORMAL', busyTimeoutMs = 5000 } = msg;
        const { DatabaseSync } = require('node:sqlite');
        db = new DatabaseSync(dbPath);
        db.exec(\`
          PRAGMA journal_mode = WAL;
          PRAGMA synchronous = \${synchronous};
          PRAGMA busy_timeout = \${busyTimeoutMs};
          PRAGMA foreign_keys = ON;
        \`);
        parentPort.postMessage({ id, success: true });
        break;
      }
      case 'exec': {
        if (!db) throw new Error('Database not initialized in worker');
        db.exec(msg.sql);
        parentPort.postMessage({ id, success: true });
        break;
      }
      case 'run': {
        if (!db) throw new Error('Database not initialized in worker');
        const stmt = db.prepare(msg.sql);
        const result = stmt.run(...(msg.params || []));
        parentPort.postMessage({
          id,
          success: true,
          result: {
            changes: result.changes,
            lastInsertRowid: result.lastInsertRowid ? String(result.lastInsertRowid) : undefined,
          },
        });
        break;
      }
      case 'get': {
        if (!db) throw new Error('Database not initialized in worker');
        const stmt = db.prepare(msg.sql);
        const row = stmt.get(...(msg.params || []));
        parentPort.postMessage({ id, success: true, result: row || null });
        break;
      }
      case 'all': {
        if (!db) throw new Error('Database not initialized in worker');
        const stmt = db.prepare(msg.sql);
        const rows = stmt.all(...(msg.params || []));
        parentPort.postMessage({ id, success: true, result: rows || [] });
        break;
      }
      case 'transaction': {
        if (!db) throw new Error('Database not initialized in worker');
        const { statements } = msg;
        db.exec('BEGIN IMMEDIATE TRANSACTION;');
        try {
          const results = [];
          for (const s of statements) {
            if (s.params && s.params.length > 0) {
              const stmt = db.prepare(s.sql);
              results.push(stmt.run(...s.params));
            } else {
              db.exec(s.sql);
              results.push({ changes: 0 });
            }
          }
          db.exec('COMMIT;');
          parentPort.postMessage({ id, success: true, result: results });
        } catch (txErr) {
          try { db.exec('ROLLBACK;'); } catch (_) {}
          throw txErr;
        }
        break;
      }
      case 'close': {
        if (db) {
          try { db.close(); } finally { db = null; }
        }
        parentPort.postMessage({ id, success: true });
        break;
      }
      default:
        throw new Error('Unknown message type: ' + type);
    }
  } catch (err) {
    parentPort.postMessage({
      id,
      success: false,
      error: err.message,
      code: err.code || 'ERR_SQLITE_WORKER',
    });
  }
});
`;

export class NodeSqliteStorageAdapter implements IStoragePersistenceAdapter {
  public readonly backendName = "sqlite" as const;
  private db: any = null;
  private dbPath: string;
  private busyTimeoutMs: number;
  private synchronous: string;
  private autoRunMigrations: boolean;
  private transactionDepth: number = 0;
  private migrationManager: MigrationManager;
  private useWorker: boolean;
  private worker: Worker | null = null;
  private pendingRequests = new Map<number, WorkerPendingRequest>();
  private nextRequestId = 1;
  private maxQueueSize: number;

  constructor(options: NodeSqliteStorageAdapterOptions) {
    this.dbPath = options.dbPath;
    this.busyTimeoutMs = options.busyTimeoutMs ?? 5000;
    this.synchronous = options.synchronous ?? "NORMAL";
    this.autoRunMigrations = options.autoRunMigrations ?? true;
    this.useWorker = options.useWorker ?? true;
    this.maxQueueSize = options.maxQueueSize ?? 250;
    this.migrationManager = new MigrationManager();
  }

  public initialize(): void {
    if (this.db) return;

    // Check runtime capability first
    const capability = isSqliteSupported();
    if (!capability.supported) {
      throw new Error(`[OpenMemory Storage] Cannot initialize SQLite backend: ${capability.reason}`);
    }

    // Ensure directory exists
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Load DatabaseSync dynamically from node:sqlite
    let DatabaseSync: any;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const sqliteModule = require("node:sqlite");
      DatabaseSync = sqliteModule.DatabaseSync;
    } catch (err: any) {
      throw new Error(
        `Failed to load native 'node:sqlite' module. Ensure you are running Node.js >= 22.5.0. Error: ${err.message}`
      );
    }

    this.db = new DatabaseSync(this.dbPath);

    // Apply performance and concurrency pragmas
    // Note: Main thread busy_timeout is set to 0 so native SQLite never blocks
    // the V8 Event Loop with synchronous C++ sleep under lock contention.
    // Non-blocking retries are handled asynchronously via withAsyncRetry().
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = ${this.synchronous};
      PRAGMA busy_timeout = 0;
      PRAGMA foreign_keys = ON;
    `);

    // Run schema migrations
    if (this.autoRunMigrations) {
      this.migrationManager.runMigrations(this.db);
    }

    // Initialize Worker Thread for non-blocking asynchronous operations
    if (this.useWorker) {
      try {
        this.worker = new Worker(SQLITE_WORKER_INLINE, { eval: true });
        this.worker.on("message", (msg: any) => {
          if (!msg || !msg.id) return;
          const req = this.pendingRequests.get(msg.id);
          if (req) {
            clearTimeout(req.timer);
            this.pendingRequests.delete(msg.id);
            if (msg.success) {
              req.resolve(msg.result);
            } else {
              const err: any = new Error(msg.error);
              err.code = msg.code;
              req.reject(err);
            }
          }
        });

        this.worker.on("error", (err: Error) => {
          for (const [, req] of this.pendingRequests.entries()) {
            clearTimeout(req.timer);
            req.reject(new Error(`SQLite worker fatal error: ${err.message}`));
          }
          this.pendingRequests.clear();
        });

        this.worker.on("exit", (code: number) => {
          if (code !== 0) {
            for (const [, req] of this.pendingRequests.entries()) {
              clearTimeout(req.timer);
              req.reject(new Error(`SQLite worker exited with code ${code}`));
            }
            this.pendingRequests.clear();
          }
        });

        // Initialize DB inside worker thread
        this.sendWorkerMessage("init", {
          dbPath: this.dbPath,
          synchronous: this.synchronous,
          busyTimeoutMs: this.busyTimeoutMs,
        }).catch((err) => {
          if (err?.message?.includes("closed")) return;
          console.warn("[NodeSqliteStorageAdapter] Failed to initialize worker thread, fallback to in-thread:", err);
          this.useWorker = false;
          if (this.worker) {
            this.worker.terminate();
            this.worker = null;
          }
        });
      } catch (workerErr) {
        console.warn("[NodeSqliteStorageAdapter] Worker instantiation failed, fallback to in-thread:", workerErr);
        this.useWorker = false;
        this.worker = null;
      }
    }
  }

  public sendWorkerMessage<T = any>(type: string, payload: Record<string, any>, timeoutMs = 15000): Promise<T> {
    if (!this.worker) {
      return Promise.reject(new Error("SQLite worker is not initialized or unavailable"));
    }
    if (this.pendingRequests.size >= this.maxQueueSize) {
      return Promise.reject(new Error(`SQLite worker queue saturated: maximum capacity (${this.maxQueueSize}) exceeded.`));
    }
    const id = this.nextRequestId++;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(id);
        const err: any = new Error(`SQLite worker request timed out after ${timeoutMs}ms (type: ${type})`);
        err.code = "SQLITE_BUSY_TIMEOUT";
        reject(err);
      }, timeoutMs);

      this.pendingRequests.set(id, { resolve, reject, timer });
      this.worker!.postMessage({ id, type, ...payload });
    });
  }

  public async closeAsync(): Promise<void> {
    if (this.worker) {
      try {
        await this.sendWorkerMessage("close", {}, 2000);
      } catch (_) {}
      try {
        await this.worker.terminate();
      } catch (_) {}
      this.worker = null;
    }
    for (const [, req] of this.pendingRequests.entries()) {
      clearTimeout(req.timer);
      req.reject(new Error("NodeSqliteStorageAdapter closed"));
    }
    this.pendingRequests.clear();

    if (this.db) {
      try {
        this.db.close();
      } finally {
        this.db = null;
        this.transactionDepth = 0;
      }
    }
  }

  public close(): void {
    if (this.worker) {
      try {
        this.sendWorkerMessage("close", {}, 500).catch(() => {});
        this.worker.terminate().catch(() => {});
      } catch (_) {}
      this.worker = null;
    }
    for (const [, req] of this.pendingRequests.entries()) {
      clearTimeout(req.timer);
      req.reject(new Error("NodeSqliteStorageAdapter closed"));
    }
    this.pendingRequests.clear();

    if (this.db) {
      try {
        this.db.close();
      } finally {
        this.db = null;
        this.transactionDepth = 0;
      }
    }
  }

  public isOpen(): boolean {
    return this.db !== null;
  }

  public getRawDatabase(): any {
    this.assertOpen();
    return this.db;
  }

  private assertOpen(): void {
    if (!this.db) {
      throw new Error("NodeSqliteStorageAdapter is not initialized or database is closed.");
    }
  }

  // ==========================================
  // TRANSACTIONS & SAVEPOINTS
  // ==========================================

  public beginTransaction(): void {
    this.assertOpen();
    if (this.transactionDepth === 0) {
      this.db.exec("BEGIN IMMEDIATE TRANSACTION;");
    } else {
      this.db.exec(`SAVEPOINT sp_${this.transactionDepth};`);
    }
    this.transactionDepth++;
  }

  public commitTransaction(): void {
    this.assertOpen();
    if (this.transactionDepth <= 0) {
      throw new Error("Cannot commit: No active transaction.");
    }
    this.transactionDepth--;
    if (this.transactionDepth === 0) {
      this.db.exec("COMMIT;");
    } else {
      this.db.exec(`RELEASE SAVEPOINT sp_${this.transactionDepth};`);
    }
  }

  public rollbackTransaction(): void {
    this.assertOpen();
    if (this.transactionDepth <= 0) {
      throw new Error("Cannot rollback: No active transaction.");
    }
    this.transactionDepth--;
    if (this.transactionDepth === 0) {
      this.db.exec("ROLLBACK;");
    } else {
      this.db.exec(`ROLLBACK TO SAVEPOINT sp_${this.transactionDepth};`);
      this.db.exec(`RELEASE SAVEPOINT sp_${this.transactionDepth};`);
    }
  }

  public withTransaction<T>(operation: () => T): T {
    this.beginTransaction();
    try {
      const result = operation();
      this.commitTransaction();
      return result;
    } catch (err) {
      this.rollbackTransaction();
      throw err;
    }
  }

  public async withAsyncRetry<T>(operation: () => Promise<T> | T, timeoutMs: number = this.busyTimeoutMs): Promise<T> {
    const deadline = Date.now() + timeoutMs;
    while (true) {
      try {
        this.beginTransaction();
        try {
          const res = await operation();
          this.commitTransaction();
          return res;
        } catch (innerErr) {
          try {
            this.rollbackTransaction();
          } catch (_) {}
          throw innerErr;
        }
      } catch (err: any) {
        const isBusy =
          err &&
          (err.message?.includes("locked") ||
            err.message?.includes("busy") ||
            err.code === "ERR_SQLITE_ERROR" ||
            err.code === "SQLITE_BUSY");
        if (isBusy) {
          if (Date.now() >= deadline) {
            const timeoutErr: any = new Error(`SQLite transaction timed out after ${timeoutMs}ms: ${err.message}`);
            timeoutErr.code = "SQLITE_BUSY";
            throw timeoutErr;
          }
          // Non-blocking sleep: event loop continues pumping heartbeats!
          await new Promise((r) => setTimeout(r, 20));
        } else {
          throw err;
        }
      }
    }
  }

  public async withTransactionAsync<T>(operation: () => Promise<T>): Promise<T> {
    return this.withAsyncRetry(operation);
  }

  // ==========================================
  // RESEARCH DOMAIN
  // ==========================================

  public saveResearch(record: ResearchRecord): void {
    this.assertOpen();
    this.withTransaction(() => {
      const payloadStr = JSON.stringify(record);
      const schemaVer = record.schemaVersion || 1;

      const stmt = this.db.prepare(`
        INSERT INTO researches (
          id, schema_version, topic, category, summary, status,
          session_id, agent_id, created_at, updated_at, payload_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          schema_version = excluded.schema_version,
          topic = excluded.topic,
          category = excluded.category,
          summary = excluded.summary,
          status = excluded.status,
          session_id = excluded.session_id,
          agent_id = excluded.agent_id,
          updated_at = excluded.updated_at,
          payload_json = excluded.payload_json;
      `);

      stmt.run(
        record.id,
        schemaVer,
        record.topic,
        record.category,
        record.summary || "",
        record.status,
        record.sessionId,
        record.agentId,
        record.createdAt,
        record.updatedAt,
        payloadStr
      );

      // Upsert embedded items
      if (record.items && Array.isArray(record.items)) {
        for (const item of record.items) {
          this.saveKnowledgeItem(item, record.id);
        }
      }

      // Upsert embedded relations
      if (record.relations && Array.isArray(record.relations)) {
        for (const rel of record.relations) {
          this.saveKnowledgeRelation(rel);
        }
      }
    });
  }

  public getResearch(id: string): ResearchRecord | null {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT payload_json FROM researches WHERE id = ?;`);
    const row = stmt.get(id);
    if (!row || !row.payload_json) return null;
    try {
      return JSON.parse(row.payload_json) as ResearchRecord;
    } catch {
      return null;
    }
  }

  public listResearches(filter?: ResearchFilter): ResearchRecord[] {
    this.assertOpen();
    let query = `SELECT payload_json FROM researches WHERE 1=1`;
    const params: any[] = [];

    if (filter) {
      if (filter.researchId) {
        query += ` AND id = ?`;
        params.push(filter.researchId);
      }
      if (filter.category) {
        query += ` AND category = ?`;
        params.push(filter.category);
      }
      if (filter.status) {
        query += ` AND status = ?`;
        params.push(filter.status);
      }
      if (filter.sessionId) {
        query += ` AND session_id = ?`;
        params.push(filter.sessionId);
      }
      if (filter.agentId) {
        query += ` AND agent_id = ?`;
        params.push(filter.agentId);
      }
      if (filter.topic) {
        query += ` AND LOWER(topic) LIKE ?`;
        params.push(`%${filter.topic.toLowerCase()}%`);
      }
    }

    query += ` ORDER BY updated_at DESC`;

    if (filter?.limit && filter.limit > 0) {
      query += ` LIMIT ?`;
      params.push(filter.limit);
    }

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params);

    const records: ResearchRecord[] = [];
    for (const r of rows) {
      try {
        records.push(JSON.parse(r.payload_json));
      } catch (_) {}
    }
    return records;
  }

  public deleteResearch(id: string): boolean {
    this.assertOpen();
    return this.withTransaction(() => {
      const stmt = this.db.prepare(`DELETE FROM researches WHERE id = ?;`);
      const res = stmt.run(id);
      return res.changes > 0;
    });
  }

  public async saveResearchAsync(record: ResearchRecord): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveResearch(record);
    });
  }

  public async getResearchAsync(id: string): Promise<ResearchRecord | null> {
    return this.getResearch(id);
  }

  public async listResearchesAsync(filter?: ResearchFilter): Promise<ResearchRecord[]> {
    return this.listResearches(filter);
  }

  public async deleteResearchAsync(id: string): Promise<boolean> {
    return this.withAsyncRetry(() => {
      return this.deleteResearch(id);
    });
  }

  // ==========================================
  // KNOWLEDGE ITEMS & RELATIONS DOMAIN
  // ==========================================

  public saveKnowledgeItem(item: KnowledgeItem, researchId?: string): void {
    this.assertOpen();
    const payloadStr = JSON.stringify(item);
    const createdAt = item.provenance?.timestamp || new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO knowledge_items (
        id, research_id, type, classification, title, content,
        lifecycle_state, valid_from, valid_until, recorded_at, created_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        research_id = COALESCE(excluded.research_id, knowledge_items.research_id),
        type = excluded.type,
        classification = excluded.classification,
        title = excluded.title,
        content = excluded.content,
        lifecycle_state = excluded.lifecycle_state,
        valid_from = excluded.valid_from,
        valid_until = excluded.valid_until,
        recorded_at = excluded.recorded_at,
        payload_json = excluded.payload_json;
    `);

    stmt.run(
      item.id,
      researchId || null,
      item.type || null,
      item.classification || null,
      item.title,
      item.content,
      item.lifecycleState || "ACTIVE",
      item.validFrom || null,
      item.validUntil || null,
      item.recordedAt || null,
      createdAt,
      payloadStr
    );
  }

  public getKnowledgeItem(id: string): KnowledgeItem | null {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT payload_json FROM knowledge_items WHERE id = ?;`);
    const row = stmt.get(id);
    if (!row || !row.payload_json) return null;
    try {
      return JSON.parse(row.payload_json) as KnowledgeItem;
    } catch {
      return null;
    }
  }

  public listKnowledgeItems(researchId?: string): KnowledgeItem[] {
    this.assertOpen();
    let query = `SELECT payload_json FROM knowledge_items`;
    const params: any[] = [];
    if (researchId) {
      query += ` WHERE research_id = ?`;
      params.push(researchId);
    }
    query += ` ORDER BY created_at DESC;`;

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params);
    const items: KnowledgeItem[] = [];
    for (const r of rows) {
      try {
        items.push(JSON.parse(r.payload_json));
      } catch (_) {}
    }
    return items;
  }

  public deleteKnowledgeItem(id: string): boolean {
    this.assertOpen();
    const stmt = this.db.prepare(`DELETE FROM knowledge_items WHERE id = ?;`);
    const res = stmt.run(id);
    return res.changes > 0;
  }

  public saveKnowledgeRelation(relation: KnowledgeRelation): void {
    this.assertOpen();
    const payloadStr = JSON.stringify(relation);
    const stmt = this.db.prepare(`
      INSERT INTO knowledge_relations (
        id, relation_type, source_id, target_id, target_research_id, rationale, created_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        relation_type = excluded.relation_type,
        source_id = excluded.source_id,
        target_id = excluded.target_id,
        target_research_id = excluded.target_research_id,
        rationale = excluded.rationale,
        payload_json = excluded.payload_json;
    `);

    stmt.run(
      relation.id,
      relation.relationType,
      relation.sourceItemId,
      relation.targetItemId,
      relation.targetResearchRecordId || null,
      relation.rationale || null,
      relation.createdAt || new Date().toISOString(),
      payloadStr
    );
  }

  public listKnowledgeRelations(sourceId?: string, targetId?: string): KnowledgeRelation[] {
    this.assertOpen();
    let query = `SELECT payload_json FROM knowledge_relations WHERE 1=1`;
    const params: any[] = [];
    if (sourceId) {
      query += ` AND source_id = ?`;
      params.push(sourceId);
    }
    if (targetId) {
      query += ` AND target_id = ?`;
      params.push(targetId);
    }
    query += ` ORDER BY created_at DESC;`;

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params);
    const relations: KnowledgeRelation[] = [];
    for (const r of rows) {
      try {
        relations.push(JSON.parse(r.payload_json));
      } catch (_) {}
    }
    return relations;
  }

  public deleteKnowledgeRelation(id: string): boolean {
    this.assertOpen();
    const stmt = this.db.prepare(`DELETE FROM knowledge_relations WHERE id = ?;`);
    const res = stmt.run(id);
    return res.changes > 0;
  }

  public async saveKnowledgeItemAsync(item: KnowledgeItem, researchId?: string): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveKnowledgeItem(item, researchId);
    });
  }

  public async getKnowledgeItemAsync(id: string): Promise<KnowledgeItem | null> {
    return this.getKnowledgeItem(id);
  }

  public async listKnowledgeItemsAsync(researchId?: string): Promise<KnowledgeItem[]> {
    return this.listKnowledgeItems(researchId);
  }

  public async deleteKnowledgeItemAsync(id: string): Promise<boolean> {
    return this.withAsyncRetry(() => {
      return this.deleteKnowledgeItem(id);
    });
  }

  public async saveKnowledgeRelationAsync(relation: KnowledgeRelation): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveKnowledgeRelation(relation);
    });
  }

  public async listKnowledgeRelationsAsync(sourceId?: string, targetId?: string): Promise<KnowledgeRelation[]> {
    return this.listKnowledgeRelations(sourceId, targetId);
  }

  public async deleteKnowledgeRelationAsync(id: string): Promise<boolean> {
    return this.withAsyncRetry(() => {
      return this.deleteKnowledgeRelation(id);
    });
  }

  // ==========================================
  // ADR DOMAIN & GOVERNANCE
  // ==========================================

  public saveADR(record: ADRRecord): void {
    this.assertOpen();
    this.withTransaction(() => {
      const payloadStr = JSON.stringify(record);
      const stmt = this.db.prepare(`
        INSERT INTO adrs (
          id, title, status, date, context, decision, consequences, proposed_by_agent_id, session_id, payload_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          status = excluded.status,
          date = excluded.date,
          context = excluded.context,
          decision = excluded.decision,
          consequences = excluded.consequences,
          proposed_by_agent_id = excluded.proposed_by_agent_id,
          session_id = excluded.session_id,
          payload_json = excluded.payload_json;
      `);

      stmt.run(
        record.id,
        record.title,
        record.status || "PROPOSED",
        record.date || new Date().toISOString(),
        record.context || "",
        record.decision || "",
        record.consequences || null,
        record.proposedByAgentId || null,
        record.sessionId || null,
        payloadStr
      );

      // Upsert votes if present
      if (record.votes && Array.isArray(record.votes)) {
        for (const vote of record.votes) {
          this.saveADRVote(record.id, vote);
        }
      }
    });
  }

  public async saveADRAsync(record: ADRRecord): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveADR(record);
    });
  }

  public getADR(id: string): ADRRecord | null {
    this.assertOpen();
    const cleanId = id.replace(/\.(json|md)$/i, "");
    const stmt = this.db.prepare(`SELECT payload_json FROM adrs WHERE id = ?;`);
    const row = stmt.get(cleanId);
    if (!row || !row.payload_json) return null;
    try {
      const adr = JSON.parse(row.payload_json) as ADRRecord;
      adr.votes = this.getADRVotes(cleanId);
      return adr;
    } catch {
      return null;
    }
  }

  public async getADRAsync(id: string): Promise<ADRRecord | null> {
    return this.getADR(id);
  }

  /**
   * Optimized listADRs: Eliminates N+1 query pattern by bulk-querying all votes in a single query
   */
  public listADRs(): ADRRecord[] {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT payload_json FROM adrs ORDER BY date DESC, id DESC;`);
    const rows = stmt.all();
    const adrs: ADRRecord[] = [];
    for (const r of rows) {
      try {
        adrs.push(JSON.parse(r.payload_json) as ADRRecord);
      } catch (_) {}
    }
    if (adrs.length === 0) return [];

    // Bulk query for all votes (eliminates N+1 query loop)
    const voteStmt = this.db.prepare(
      `SELECT adr_id, agent_id, session_id, decision, timestamp, rationale FROM adr_votes ORDER BY timestamp ASC;`
    );
    const voteRows = voteStmt.all();
    const votesByAdr = new Map<string, ADRVote[]>();
    for (const v of voteRows) {
      const list = votesByAdr.get(v.adr_id) || [];
      list.push({
        agentId: v.agent_id,
        sessionId: v.session_id || undefined,
        decision: v.decision,
        timestamp: v.timestamp,
        rationale: v.rationale || undefined,
      });
      votesByAdr.set(v.adr_id, list);
    }
    for (const adr of adrs) {
      adr.votes = votesByAdr.get(adr.id) || [];
    }
    return adrs;
  }

  public async listADRsAsync(): Promise<ADRRecord[]> {
    return this.listADRs();
  }

  public deleteADR(id: string): boolean {
    this.assertOpen();
    const cleanId = id.replace(/\.(json|md)$/i, "");
    return this.withTransaction(() => {
      const stmt = this.db.prepare(`DELETE FROM adrs WHERE id = ?;`);
      const res = stmt.run(cleanId);
      return res.changes > 0;
    });
  }

  public async deleteADRAsync(id: string): Promise<boolean> {
    return this.withAsyncRetry(() => {
      return this.deleteADR(id);
    });
  }

  public saveADRVote(adrId: string, vote: ADRVote): void {
    this.assertOpen();
    const cleanAdrId = adrId.replace(/\.(json|md)$/i, "");
    const voteId = `VOTE-${cleanAdrId}-${vote.agentId}`;
    const stmt = this.db.prepare(`
      INSERT INTO adr_votes (id, adr_id, agent_id, session_id, decision, timestamp, rationale)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(adr_id, agent_id) DO UPDATE SET
        session_id = excluded.session_id,
        decision = excluded.decision,
        timestamp = excluded.timestamp,
        rationale = excluded.rationale;
    `);

    stmt.run(
      voteId,
      cleanAdrId,
      vote.agentId,
      vote.sessionId || null,
      vote.decision,
      vote.timestamp || new Date().toISOString(),
      vote.rationale || null
    );
  }

  public async saveADRVoteAsync(adrId: string, vote: ADRVote): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveADRVote(adrId, vote);
    });
  }

  public getADRVotes(adrId: string): ADRVote[] {
    this.assertOpen();
    const stmt = this.db.prepare(`
      SELECT agent_id, session_id, decision, timestamp, rationale
      FROM adr_votes WHERE adr_id = ? ORDER BY timestamp ASC;
    `);
    const rows = stmt.all(adrId);
    return rows.map((r: any) => ({
      agentId: r.agent_id,
      sessionId: r.session_id || undefined,
      decision: r.decision as "APPROVE" | "REJECT",
      timestamp: r.timestamp,
      rationale: r.rationale || undefined,
    }));
  }

  // ==========================================
  // SESSIONS DOMAIN
  // ==========================================

  public saveSession(session: SessionRecord): void {
    this.assertOpen();
    const payloadStr = JSON.stringify(session);
    const stmt = this.db.prepare(`
      INSERT INTO sessions (
        id, agent_id, status, started_at, last_active_at, completed_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        agent_id = excluded.agent_id,
        status = excluded.status,
        last_active_at = excluded.last_active_at,
        completed_at = excluded.completed_at,
        payload_json = excluded.payload_json;
    `);

    stmt.run(
      session.id,
      session.agentId,
      session.status,
      session.startedAt || new Date().toISOString(),
      session.lastActiveAt || new Date().toISOString(),
      session.completedAt || null,
      payloadStr
    );
  }

  public getSession(id: string): SessionRecord | null {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT payload_json FROM sessions WHERE id = ?;`);
    const row = stmt.get(id);
    if (!row || !row.payload_json) return null;
    try {
      return JSON.parse(row.payload_json) as SessionRecord;
    } catch {
      return null;
    }
  }

  public listSessions(): SessionRecord[] {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT payload_json FROM sessions ORDER BY last_active_at DESC;`);
    const rows = stmt.all();
    const sessions: SessionRecord[] = [];
    for (const r of rows) {
      try {
        sessions.push(JSON.parse(r.payload_json));
      } catch (_) {}
    }
    return sessions;
  }

  public deleteSession(id: string): boolean {
    this.assertOpen();
    const stmt = this.db.prepare(`DELETE FROM sessions WHERE id = ?;`);
    const res = stmt.run(id);
    return res.changes > 0;
  }

  public async saveSessionAsync(session: SessionRecord): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveSession(session);
    });
  }

  public async getSessionAsync(id: string): Promise<SessionRecord | null> {
    return this.getSession(id);
  }

  public async listSessionsAsync(): Promise<SessionRecord[]> {
    return this.listSessions();
  }

  public async deleteSessionAsync(id: string): Promise<boolean> {
    return this.withAsyncRetry(() => {
      return this.deleteSession(id);
    });
  }

  // ==========================================
  // TASKS DOMAIN
  // ==========================================

  public saveTask(task: AgentTask): void {
    this.assertOpen();
    const payloadStr = JSON.stringify(task);
    const stmt = this.db.prepare(`
      INSERT INTO tasks (
        id, session_id, title, description, status, created_agent_id, assigned_agent_id, created_at, updated_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        session_id = excluded.session_id,
        title = excluded.title,
        description = excluded.description,
        status = excluded.status,
        assigned_agent_id = excluded.assigned_agent_id,
        updated_at = excluded.updated_at,
        payload_json = excluded.payload_json;
    `);

    stmt.run(
      task.id,
      task.assignedSessionId || null,
      task.title,
      task.description || null,
      task.status,
      task.createdAgentId,
      task.assignedAgentId || null,
      task.createdAt || new Date().toISOString(),
      task.updatedAt || new Date().toISOString(),
      payloadStr
    );
  }

  public async saveTaskAsync(task: AgentTask): Promise<void> {
    return this.withAsyncRetry(() => {
      this.saveTask(task);
    });
  }

  public getTask(id: string): AgentTask | null {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT payload_json FROM tasks WHERE id = ?;`);
    const row = stmt.get(id);
    if (!row || !row.payload_json) return null;
    try {
      return JSON.parse(row.payload_json) as AgentTask;
    } catch {
      return null;
    }
  }

  public async getTaskAsync(id: string): Promise<AgentTask | null> {
    return this.getTask(id);
  }

  public listTasks(sessionId?: string): AgentTask[] {
    this.assertOpen();
    let query = `SELECT payload_json FROM tasks`;
    const params: any[] = [];
    if (sessionId) {
      query += ` WHERE session_id = ?`;
      params.push(sessionId);
    }
    query += ` ORDER BY updated_at DESC;`;

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params);
    const tasks: AgentTask[] = [];
    for (const r of rows) {
      try {
        tasks.push(JSON.parse(r.payload_json));
      } catch (_) {}
    }
    return tasks;
  }

  public async listTasksAsync(sessionId?: string): Promise<AgentTask[]> {
    return this.listTasks(sessionId);
  }

  public deleteTask(id: string): boolean {
    this.assertOpen();
    const stmt = this.db.prepare(`DELETE FROM tasks WHERE id = ?;`);
    const res = stmt.run(id);
    return res.changes > 0;
  }

  public async deleteTaskAsync(id: string): Promise<boolean> {
    return this.withAsyncRetry(() => {
      return this.deleteTask(id);
    });
  }

  // ==========================================
  // EVENTS AUDIT LOG DOMAIN
  // ==========================================

  public logEvent(event: EventLogRecord): void {
    this.assertOpen();
    const stmt = this.db.prepare(`
      INSERT INTO events (event_type, agent_id, session_id, timestamp, payload_json)
      VALUES (?, ?, ?, ?, ?);
    `);
    stmt.run(
      event.eventType,
      event.agentId || "SYSTEM",
      event.sessionId || null,
      event.timestamp || new Date().toISOString(),
      JSON.stringify(event.payload || {})
    );
  }

  public async logEventAsync(event: EventLogRecord): Promise<void> {
    return this.withAsyncRetry(() => {
      this.logEvent(event);
    });
  }

  public queryEvents(filter?: { eventType?: string; agentId?: string; sessionId?: string; limit?: number }): EventLogRecord[] {
    this.assertOpen();
    let query = `SELECT id, event_type, agent_id, session_id, timestamp, payload_json FROM events WHERE 1=1`;
    const params: any[] = [];

    if (filter) {
      if (filter.eventType) {
        query += ` AND event_type = ?`;
        params.push(filter.eventType);
      }
      if (filter.agentId) {
        query += ` AND agent_id = ?`;
        params.push(filter.agentId);
      }
      if (filter.sessionId) {
        query += ` AND session_id = ?`;
        params.push(filter.sessionId);
      }
    }

    query += ` ORDER BY id DESC`;

    if (filter?.limit && filter.limit > 0) {
      query += ` LIMIT ?`;
      params.push(filter.limit);
    }

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params);
    const events: EventLogRecord[] = [];
    for (const r of rows) {
      try {
        events.push({
          id: r.id,
          eventType: r.event_type,
          agentId: r.agent_id,
          sessionId: r.session_id,
          timestamp: r.timestamp,
          payload: JSON.parse(r.payload_json),
        });
      } catch (_) {}
    }
    return events;
  }

  public async queryEventsAsync(filter?: { eventType?: string; agentId?: string; sessionId?: string; limit?: number }): Promise<EventLogRecord[]> {
    return this.queryEvents(filter);
  }

  // ==========================================
  // METADATA STORE (KEY-VALUE)
  // ==========================================

  public getMetadata(key: string): string | null {
    this.assertOpen();
    const stmt = this.db.prepare(`SELECT value FROM metadata_store WHERE key = ?;`);
    const row = stmt.get(key);
    return row ? String(row.value) : null;
  }

  public setMetadata(key: string, value: string): void {
    this.assertOpen();
    const stmt = this.db.prepare(`
      INSERT INTO metadata_store (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at;
    `);
    stmt.run(key, value, new Date().toISOString());
  }

  public deleteMetadata(key: string): boolean {
    this.assertOpen();
    const stmt = this.db.prepare(`DELETE FROM metadata_store WHERE key = ?;`);
    const res = stmt.run(key);
    return res.changes > 0;
  }

  // ==========================================
  // MAINTENANCE & DIAGNOSTICS
  // ==========================================

  public walCheckpoint(mode: "PASSIVE" | "FULL" | "RESTART" | "TRUNCATE" = "TRUNCATE"): void {
    this.assertOpen();
    this.db.exec(`PRAGMA wal_checkpoint(${mode});`);
  }

  public vacuum(): void {
    this.assertOpen();
    this.db.exec("VACUUM;");
  }

  public integrityCheck(): { ok: boolean; details?: string[] } {
    this.assertOpen();
    const rows = this.db.prepare("PRAGMA integrity_check;").all();
    const details = rows.map((r: any) => String(Object.values(r)[0]));
    const ok = details.length === 1 && details[0] === "ok";
    return { ok, details };
  }

  public getStats(): StorageStats {
    this.assertOpen();
    const getCount = (tbl: string): number => {
      try {
        const row = this.db.prepare(`SELECT COUNT(*) as cnt FROM ${tbl};`).get();
        return row ? Number(row.cnt) : 0;
      } catch {
        return 0;
      }
    };

    let size = 0;
    try {
      if (fs.existsSync(this.dbPath)) {
        size = fs.statSync(this.dbPath).size;
      }
    } catch (_) {}

    return {
      backend: "sqlite",
      researchCount: getCount("researches"),
      knowledgeCount: getCount("knowledge_items"),
      relationCount: getCount("knowledge_relations"),
      adrCount: getCount("adrs"),
      sessionCount: getCount("sessions"),
      taskCount: getCount("tasks"),
      eventCount: getCount("events"),
      dbSizeBytes: size,
    };
  }
}
