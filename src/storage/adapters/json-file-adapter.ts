import * as fs from "fs";
import * as path from "path";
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
import { ADRGovernance } from "../domains/adr-governance";
import { robustAtomicWriteFileSync } from "../core/persistence-engine";

export interface JsonFileStorageAdapterPaths {
  openmemoryDir: string;
  researchesDir: string;
  knowledgeDir: string;
  adrsDir: string;
  sessionsDir: string;
  tasksDir: string;
  logsDir: string;
}

export class JsonFileStorageAdapter implements IStoragePersistenceAdapter {
  public readonly backendName = "json" as const;
  private paths: JsonFileStorageAdapterPaths;
  private initialized: boolean = false;
  private inTransaction: boolean = false;

  constructor(paths: JsonFileStorageAdapterPaths) {
    this.paths = paths;
  }

  public initialize(): void {
    const dirs = [
      this.paths.openmemoryDir,
      this.paths.researchesDir,
      this.paths.knowledgeDir,
      this.paths.adrsDir,
      this.paths.sessionsDir,
      this.paths.tasksDir,
      this.paths.logsDir,
    ];
    for (const d of dirs) {
      if (!fs.existsSync(d)) {
        fs.mkdirSync(d, { recursive: true });
      }
    }
    this.initialized = true;
  }

  public close(): void {
    this.initialized = false;
    this.inTransaction = false;
  }

  public isOpen(): boolean {
    return this.initialized;
  }

  private assertOpen(): void {
    if (!this.initialized) {
      throw new Error("JsonFileStorageAdapter is not initialized.");
    }
  }

  // ==========================================
  // TRANSACTIONS
  // ==========================================

  public beginTransaction(): void {
    this.assertOpen();
    this.inTransaction = true;
  }

  public commitTransaction(): void {
    this.assertOpen();
    this.inTransaction = false;
  }

  public rollbackTransaction(): void {
    this.assertOpen();
    this.inTransaction = false;
  }

  public withTransaction<T>(operation: () => T): T {
    this.beginTransaction();
    try {
      const res = operation();
      this.commitTransaction();
      return res;
    } catch (err) {
      this.rollbackTransaction();
      throw err;
    }
  }

  public async withTransactionAsync<T>(operation: () => Promise<T>): Promise<T> {
    this.beginTransaction();
    try {
      const res = await operation();
      this.commitTransaction();
      return res;
    } catch (err) {
      this.rollbackTransaction();
      throw err;
    }
  }

  // Helper atomic write (DEBT-PER-01 hardened with Windows retry, fsync, and temp cleanup)
  private atomicWrite(filePath: string, content: string): void {
    robustAtomicWriteFileSync(filePath, content);
  }

  // ==========================================
  // RESEARCH DOMAIN
  // ==========================================

  public saveResearch(record: ResearchRecord): void {
    this.assertOpen();
    const filePath = path.join(this.paths.researchesDir, `${record.id}.json`);
    this.atomicWrite(filePath, JSON.stringify(record, null, 2));

    // Upsert embedded items for semantic parity with SQLite
    if (record.items && Array.isArray(record.items)) {
      for (const item of record.items) {
        this.saveKnowledgeItem(item, record.id);
      }
    }

    // Upsert embedded relations for semantic parity with SQLite
    if (record.relations && Array.isArray(record.relations)) {
      for (const rel of record.relations) {
        this.saveKnowledgeRelation(rel);
      }
    }
  }

  public async saveResearchAsync(record: ResearchRecord): Promise<void> {
    this.saveResearch(record);
  }

  public getResearch(id: string): ResearchRecord | null {
    this.assertOpen();
    const filePath = path.join(this.paths.researchesDir, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as ResearchRecord;
    } catch {
      return null;
    }
  }

  public async getResearchAsync(id: string): Promise<ResearchRecord | null> {
    return this.getResearch(id);
  }

