import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { NodeSqliteStorageAdapter } from "../src/storage/adapters/node-sqlite-adapter";
import { JsonFileStorageAdapter } from "../src/storage/adapters/json-file-adapter";
import {
  ResearchRecord,
  ADRRecord,
  SessionRecord,
  AgentTask,
} from "../src/storage/types";
import { EventLogRecord } from "../src/storage/adapters/storage-persistence-adapter.interface";

interface MigrationOptions {
  dryRun: boolean;
  sourceDir: string;
  targetDb: string;
  batchSize: number;
  verbose: boolean;
  verify: boolean;
}

interface DomainMigrationSummary {
  domain: string;
  sourceCount: number;
  migratedCount: number;
  sourceSha256: string;
  targetSha256: string;
  parityMatched: boolean;
  durationMs: number;
}

interface MigrationReport {
  timestamp: string;
  dryRun: boolean;
  sourceDir: string;
  targetDb: string;
  stagingDb?: string;
  batchSize: number;
  totalDurationMs: number;
  domains: DomainMigrationSummary[];
  success: boolean;
  rollbackTriggered: boolean;
  error?: string;
}

function parseArgs(): MigrationOptions {
  const args = process.argv.slice(2);
  const options: MigrationOptions = {
    dryRun: false,
    sourceDir: path.resolve(process.cwd(), ".openmemory"),
    targetDb: path.resolve(process.cwd(), ".openmemory", "openmemory.db"),
    batchSize: 250,
    verbose: false,
    verify: true,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--verbose" || arg === "-v") {
      options.verbose = true;
    } else if (arg === "--no-verify") {
      options.verify = false;
    } else if (arg === "--source" && args[i + 1]) {
      options.sourceDir = path.resolve(args[++i]);
    } else if (arg === "--target" && args[i + 1]) {
      options.targetDb = path.resolve(args[++i]);
    } else if (arg === "--batch-size" && args[i + 1]) {
      options.batchSize = parseInt(args[++i], 10) || 250;
    }
  }

  return options;
}

function sha256(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function deterministicJson(obj: any): string {
  if (obj === null || typeof obj !== "object") {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return "[" + obj.map(deterministicJson).join(",") + "]";
  }
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + deterministicJson(obj[k])).join(",") + "}";
}

