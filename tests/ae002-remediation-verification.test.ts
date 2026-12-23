/**
 * AE-002 Remediation Verification Suite (Phases C, D, G)
 *
 * Verifies:
 * 1. Phase C: Dynamic multi-project isolation with arbitrary project IDs (no knownDomains)
 *    across ScopedContextPack and KnowledgeTMSSubsystem.explainDecisionLineage.
 * 2. Phase D: BackupManager full backup, SHA-256 manifest, bit-for-bit restore, tamper
 *    detection, invalid JSON rejection, and legacy backward compatibility for standalone
 *    .openmemory/knowledge/*.json files.
 * 3. Phase G: Semantic neutrality of DeterministicConceptVectorAdapter (no hardcoded
 *    benchmark 'inventory' cluster, generic 'security' cluster, optional customClusters).
 */

import * as assert from "assert";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import * as crypto from "crypto";
import { StorageEngine } from "../src/storage";
import { DeterministicConceptVectorAdapter } from "../src/storage/retrieval/semantic-adapter";

function makeTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function sha256(content: string): string {
  return crypto.createHash("sha256").update(content, "utf-8").digest("hex");
}

async function runTests() {
  let passed = 0;
  const total = 10;

  console.log("=================================================================");
  console.log("=== AE-002 REMEDIATION VERIFICATION SUITE (PHASES C, D, G)    ===");
  console.log("=================================================================");

  // -----------------------------------------------------------------
  // PHASE C: Dynamic Multi-Project Isolation (Arbitrary Project IDs)
  // -----------------------------------------------------------------
  const isoDir = makeTempDir("evocara-ae002-iso-");
  try {
    const storage = new StorageEngine(isoDir);
    storage.ensureStorageStructure();
    const manifest = storage.getOrInitManifest();
    manifest.projectName = "zephyr-core-91";
    fs.writeFileSync(
      path.join(isoDir, ".openmemory", "openmemory.json"),
      JSON.stringify(manifest, null, 2),
      "utf-8"
    );

    const researchesDir = path.join(isoDir, ".openmemory", "knowledge", "researches");
    fs.mkdirSync(researchesDir, { recursive: true });

    // Local project research
    const localResearch = {
      id: "RES-zephyr-01",
      projectId: "zephyr-core-91",
      topic: "Zephyr Queue Architecture",
      category: "architecture",
      createdAt: new Date().toISOString(),
      items: [
        {
          id: "KI-zephyr-01",
          projectId: "zephyr-core-91",
          title: "Zephyr retry policy",
          content: "Zephyr uses exponential backoff with jitter for queue retries.",
          category: "architecture",
          tags: ["queue", "retry"],
          confidence: 0.95,
          createdAt: new Date().toISOString(),
          provenance: { repository: "zephyr-core-91" },
        },
      ],
    };

    // Foreign arbitrary project research injected on disk (collision/leakage test)
    const foreignResearch = {
      id: "RES-aurora-01",
      projectId: "aurora-ledger-42",
      topic: "Aurora Secret Ledger",
      category: "architecture",
      createdAt: new Date().toISOString(),
      items: [
        {
          id: "KI-aurora-01",
          projectId: "aurora-ledger-42",
          title: "Aurora retry policy",
          content: "Aurora ledger confidential retry secret token.",
          category: "architecture",
          tags: ["queue", "retry"],
          confidence: 0.95,
          createdAt: new Date().toISOString(),
          provenance: { repository: "aurora-ledger-42" },
        },
      ],
    };

    fs.writeFileSync(path.join(researchesDir, "RES-zephyr-01.json"), JSON.stringify(localResearch, null, 2));
    fs.writeFileSync(path.join(researchesDir, "RES-aurora-01.json"), JSON.stringify(foreignResearch, null, 2));

    // Test 1: ScopedContextPack isolates arbitrary foreign project
    const pack = storage.buildScopedContextPack({
      projectId: "zephyr-core-91",
      query: "retry policy",
    });
    const serializedPack = JSON.stringify(pack);
    assert.ok(
      !serializedPack.includes("Aurora ledger confidential"),
      "ScopedContextPack must NOT leak content from arbitrary foreign project 'aurora-ledger-42'"
    );
    console.log("  [PASS 1/10] ScopedContextPack excludes arbitrary foreign project 'aurora-ledger-42'");
    passed++;

    // Test 2: explainDecisionLineage rejects cross-project request fail-closed
    const crossLineage = storage.explainDecisionLineage("KI-aurora-01", {
      projectId: "aurora-ledger-42",
    });
    assert.strictEqual(crossLineage.nodes.length, 0, "Cross-project lineage query must return 0 nodes");
    assert.ok(
      crossLineage.errorReason && crossLineage.errorReason.includes("Access denied"),
      "Cross-project lineage query must return explicit Access denied reason"
    );
    console.log("  [PASS 2/10] explainDecisionLineage rejects cross-project query fail-closed");
    passed++;

    // Test 3: explainDecisionLineage on bound project cannot see foreign project's item
    const foreignInLocal = storage.explainDecisionLineage("KI-aurora-01", {
      projectId: "zephyr-core-91",
    });
    assert.strictEqual(
      foreignInLocal.nodes.length,
      0,
      "Bound project 'zephyr-core-91' must NOT resolve item belonging to 'aurora-ledger-42'"
    );
    console.log("  [PASS 3/10] explainDecisionLineage isolates foreign items with arbitrary project IDs");
    passed++;
  } finally {
    fs.rmSync(isoDir, { recursive: true, force: true });
  }

  // -----------------------------------------------------------------
  // PHASE D: BackupManager for Standalone .openmemory/knowledge/*.json
  // -----------------------------------------------------------------
  const bkDir = makeTempDir("evocara-ae002-backup-");
  try {
    const storage = new StorageEngine(bkDir);
    storage.ensureStorageStructure();
    storage.getOrInitManifest();
    storage.getOrInitProjectState();

    const knowledgeDir = path.join(bkDir, ".openmemory", "knowledge");
    fs.mkdirSync(knowledgeDir, { recursive: true });

    const standaloneA = JSON.stringify(
      { id: "KI-standalone-a", title: "Local cache invariant", content: "Always fsync before rename." },
      null,
      2
    );
    const standaloneB = JSON.stringify(
      { id: "KI-standalone-b", title: "SQLite WAL tuning", content: "Use busy_timeout=5000." },
      null,
      2
    );
    const fileA = path.join(knowledgeDir, "ki-standalone-a.json");
    const fileB = path.join(knowledgeDir, "ki-standalone-b.json");
    fs.writeFileSync(fileA, standaloneA, "utf-8");
    fs.writeFileSync(fileB, standaloneB, "utf-8");

    // Test 4: Backup captures standalone knowledge/*.json with SHA-256 in manifest
    const meta = storage.createBackup("ae002-standalone-test");
    const manifestPath = path.join(meta.backupPath, "manifest.json");
    const bkManifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    const entryA = bkManifest.files.find((f: any) => f.name === "knowledge/ki-standalone-a.json");
    const entryB = bkManifest.files.find((f: any) => f.name === "knowledge/ki-standalone-b.json");
    assert.ok(entryA && entryA.sha256 === sha256(standaloneA), "manifest must contain exact SHA-256 for ki-standalone-a.json");
    assert.ok(entryB && entryB.sha256 === sha256(standaloneB), "manifest must contain exact SHA-256 for ki-standalone-b.json");
    console.log("  [PASS 4/10] BackupManager snapshots standalone .openmemory/knowledge/*.json with SHA-256");
    passed++;

    // Test 5: Bit-for-bit restore after live deletion & corruption
    fs.unlinkSync(fileA);
    fs.writeFileSync(fileB, '{"corrupted": true}', "utf-8");
    const restoreRes = storage.restoreBackup(meta.id);
    assert.strictEqual(restoreRes, true, "Restore must succeed");
    assert.strictEqual(fs.readFileSync(fileA, "utf-8"), standaloneA, "ki-standalone-a.json must be restored bit-for-bit");
    assert.strictEqual(fs.readFileSync(fileB, "utf-8"), standaloneB, "ki-standalone-b.json must be restored bit-for-bit");
    console.log("  [PASS 5/10] Bit-for-bit atomic restore of deleted & modified standalone knowledge/*.json");
    passed++;

    // Test 6: Tamper detection on backed-up standalone knowledge file
    const tamperedPath = path.join(meta.backupPath, "knowledge", "ki-standalone-a.json");
    fs.writeFileSync(tamperedPath, '{"tampered": true}', "utf-8");
    let tamperRejected = false;
    try {
      storage.restoreBackup(meta.id);
    } catch (err: any) {
      tamperRejected = err.message.includes("SHA-256 integrity mismatch");
    }
    assert.strictEqual(tamperRejected, true, "Restore must reject tampered knowledge/*.json via SHA-256 mismatch");
    console.log("  [PASS 6/10] Tamper detection rejects modified standalone knowledge/*.json in backup");
    passed++;

    // Test 7: Invalid JSON rejection in pre-flight check
    fs.writeFileSync(tamperedPath, "{ invalid json", "utf-8");
    let invalidJsonRejected = false;
    try {
      storage.restoreBackup(meta.id);
    } catch (err: any) {
      invalidJsonRejected = err.message.includes("Invalid JSON content");
    }
    assert.strictEqual(invalidJsonRejected, true, "Restore must reject malformed JSON in backup knowledge/*.json");
    console.log("  [PASS 7/10] Pre-flight validation rejects malformed JSON in backup knowledge/*.json");
    passed++;

    // Test 8: Backward compatibility with legacy backup lacking knowledge/ subdirectory
    const legacyMeta = storage.createBackup("ae002-legacy-compat");
    fs.rmSync(path.join(legacyMeta.backupPath, "knowledge"), { recursive: true, force: true });
    const legacyManifestPath = path.join(legacyMeta.backupPath, "manifest.json");
    const legacyManifest = JSON.parse(fs.readFileSync(legacyManifestPath, "utf-8"));
    legacyManifest.files = legacyManifest.files.filter((f: any) => !String(f.name).startsWith("knowledge/"));
    fs.writeFileSync(legacyManifestPath, JSON.stringify(legacyManifest, null, 2), "utf-8");
    const legacyRestore = storage.restoreBackup(legacyMeta.id);
    assert.strictEqual(legacyRestore, true, "Legacy backup without knowledge/ dir must still restore cleanly");
    console.log("  [PASS 8/10] Backward compatibility preserved for legacy backups without knowledge/ directory");
    passed++;
  } finally {
    fs.rmSync(bkDir, { recursive: true, force: true });
  }

  // -----------------------------------------------------------------
  // PHASE G: Semantic Neutrality of DeterministicConceptVectorAdapter
  // -----------------------------------------------------------------
  const adapter = new DeterministicConceptVectorAdapter(128);
  const expInv = adapter.explainSimilarity("warehouse stock fifo", "product lot cogs");
  assert.ok(
    !(expInv.matchedConcepts || []).includes("inventory"),
    "Default adapter must NOT contain hardcoded benchmark 'inventory' concept cluster"
  );
  const expSec = adapter.explainSimilarity("path traversal security", "sandbox isolation validation");
  assert.ok(
    (expSec.matchedConcepts || []).includes("security"),
    "Default adapter must include generic software engineering 'security' concept cluster"
  );
  assert.ok(expSec.similarity > 0 && expSec.similarity <= 1, "Similarity must remain normalized in (0, 1]");
  console.log("  [PASS 9/10] Semantic adapter removes hardcoded 'inventory' cluster and supports generic 'security' cluster");
  passed++;

  const customAdapter = new DeterministicConceptVectorAdapter(128, {
    custom_domain: ["telemetry", "observability", "tracing"],
  });
  const expCustom = customAdapter.explainSimilarity("telemetry metrics", "observability tracing");
  assert.ok(
    (expCustom.matchedConcepts || []).includes("custom_domain"),
    "Adapter must support optional user-supplied customClusters"
  );
  console.log("  [PASS 10/10] Semantic adapter supports configurable customClusters");
  passed++;

  console.log(`\n=== ALL ${passed}/${total} AE-002 REMEDIATION VERIFICATION TESTS PASSED (100%) ===`);
}

runTests().catch((err) => {
  console.error("[FAIL] AE-002 Remediation Verification Suite failed:", err);
  process.exit(1);
});