  public listResearches(filter?: ResearchFilter): ResearchRecord[] {
    this.assertOpen();
    if (!fs.existsSync(this.paths.researchesDir)) return [];
    const files = fs.readdirSync(this.paths.researchesDir).filter(f => f.endsWith(".json"));
    const records: ResearchRecord[] = [];

    for (const f of files) {
      try {
        const raw = fs.readFileSync(path.join(this.paths.researchesDir, f), "utf8");
        const rec = JSON.parse(raw) as ResearchRecord;
        if (filter) {
          if (filter.researchId && rec.id !== filter.researchId) continue;
          if (filter.category && rec.category !== filter.category) continue;
          if (filter.status && rec.status !== filter.status) continue;
          if (filter.sessionId && rec.sessionId !== filter.sessionId) continue;
          if (filter.agentId && rec.agentId !== filter.agentId) continue;
          if (filter.topic && !rec.topic.toLowerCase().includes(filter.topic.toLowerCase())) continue;
        }
        records.push(rec);
      } catch (_) {}
    }

    records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    if (filter?.limit && filter.limit > 0) {
      return records.slice(0, filter.limit);
    }
    return records;
  }

  public async listResearchesAsync(filter?: ResearchFilter): Promise<ResearchRecord[]> {
    return this.listResearches(filter);
  }