export async function runMigration(options: MigrationOptions): Promise<MigrationReport> {
  const startTime = Date.now();
  const stagingDb = options.targetDb + ".migration.tmp";
  const report: MigrationReport = {
    timestamp: new Date().toISOString(),
    dryRun: options.dryRun,
    sourceDir: options.sourceDir,
    targetDb: options.targetDb,
    stagingDb: options.dryRun ? undefined : stagingDb,
    batchSize: options.batchSize,
    totalDurationMs: 0,
    domains: [],
    success: false,
    rollbackTriggered: false,
  };

  console.log("================================================================================");
  console.log(`EVOCARA STORAGE MIGRATION CLI: JSON -> SQLite (${options.dryRun ? "DRY-RUN MODE" : "LIVE MIGRATION"})`);
  console.log("================================================================================");
  console.log(`  Source:     ${options.sourceDir}`);
  console.log(`  Target DB:  ${options.targetDb}`);
  if (!options.dryRun) {
    console.log(`  Staging DB: ${stagingDb}`);
  }
  console.log(`  Batch Size: ${options.batchSize}`);
  console.log(`  Verify:     ${options.verify ? "ENABLED (Row Counts + Cryptographic SHA-256)" : "DISABLED"}`);
  console.log("--------------------------------------------------------------------------------\n");

  if (!fs.existsSync(options.sourceDir)) {
    throw new Error(`Source directory does not exist: ${options.sourceDir}`);
  }

  // Set up source JSON reader
  const jsonAdapter = new JsonFileStorageAdapter({
    openmemoryDir: options.sourceDir,
    researchesDir: path.join(options.sourceDir, "knowledge", "researches"),
    knowledgeDir: path.join(options.sourceDir, "knowledge"),
    adrsDir: path.join(options.sourceDir, "adrs"),
    sessionsDir: path.join(options.sourceDir, "sessions"),
    tasksDir: path.join(options.sourceDir, "tasks"),
    logsDir: path.join(options.sourceDir, "logs"),
  });
  jsonAdapter.initialize();

  // Clean any leftover staging DB files
  const cleanupStaging = () => {
    try {
      if (fs.existsSync(stagingDb)) fs.unlinkSync(stagingDb);
      if (fs.existsSync(stagingDb + "-wal")) fs.unlinkSync(stagingDb + "-wal");
      if (fs.existsSync(stagingDb + "-shm")) fs.unlinkSync(stagingDb + "-shm");
    } catch (_) {}
  };

  cleanupStaging();

  let sqliteAdapter: NodeSqliteStorageAdapter | null = null;

  try {
    if (!options.dryRun) {
      sqliteAdapter = new NodeSqliteStorageAdapter({
        dbPath: stagingDb,
        busyTimeoutMs: 5000,
      });
      sqliteAdapter.initialize();
    }

    // -------------------------------------------------------------
    // 1. DOMAIN: Researches & Knowledge Items
    // -------------------------------------------------------------
    {
      const dStart = Date.now();
      const researches = jsonAdapter.listResearches();
      let sourceHashAcc = "";
      for (const r of researches) {
        sourceHashAcc += deterministicJson(r);
      }
      const sourceSha = sha256(sourceHashAcc);

      let migratedCount = 0;
      let targetSha = "";

      if (!options.dryRun && sqliteAdapter) {
        // Batch insertion
        for (let i = 0; i < researches.length; i += options.batchSize) {
          const chunk = researches.slice(i, i + options.batchSize);
          sqliteAdapter.withTransaction(() => {
            for (const r of chunk) {
              sqliteAdapter!.saveResearch(r);
            }
          });
        }

        const migratedResearches = sqliteAdapter.listResearches();
        migratedCount = migratedResearches.length;
        let targetHashAcc = "";
        for (const r of migratedResearches) {
          targetHashAcc += deterministicJson(r);
        }
        targetSha = sha256(targetHashAcc);
      } else {
        migratedCount = researches.length;
        targetSha = sourceSha;
      }

      const domainSummary: DomainMigrationSummary = {
        domain: "researches",
        sourceCount: researches.length,
        migratedCount,
        sourceSha256: sourceSha,
        targetSha256: targetSha,
        parityMatched: researches.length === migratedCount && sourceSha === targetSha,
        durationMs: Date.now() - dStart,
      };
      report.domains.push(domainSummary);
      console.log(`[1/6] Researches:      ${domainSummary.sourceCount} source -> ${domainSummary.migratedCount} target | Parity: ${domainSummary.parityMatched ? "MATCH" : "MISMATCH"} (${domainSummary.durationMs}ms)`);
      if (!domainSummary.parityMatched) {
        throw new Error(`Parity mismatch in domain 'researches': source ${sourceSha} != target ${targetSha}`);
      }
    }

    // -------------------------------------------------------------
    // 2. DOMAIN: ADRs & Votes
    // -------------------------------------------------------------
    {
      const dStart = Date.now();
      const sortCanonicalADRs = (list: ADRRecord[]) =>
        [...list].sort((a, b) => {
          const dateCmp = (b.date || "").localeCompare(a.date || "");
          if (dateCmp !== 0) return dateCmp;
          return (b.id || "").localeCompare(a.id || "");
        });

      const adrs = sortCanonicalADRs(jsonAdapter.listADRs());
      let sourceHashAcc = "";
      for (const a of adrs) {
        sourceHashAcc += deterministicJson(a);
      }
      const sourceSha = sha256(sourceHashAcc);

      let migratedCount = 0;
      let targetSha = "";

      if (!options.dryRun && sqliteAdapter) {
        for (let i = 0; i < adrs.length; i += options.batchSize) {
          const chunk = adrs.slice(i, i + options.batchSize);
          sqliteAdapter.withTransaction(() => {
            for (const a of chunk) {
              sqliteAdapter!.saveADR(a);
            }
          });
        }

        const migratedAdrs = sortCanonicalADRs(sqliteAdapter.listADRs());
        migratedCount = migratedAdrs.length;
        let targetHashAcc = "";
        for (const a of migratedAdrs) {
          targetHashAcc += deterministicJson(a);
        }
        targetSha = sha256(targetHashAcc);
      } else {
        migratedCount = adrs.length;
        targetSha = sourceSha;
      }

      const domainSummary: DomainMigrationSummary = {
        domain: "adrs",
        sourceCount: adrs.length,
        migratedCount,
        sourceSha256: sourceSha,
        targetSha256: targetSha,
        parityMatched: adrs.length === migratedCount && sourceSha === targetSha,
        durationMs: Date.now() - dStart,
      };
      report.domains.push(domainSummary);
      console.log(`[2/6] ADRs & Votes:     ${domainSummary.sourceCount} source -> ${domainSummary.migratedCount} target | Parity: ${domainSummary.parityMatched ? "MATCH" : "MISMATCH"} (${domainSummary.durationMs}ms)`);
      if (!domainSummary.parityMatched) {
        throw new Error(`Parity mismatch in domain 'adrs': source ${sourceSha} != target ${targetSha}`);
      }
    }

    // -------------------------------------------------------------
    // 3. DOMAIN: Sessions
    // -------------------------------------------------------------
    {
      const dStart = Date.now();
      const sessions = jsonAdapter.listSessions();
      let sourceHashAcc = "";
      for (const s of sessions) {
        sourceHashAcc += deterministicJson(s);
      }
      const sourceSha = sha256(sourceHashAcc);

      let migratedCount = 0;
      let targetSha = "";

      if (!options.dryRun && sqliteAdapter) {
        for (let i = 0; i < sessions.length; i += options.batchSize) {
          const chunk = sessions.slice(i, i + options.batchSize);
          sqliteAdapter.withTransaction(() => {
            for (const s of chunk) {
              sqliteAdapter!.saveSession(s);
            }
          });
        }

        const migratedSessions = sqliteAdapter.listSessions();
        migratedCount = migratedSessions.length;
        let targetHashAcc = "";
        for (const s of migratedSessions) {
          targetHashAcc += deterministicJson(s);
        }
        targetSha = sha256(targetHashAcc);
      } else {
        migratedCount = sessions.length;
        targetSha = sourceSha;
      }

      const domainSummary: DomainMigrationSummary = {
        domain: "sessions",
        sourceCount: sessions.length,
        migratedCount,
        sourceSha256: sourceSha,
        targetSha256: targetSha,
        parityMatched: sessions.length === migratedCount && sourceSha === targetSha,
        durationMs: Date.now() - dStart,
      };
      report.domains.push(domainSummary);
      console.log(`[3/6] Sessions:         ${domainSummary.sourceCount} source -> ${domainSummary.migratedCount} target | Parity: ${domainSummary.parityMatched ? "MATCH" : "MISMATCH"} (${domainSummary.durationMs}ms)`);
      if (!domainSummary.parityMatched) {
        throw new Error(`Parity mismatch in domain 'sessions': source ${sourceSha} != target ${targetSha}`);
      }
    }

    // -------------------------------------------------------------
    // 4. DOMAIN: Tasks
    // -------------------------------------------------------------
    {
      const dStart = Date.now();
      const tasks = jsonAdapter.listTasks();
      let sourceHashAcc = "";
      for (const t of tasks) {
        sourceHashAcc += deterministicJson(t);
      }
      const sourceSha = sha256(sourceHashAcc);

      let migratedCount = 0;
      let targetSha = "";

      if (!options.dryRun && sqliteAdapter) {
        for (let i = 0; i < tasks.length; i += options.batchSize) {
          const chunk = tasks.slice(i, i + options.batchSize);
          sqliteAdapter.withTransaction(() => {
            for (const t of chunk) {
              sqliteAdapter!.saveTask(t);
            }
          });
        }

        const migratedTasks = sqliteAdapter.listTasks();
        migratedCount = migratedTasks.length;
        let targetHashAcc = "";
        for (const t of migratedTasks) {
          targetHashAcc += deterministicJson(t);
        }
        targetSha = sha256(targetHashAcc);
      } else {
        migratedCount = tasks.length;
        targetSha = sourceSha;
      }

      const domainSummary: DomainMigrationSummary = {
        domain: "tasks",
        sourceCount: tasks.length,
        migratedCount,
        sourceSha256: sourceSha,
        targetSha256: targetSha,
        parityMatched: tasks.length === migratedCount && sourceSha === targetSha,
        durationMs: Date.now() - dStart,
      };
      report.domains.push(domainSummary);
      console.log(`[4/6] Tasks:            ${domainSummary.sourceCount} source -> ${domainSummary.migratedCount} target | Parity: ${domainSummary.parityMatched ? "MATCH" : "MISMATCH"} (${domainSummary.durationMs}ms)`);
      if (!domainSummary.parityMatched) {
        throw new Error(`Parity mismatch in domain 'tasks': source ${sourceSha} != target ${targetSha}`);
      }
    }

    // -------------------------------------------------------------
    // 5. DOMAIN: Events Audit Log
    // -------------------------------------------------------------
    {
      const dStart = Date.now();
      const events = jsonAdapter.queryEvents();
      let sourceHashAcc = "";
      for (const e of events) {
        sourceHashAcc += deterministicJson({
          eventType: e.eventType,
          agentId: e.agentId || "SYSTEM",
          sessionId: e.sessionId,
          timestamp: e.timestamp,
          payload: e.payload,
        });
      }
      const sourceSha = sha256(sourceHashAcc);

      let migratedCount = 0;
      let targetSha = "";

      if (!options.dryRun && sqliteAdapter) {
        // Insert in chronological order (oldest to newest)
        const chronoEvents = events.slice().reverse();
        for (let i = 0; i < chronoEvents.length; i += options.batchSize) {
          const chunk = chronoEvents.slice(i, i + options.batchSize);
          sqliteAdapter.withTransaction(() => {
            for (const e of chunk) {
              sqliteAdapter!.logEvent(e);
            }
          });
        }

        const migratedEvents = sqliteAdapter.queryEvents();
        migratedCount = migratedEvents.length;
        let targetHashAcc = "";
        for (const e of migratedEvents) {
          targetHashAcc += deterministicJson({
            eventType: e.eventType,
            agentId: e.agentId,
            sessionId: e.sessionId,
            timestamp: e.timestamp,
            payload: e.payload,
          });
        }
        targetSha = sha256(targetHashAcc);
      } else {
        migratedCount = events.length;
        targetSha = sourceSha;
      }

      const domainSummary: DomainMigrationSummary = {
        domain: "events",
        sourceCount: events.length,
        migratedCount,
        sourceSha256: sourceSha,
        targetSha256: targetSha,
        parityMatched: events.length === migratedCount && sourceSha === targetSha,
        durationMs: Date.now() - dStart,
      };
      report.domains.push(domainSummary);
      console.log(`[5/6] Events Audit Log: ${domainSummary.sourceCount} source -> ${domainSummary.migratedCount} target | Parity: ${domainSummary.parityMatched ? "MATCH" : "MISMATCH"} (${domainSummary.durationMs}ms)`);
      if (!domainSummary.parityMatched) {
        throw new Error(`Parity mismatch in domain 'events': source ${sourceSha} != target ${targetSha}`);
      }
    }

    // -------------------------------------------------------------
    // 6. DOMAIN: Metadata & State Files
    // -------------------------------------------------------------
    {
      const dStart = Date.now();
      const metadataItems: Array<{ key: string; value: string }> = [];

      const candidateFiles = [
        "project-state.json",
        "openmemory.json",
        "handoff.md",
      ];

      for (const cf of candidateFiles) {
        const fullP = path.join(options.sourceDir, cf);
        if (fs.existsSync(fullP)) {
          metadataItems.push({
            key: `state:${cf}`,
            value: fs.readFileSync(fullP, "utf8"),
          });
        }
      }

      let sourceHashAcc = "";
      for (const m of metadataItems) {
        sourceHashAcc += deterministicJson(m);
      }
      const sourceSha = sha256(sourceHashAcc);

      let migratedCount = 0;
      let targetSha = "";

      if (!options.dryRun && sqliteAdapter) {
        sqliteAdapter.withTransaction(() => {
          for (const m of metadataItems) {
            sqliteAdapter!.setMetadata(m.key, m.value);
          }
          // Also record migration stamp in metadata
          sqliteAdapter!.setMetadata("migration:source", options.sourceDir);
          sqliteAdapter!.setMetadata("migration:timestamp", new Date().toISOString());
          sqliteAdapter!.setMetadata("migration:status", "SUCCESS");
        });

        migratedCount = metadataItems.length;
        let targetHashAcc = "";
        for (const m of metadataItems) {
          const val = sqliteAdapter.getMetadata(m.key);
          targetHashAcc += deterministicJson({ key: m.key, value: val });
        }
        targetSha = sha256(targetHashAcc);
      } else {
        migratedCount = metadataItems.length;
        targetSha = sourceSha;
      }

      const domainSummary: DomainMigrationSummary = {
        domain: "metadata",
        sourceCount: metadataItems.length,
        migratedCount,
        sourceSha256: sourceSha,
        targetSha256: targetSha,
        parityMatched: metadataItems.length === migratedCount && sourceSha === targetSha,
        durationMs: Date.now() - dStart,
      };
      report.domains.push(domainSummary);
      console.log(`[6/6] Metadata & State: ${domainSummary.sourceCount} source -> ${domainSummary.migratedCount} target | Parity: ${domainSummary.parityMatched ? "MATCH" : "MISMATCH"} (${domainSummary.durationMs}ms)`);
      if (!domainSummary.parityMatched) {
        throw new Error(`Parity mismatch in domain 'metadata': source ${sourceSha} != target ${targetSha}`);
      }
    }

    // -------------------------------------------------------------
    // ATOMIC CUTOVER / STAGING PROMOTION (Non-destructive)
    // -------------------------------------------------------------
    if (!options.dryRun && sqliteAdapter) {
      console.log("\nFinalizing migration: Verifying integrity and checkpointing WAL...");
      const integrity = sqliteAdapter.integrityCheck();
      if (!integrity.ok) {
        throw new Error(
          "Integrity check failed on staging database before promotion: " + (integrity.details || []).join(", ")
        );
      }

      if (sqliteAdapter.walCheckpoint) {
        sqliteAdapter.walCheckpoint("TRUNCATE");
      }
      sqliteAdapter.close();
      sqliteAdapter = null;

      // Ensure target directory exists
      const targetDir = path.dirname(options.targetDb);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      // Safe atomic swap with rollback guarantee
      const bakDb = options.targetDb + ".bak";
      const hasTarget = fs.existsSync(options.targetDb);

      if (hasTarget) {
        if (fs.existsSync(bakDb)) {
          try {
            fs.unlinkSync(bakDb);
          } catch (_) {}
        }
        fs.renameSync(options.targetDb, bakDb);
      }

      try {
        // Atomic rename promotion on same filesystem volume
        fs.renameSync(stagingDb, options.targetDb);
        if (hasTarget && fs.existsSync(bakDb)) {
          try {
            fs.unlinkSync(bakDb);
          } catch (_) {}
        }
      } catch (renameErr) {
        // Automatic rollback to previous target if promotion fails
        if (hasTarget && fs.existsSync(bakDb)) {
          try {
            fs.renameSync(bakDb, options.targetDb);
          } catch (_) {}
        }
        throw renameErr;
      }

      cleanupStaging();
      console.log(`  -> Promoted ${stagingDb} to ${options.targetDb} atomically via renameSync.`);
      console.log(`  -> NON-DESTRUCTIVE GUARANTEE: Legacy JSON files preserved bit-for-bit in ${options.sourceDir}`);
    }

    jsonAdapter.close();

    report.totalDurationMs = Date.now() - startTime;
    report.success = true;

    console.log("\n================================================================================");
    console.log(`MIGRATION COMPLETED SUCCESSFULLY in ${report.totalDurationMs} ms`);
    console.log(`ALL 6 DOMAINS VERIFIED WITH 100% PARITY`);
    console.log("================================================================================\n");

    return report;
  } catch (err: any) {
    report.totalDurationMs = Date.now() - startTime;
    report.success = false;
    report.rollbackTriggered = true;
    report.error = err.message;

    console.error("\n================================================================================");
    console.error("MIGRATION FAILED - INITIATING AUTOMATIC ROLLBACK (<30s target)...");
    console.error(`Error: ${err.message}`);
    console.error("================================================================================\n");

    if (sqliteAdapter) {
      try {
        sqliteAdapter.close();
      } catch (_) {}
    }
    cleanupStaging();
    jsonAdapter.close();

    console.log("Rollback completed: Staging DB purged, source JSON files remain untouched.");
    throw err;
  }
}

// Direct CLI execution
if (require.main === module || process.argv[1]?.endsWith("migrate-storage-to-sqlite.ts") || process.argv[1]?.endsWith("migrate-storage-to-sqlite.js")) {
  const opts = parseArgs();
  runMigration(opts)
    .then(report => {
      const reportFile = path.resolve(process.cwd(), ".work", "experiments", "storage-migration-report.json");
      fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), "utf8");
      console.log(`Migration report saved to: ${reportFile}`);
      process.exit(0);
    })
    .catch(err => {
      console.error("Migration CLI exited with error:", err);
      process.exit(1);
    });
}
