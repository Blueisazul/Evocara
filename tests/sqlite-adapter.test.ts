import * as path from "path";
import * as fs from "fs";
import * as os from "os";
import * as assert from "assert";

import { NodeSqliteStorageAdapter } from "../src/storage/adapters/node-sqlite-adapter";

const testDir = path.join(os.tmpdir(), `evocara-sqlite-test-${Date.now()}`);
const TEST_DB = path.join(testDir, `test_sqlite_${Date.now()}.db`);

function cleanup() {
  try {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  } catch (_) {}
}

export async function runSqliteAdapterTests() {
  fs.mkdirSync(testDir, { recursive: true });
  console.log("=== TESTING NodeSqliteStorageAdapter & Migrations ===");

  const adapter = new NodeSqliteStorageAdapter({
    dbPath: TEST_DB,
    busyTimeoutMs: 3000,
    synchronous: "NORMAL",
    autoRunMigrations: true,
  });

  // 1. Initialization & Migrations
  adapter.initialize();
  assert.strictEqual(adapter.isOpen(), true, "Adapter should be open");
  console.log("  [PASS] 1. Initialization and automatic migration run");

  // 2. Metadata Store
  adapter.setMetadata("system.version", "0.4.0");
  assert.strictEqual(adapter.getMetadata("system.version"), "0.4.0");
  adapter.setMetadata("system.version", "0.4.1");
  assert.strictEqual(adapter.getMetadata("system.version"), "0.4.1");
  adapter.deleteMetadata("system.version");
  assert.strictEqual(adapter.getMetadata("system.version"), null);
  console.log("  [PASS] 2. Metadata Key-Value CRUD");

  // 3. Research CRUD & Filtering
  const res1 = {
    id: "RES-001",
    schemaVersion: 1,
    topic: "Memory Architecture Evaluation",
    category: "ARCHITECTURE",
    summary: "Evaluating persistence models.",
    status: "COMPLETED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sessionId: "SES-001",
    agentId: "AGENT-ALPHA",
    items: [
      {
        id: "KI-001",
        type: "FINDING",
        classification: "CORE_REQUIREMENT",
        title: "SQLite provides ACID reliability",
        content: "WAL mode enables concurrent reading while writing.",
        provenance: { agentId: "AGENT-ALPHA", timestamp: new Date().toISOString() },
      },
    ],
    relations: [],
  };

  adapter.saveResearch(res1);
  const fetchedRes = adapter.getResearch("RES-001");
  assert.strictEqual(fetchedRes.id, "RES-001");
  assert.strictEqual(fetchedRes.topic, "Memory Architecture Evaluation");
  assert.strictEqual(fetchedRes.items.length, 1);
  assert.strictEqual(fetchedRes.items[0].id, "KI-001");

  const listByCat = adapter.listResearches({ category: "ARCHITECTURE" });
  assert.strictEqual(listByCat.length, 1);
  assert.strictEqual(listByCat[0].id, "RES-001");

  const listByNonExistent = adapter.listResearches({ category: "NON_EXISTENT" });
  assert.strictEqual(listByNonExistent.length, 0);
  console.log("  [PASS] 3. Research Record CRUD and Indexed Filtering");

  // 4. Knowledge Items and Relations
  const ki = adapter.getKnowledgeItem("KI-001");
  assert.strictEqual(ki.title, "SQLite provides ACID reliability");

  const rel1 = {
    id: "REL-001",
    relationType: "SUPPORTS",
    sourceItemId: "KI-001",
    targetItemId: "KI-002",
    targetResearchRecordId: "RES-002",
    rationale: "Evidence links finding to requirement",
    createdAt: new Date().toISOString(),
    provenance: { agentId: "AGENT-ALPHA", timestamp: new Date().toISOString() },
  };
  adapter.saveKnowledgeRelation(rel1);
  const rels = adapter.listKnowledgeRelations("KI-001");
  assert.strictEqual(rels.length, 1);
  assert.strictEqual(rels[0].id, "REL-001");
  console.log("  [PASS] 4. Knowledge Items and Relations linkage");

  // 5. ADRs and Votes
  const adr1 = {
    id: "ADR-001",
    title: "Adoption of SQLite Persistence",
    status: "IN_REVIEW",
    date: "2026-11-01",
    context: "Need transactional ACID persistence.",
    decision: "Adopt node:sqlite with WAL mode.",
    consequences: "Eliminates Atomics.wait event loop blocking.",
  };
  adapter.saveADR(adr1);
  adapter.saveADRVote("ADR-001", {
    agentId: "AGENT-ALPHA",
    decision: "APPROVE",
    timestamp: new Date().toISOString(),
    rationale: "Benchmark demonstrates speedup",
  });

  const fetchedADR = adapter.getADR("ADR-001");
  assert.strictEqual(fetchedADR.id, "ADR-001");
  assert.strictEqual(fetchedADR.votes.length, 1);
  assert.strictEqual(fetchedADR.votes[0].decision, "APPROVE");
  console.log("  [PASS] 5. ADR Record and Governance Votes");

  // 6. Sessions and Tasks
  const ses1 = {
    id: "SES-001",
    agentId: "AGENT-ALPHA",
    status: "ACTIVE",
    startedAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };
  adapter.saveSession(ses1);
  assert.strictEqual(adapter.getSession("SES-001").agentId, "AGENT-ALPHA");

  const task1 = {
    id: "TASK-001",
    assignedSessionId: "SES-001",
    title: "Benchmarking SQLite Concurrency",
    description: "Run multi-process tests",
    status: "COMPLETED",
    createdAgentId: "AGENT-ALPHA",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  adapter.saveTask(task1);
  assert.strictEqual(adapter.getTask("TASK-001").title, "Benchmarking SQLite Concurrency");
  console.log("  [PASS] 6. Sessions and Agent Tasks");

  // 7. Audit Log Events
  adapter.logEvent({
    eventType: "research.saved",
    agentId: "AGENT-ALPHA",
    sessionId: "SES-001",
    timestamp: new Date().toISOString(),
    payload: { researchId: "RES-001" },
  });
  const evts = adapter.queryEvents({ eventType: "research.saved" });
  assert.strictEqual(evts.length, 1);
  assert.strictEqual(evts[0].payload.researchId, "RES-001");
  console.log("  [PASS] 7. Audit Log Events recording and querying");

  // 8. Transactions, Savepoints and Rollback
  try {
    adapter.withTransaction(() => {
      adapter.saveSession({
        id: "SES-ROLLBACK-TEST",
        agentId: "AGENT-BETA",
        status: "ACTIVE",
        startedAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      });
      // Nested transaction
      adapter.withTransaction(() => {
        adapter.saveTask({
          id: "TASK-ROLLBACK-TEST",
          title: "Should be rolled back",
          description: "",
          status: "PENDING",
          createdAgentId: "AGENT-BETA",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      });
      throw new Error("Forced exception for rollback testing");
    });
  } catch (err: any) {
    assert.strictEqual(err.message, "Forced exception for rollback testing");
  }

  assert.strictEqual(adapter.getSession("SES-ROLLBACK-TEST"), null, "Session should be rolled back");
  assert.strictEqual(adapter.getTask("TASK-ROLLBACK-TEST"), null, "Task should be rolled back");
  console.log("  [PASS] 8. Nested Transactions and Rollback atomicity");

  // 9. Integrity Check & Diagnostics
  const integrity = adapter.integrityCheck();
  assert.strictEqual(integrity.ok, true);

  const stats = adapter.getStats();
  assert.strictEqual(stats.backend, "sqlite");
  assert.strictEqual(stats.researchCount, 1);
  assert.strictEqual(stats.adrCount, 1);
  assert.strictEqual(stats.sessionCount, 1);
  assert.strictEqual(stats.taskCount, 1);
  assert.strictEqual(stats.eventCount, 1);
  assert.ok(stats.dbSizeBytes > 0);
  console.log("  [PASS] 9. Integrity Check and Storage Diagnostics");

  // 10. Close and Reopen
  adapter.close();
  assert.strictEqual(adapter.isOpen(), false);
  adapter.initialize();
  assert.strictEqual(adapter.isOpen(), true);
  assert.strictEqual(adapter.getResearch("RES-001").id, "RES-001");
  adapter.close();
  console.log("  [PASS] 10. Clean close and reopen persistence verification");

  cleanup();
  console.log("--- NodeSqliteStorageAdapter Test Suite: 10/10 PASS ---\n");
}

if (require.main === module) {
  runSqliteAdapterTests().catch((err) => {
    console.error("FAILED:", err);
    cleanup();
    process.exit(1);
  });
}