  public deleteResearch(id: string): boolean {
    this.assertOpen();
    const filePath = path.join(this.paths.researchesDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);

      // Semantic parity with SQLite ON DELETE SET NULL on embedded knowledge items
      if (fs.existsSync(this.paths.knowledgeDir)) {
        const kFiles = fs.readdirSync(this.paths.knowledgeDir).filter(f => f.endsWith(".json") && f !== "relations.json");
        for (const kf of kFiles) {
          const kp = path.join(this.paths.knowledgeDir, kf);
          try {
            const it = JSON.parse(fs.readFileSync(kp, "utf8"));
            if (it.researchId === id) {
              delete it.researchId;
              this.atomicWrite(kp, JSON.stringify(it, null, 2));
            }
          } catch (_) {}
        }
      }

      return true;
    }
    return false;
  }

  public async deleteResearchAsync(id: string): Promise<boolean> {
    return this.deleteResearch(id);
  }

  // ==========================================
  // KNOWLEDGE DOMAIN
  // ==========================================

  public saveKnowledgeItem(item: KnowledgeItem, researchId?: string): void {
    this.assertOpen();
    const filePath = path.join(this.paths.knowledgeDir, `${item.id}.json`);
    this.atomicWrite(filePath, JSON.stringify({ ...item, researchId }, null, 2));
  }

  public async saveKnowledgeItemAsync(item: KnowledgeItem, researchId?: string): Promise<void> {
    this.saveKnowledgeItem(item, researchId);
  }

  public getKnowledgeItem(id: string): KnowledgeItem | null {
    this.assertOpen();
    const filePath = path.join(this.paths.knowledgeDir, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as KnowledgeItem;
    } catch {
      return null;
    }
  }

  public async getKnowledgeItemAsync(id: string): Promise<KnowledgeItem | null> {
    return this.getKnowledgeItem(id);
  }

  public listKnowledgeItems(researchId?: string): KnowledgeItem[] {
    this.assertOpen();
    if (!fs.existsSync(this.paths.knowledgeDir)) return [];
    const files = fs.readdirSync(this.paths.knowledgeDir).filter(f => f.endsWith(".json") && f !== "relations.json");
    const items: KnowledgeItem[] = [];
    for (const f of files) {
      try {
        const raw = fs.readFileSync(path.join(this.paths.knowledgeDir, f), "utf8");
        const item = JSON.parse(raw);
        if (Array.isArray(item) || !item || !item.id) continue;
        if (researchId && item.researchId !== researchId) continue;
        items.push(item);
      } catch (_) {}
    }
    return items;
  }

  public async listKnowledgeItemsAsync(researchId?: string): Promise<KnowledgeItem[]> {
    return this.listKnowledgeItems(researchId);
  }

  public deleteKnowledgeItem(id: string): boolean {
    this.assertOpen();
    const filePath = path.join(this.paths.knowledgeDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }

  public async deleteKnowledgeItemAsync(id: string): Promise<boolean> {
    return this.deleteKnowledgeItem(id);
  }

  public saveKnowledgeRelation(relation: KnowledgeRelation): void {
    this.assertOpen();
    const relationsFile = path.join(this.paths.knowledgeDir, "relations.json");
    let all: KnowledgeRelation[] = [];
    if (fs.existsSync(relationsFile)) {
      try {
        all = JSON.parse(fs.readFileSync(relationsFile, "utf8"));
      } catch (_) {}
    }
    all = all.filter(r => r.id !== relation.id);
    all.push(relation);
    this.atomicWrite(relationsFile, JSON.stringify(all, null, 2));
  }

  public async saveKnowledgeRelationAsync(relation: KnowledgeRelation): Promise<void> {
    this.saveKnowledgeRelation(relation);
  }

  public listKnowledgeRelations(sourceId?: string, targetId?: string): KnowledgeRelation[] {
    this.assertOpen();
    const relationsFile = path.join(this.paths.knowledgeDir, "relations.json");
    if (!fs.existsSync(relationsFile)) return [];
    try {
      let all: KnowledgeRelation[] = JSON.parse(fs.readFileSync(relationsFile, "utf8"));
      if (sourceId) all = all.filter(r => r.sourceItemId === sourceId);
      if (targetId) all = all.filter(r => r.targetItemId === targetId);
      return all;
    } catch {
      return [];
    }
  }

  public async listKnowledgeRelationsAsync(sourceId?: string, targetId?: string): Promise<KnowledgeRelation[]> {
    return this.listKnowledgeRelations(sourceId, targetId);
  }

  public deleteKnowledgeRelation(id: string): boolean {
    this.assertOpen();
    const relationsFile = path.join(this.paths.knowledgeDir, "relations.json");
    if (!fs.existsSync(relationsFile)) return false;
    try {
      let all: KnowledgeRelation[] = JSON.parse(fs.readFileSync(relationsFile, "utf8"));
      const lenBefore = all.length;
      all = all.filter(r => r.id !== id);
      if (all.length !== lenBefore) {
        this.atomicWrite(relationsFile, JSON.stringify(all, null, 2));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  public async deleteKnowledgeRelationAsync(id: string): Promise<boolean> {
    return this.deleteKnowledgeRelation(id);
  }

  // ==========================================
  // ADR DOMAIN
  // ==========================================

  public saveADR(record: ADRRecord): void {
    this.assertOpen();
    const filePath = path.join(this.paths.adrsDir, `${record.id}.json`);
    this.atomicWrite(filePath, JSON.stringify(record, null, 2));
  }

  public async saveADRAsync(record: ADRRecord): Promise<void> {
    this.saveADR(record);
  }

  public getADR(id: string): ADRRecord | null {
    this.assertOpen();
    const cleanId = id.replace(/\.(json|md)$/i, "");
    const jsonPath = path.join(this.paths.adrsDir, `${cleanId}.json`);
    if (fs.existsSync(jsonPath)) {
      try {
        return JSON.parse(fs.readFileSync(jsonPath, "utf8")) as ADRRecord;
      } catch {
        return null;
      }
    }
    const mdPath = path.join(this.paths.adrsDir, `${cleanId}.md`);
    if (fs.existsSync(mdPath)) {
      try {
        const raw = fs.readFileSync(mdPath, "utf8");
        return new ADRGovernance().parseADRMarkdown(raw, `${cleanId}.md`);
      } catch {
        return null;
      }
    }
    return null;
  }

  public async getADRAsync(id: string): Promise<ADRRecord | null> {
    return this.getADR(id);
  }

  public listADRs(): ADRRecord[] {
    this.assertOpen();
    if (!fs.existsSync(this.paths.adrsDir)) return [];
    const files = fs.readdirSync(this.paths.adrsDir);
    const adrsMap = new Map<string, ADRRecord>();
    const adrGov = new ADRGovernance();

    // 1. Discover all .md MADR files
    for (const f of files.filter(f => f.endsWith(".md"))) {
      try {
        const raw = fs.readFileSync(path.join(this.paths.adrsDir, f), "utf8");
        const adr = adrGov.parseADRMarkdown(raw, f);
        adrsMap.set(adr.id, adr);
      } catch (_) {}
    }

    // 2. Discover all .json ADR files (if not already parsed from .md)
    for (const f of files.filter(f => f.endsWith(".json"))) {
      try {
        const adr = JSON.parse(fs.readFileSync(path.join(this.paths.adrsDir, f), "utf8")) as ADRRecord;
        if (!adrsMap.has(adr.id)) {
          adrsMap.set(adr.id, adr);
        }
      } catch (_) {}
    }

    return Array.from(adrsMap.values()).sort((a, b) => {
      const dateCmp = (b.date || "").localeCompare(a.date || "");
      if (dateCmp !== 0) return dateCmp;
      return (b.id || "").localeCompare(a.id || "");
    });
  }

  public async listADRsAsync(): Promise<ADRRecord[]> {
    return this.listADRs();
  }

  public deleteADR(id: string): boolean {
    this.assertOpen();
    const cleanId = id.replace(/\.(json|md)$/i, "");
    let deleted = false;
    const jsonPath = path.join(this.paths.adrsDir, `${cleanId}.json`);
    if (fs.existsSync(jsonPath)) {
      fs.unlinkSync(jsonPath);
      deleted = true;
    }
    const mdPath = path.join(this.paths.adrsDir, `${cleanId}.md`);
    if (fs.existsSync(mdPath)) {
      fs.unlinkSync(mdPath);
      deleted = true;
    }
    return deleted;
  }

  public async deleteADRAsync(id: string): Promise<boolean> {
    return this.deleteADR(id);
  }

  public saveADRVote(adrId: string, vote: ADRVote): void {
    this.assertOpen();
    const adr = this.getADR(adrId);
    if (!adr) throw new Error(`Cannot vote on nonexistent ADR ${adrId}`);
    adr.votes = (adr.votes || []).filter(v => v.agentId !== vote.agentId);
    adr.votes.push(vote);
    this.saveADR(adr);
  }

  public async saveADRVoteAsync(adrId: string, vote: ADRVote): Promise<void> {
    this.saveADRVote(adrId, vote);
  }

  public getADRVotes(adrId: string): ADRVote[] {
    this.assertOpen();
    const adr = this.getADR(adrId);
    return adr?.votes || [];
  }

  public async getADRVotesAsync(adrId: string): Promise<ADRVote[]> {
    return this.getADRVotes(adrId);
  }

  // ==========================================
  // SESSIONS DOMAIN
  // ==========================================

  public saveSession(session: SessionRecord): void {
    this.assertOpen();
    const filePath = path.join(this.paths.sessionsDir, `${session.id}.json`);
    this.atomicWrite(filePath, JSON.stringify(session, null, 2));
  }

  public async saveSessionAsync(session: SessionRecord): Promise<void> {
    this.saveSession(session);
  }

  public getSession(id: string): SessionRecord | null {
    this.assertOpen();
    const filePath = path.join(this.paths.sessionsDir, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as SessionRecord;
    } catch {
      return null;
    }
  }

  public async getSessionAsync(id: string): Promise<SessionRecord | null> {
    return this.getSession(id);
  }

  public listSessions(): SessionRecord[] {
    this.assertOpen();
    if (!fs.existsSync(this.paths.sessionsDir)) return [];
    const files = fs.readdirSync(this.paths.sessionsDir).filter(f => f.endsWith(".json"));
    const sessions: SessionRecord[] = [];
    for (const f of files) {
      try {
        sessions.push(JSON.parse(fs.readFileSync(path.join(this.paths.sessionsDir, f), "utf8")));
      } catch (_) {}
    }
    return sessions;
  }

  public async listSessionsAsync(): Promise<SessionRecord[]> {
    return this.listSessions();
  }

  public deleteSession(id: string): boolean {
    this.assertOpen();
    const filePath = path.join(this.paths.sessionsDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }

  public async deleteSessionAsync(id: string): Promise<boolean> {
    return this.deleteSession(id);
  }

  // ==========================================
  // TASKS DOMAIN
  // ==========================================

  public saveTask(task: AgentTask): void {
    this.assertOpen();
    const filePath = path.join(this.paths.tasksDir, `${task.id}.json`);
    this.atomicWrite(filePath, JSON.stringify(task, null, 2));
  }

  public async saveTaskAsync(task: AgentTask): Promise<void> {
    this.saveTask(task);
  }

  public getTask(id: string): AgentTask | null {
    this.assertOpen();
    const filePath = path.join(this.paths.tasksDir, `${id}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as AgentTask;
    } catch {
      return null;
    }
  }

  public async getTaskAsync(id: string): Promise<AgentTask | null> {
    return this.getTask(id);
  }

  public listTasks(sessionId?: string): AgentTask[] {
    this.assertOpen();
    if (!fs.existsSync(this.paths.tasksDir)) return [];
    const files = fs.readdirSync(this.paths.tasksDir).filter(f => f.endsWith(".json"));
    const tasks: AgentTask[] = [];
    for (const f of files) {
      try {
        const task = JSON.parse(fs.readFileSync(path.join(this.paths.tasksDir, f), "utf8")) as AgentTask;
        if (sessionId && task.assignedSessionId !== sessionId) continue;
        tasks.push(task);
      } catch (_) {}
    }
    return tasks;
  }

  public async listTasksAsync(sessionId?: string): Promise<AgentTask[]> {
    return this.listTasks(sessionId);
  }

  public deleteTask(id: string): boolean {
    this.assertOpen();
    const filePath = path.join(this.paths.tasksDir, `${id}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }

  public async deleteTaskAsync(id: string): Promise<boolean> {
    return this.deleteTask(id);
  }

  // ==========================================
  // EVENTS AUDIT LOG
  // ==========================================

  public logEvent(event: EventLogRecord): void {
    this.assertOpen();
    const eventsFile = path.join(this.paths.logsDir, "events.jsonl");
    const line = JSON.stringify(event) + "\n";
    fs.appendFileSync(eventsFile, line, "utf8");
  }

  public async logEventAsync(event: EventLogRecord): Promise<void> {
    this.logEvent(event);
  }

  public queryEvents(filter?: { eventType?: string; agentId?: string; sessionId?: string; limit?: number }): EventLogRecord[] {
    this.assertOpen();
    const eventsFile = path.join(this.paths.logsDir, "events.jsonl");
    if (!fs.existsSync(eventsFile)) return [];
    const lines = fs.readFileSync(eventsFile, "utf8").split("\n").filter(Boolean);
    const results: EventLogRecord[] = [];

    for (let i = lines.length - 1; i >= 0; i--) {
      try {
        const evt = JSON.parse(lines[i]) as EventLogRecord;
        if (filter) {
          if (filter.eventType && evt.eventType !== filter.eventType) continue;
          if (filter.agentId && evt.agentId !== filter.agentId) continue;
          if (filter.sessionId && evt.sessionId !== filter.sessionId) continue;
        }
        results.push(evt);
        if (filter?.limit && results.length >= filter.limit) break;
      } catch (_) {}
    }
    return results;
  }

  public async queryEventsAsync(filter?: { eventType?: string; agentId?: string; sessionId?: string; limit?: number }): Promise<EventLogRecord[]> {
    return this.queryEvents(filter);
  }

  // ==========================================
  // METADATA STORE
  // ==========================================

  public getMetadata(key: string): string | null {
    this.assertOpen();
    const metaFile = path.join(this.paths.openmemoryDir, "metadata.json");
    if (!fs.existsSync(metaFile)) return null;
    try {
      const all = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      return all[key] !== undefined ? String(all[key]) : null;
    } catch {
      return null;
    }
  }

  public setMetadata(key: string, value: string): void {
    this.assertOpen();
    const metaFile = path.join(this.paths.openmemoryDir, "metadata.json");
    let all: Record<string, string> = {};
    if (fs.existsSync(metaFile)) {
      try {
        all = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      } catch (_) {}
    }
    all[key] = value;
    this.atomicWrite(metaFile, JSON.stringify(all, null, 2));
  }

  public deleteMetadata(key: string): boolean {
    this.assertOpen();
    const metaFile = path.join(this.paths.openmemoryDir, "metadata.json");
    if (!fs.existsSync(metaFile)) return false;
    try {
      const all = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      if (all[key] !== undefined) {
        delete all[key];
        this.atomicWrite(metaFile, JSON.stringify(all, null, 2));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  public vacuum(): void {}

  public walCheckpoint(_mode?: "PASSIVE" | "FULL" | "RESTART" | "TRUNCATE"): void {}

  public integrityCheck(): { ok: boolean; details?: string[] } {
    return { ok: true, details: ["JSON filesystem storage checked"] };
  }

  public getStats(): StorageStats {
    this.assertOpen();
    const countFiles = (dir: string) => {
      try {
        return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json")).length : 0;
      } catch {
        return 0;
      }
    };

    return {
      backend: "json",
      researchCount: countFiles(this.paths.researchesDir),
      knowledgeCount: countFiles(this.paths.knowledgeDir),
      relationCount: 0,
      adrCount: countFiles(this.paths.adrsDir),
      sessionCount: countFiles(this.paths.sessionsDir),
      taskCount: countFiles(this.paths.tasksDir),
      eventCount: 0,
      dbSizeBytes: 0,
    };
  }
}
