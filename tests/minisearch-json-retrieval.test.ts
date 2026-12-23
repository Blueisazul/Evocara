import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import assert from "assert";
import { StorageEngine, ResearchRecord } from "../src/storage";

function createTempDir(prefix: string): string {
  const tmpDir = path.join(os.tmpdir(), `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  return tmpDir;
}

function cleanupTempDir(dir: string): void {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (_) {}
}

export function runMiniSearchJsonRetrievalTests() {
  console.log("=================================================================");
  console.log("=== GAP-RET-01: MINISEARCH RETRIEVAL ON JSON BACKEND TESTS    ===");
  console.log("=================================================================\n");

  const testRoot = createTempDir("evocara-minisearch-json-test");
  const storage = new StorageEngine({
    baseDir: testRoot,
    backend: "json",
  });
  storage.getOrInitProjectState();
  const testAgent = "retrieval-tester";
  const testSession = "sess-retrieval-001";
  storage.registerSession({ id: testSession, agentId: testAgent, status: "ACTIVE" });

  let passed = 0;
  let total = 0;

  function test(name: string, fn: () => void) {
    total++;
    try {
      fn();
      console.log(`  [PASS ${total}] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  [FAIL ${total}] ${name}:`, err.message);
      throw err;
    }
  }

  try {
    // 1. Initial State / Empty Index
    test("Initial index handles queries cleanly with zero matches when empty", () => {
      const results = storage.queryKnowledgeItems({ query: "authentication" });
      assert.strictEqual(results.length, 0, "Empty index should yield zero results");
    });

    // 2. Indexing and Querying Knowledge Items
    test("Save research record atomically indexes items in MiniSearch and retrieves them", () => {
      const research1: ResearchRecord = {
        id: "RES-ARCH-001",
        topic: "Core Authentication Architecture",
        category: "ARCHITECTURE",
        status: "COMPLETED",
        summary: "Architecture decision record for token verification and auth guards.",
        items: [
          {
            id: "KNOW-AUTH-001",
            type: "DECISION",
            classification: "ARCHITECTURE",
            title: "JWT Token Verification Guard",
            content: "Implements asymmetric RS256 signature verification for identity tokens.",
            tags: ["jwt", "authentication", "security"],
            lifecycleState: "ACCEPTED",
            provenance: {
              source: "auth-spec.md",
              author: "Lead Architect",
              timestamp: new Date().toISOString(),
            },
          },
          {
            id: "KNOW-AUTH-002",
            type: "FINDING",
            classification: "QA",
            title: "OAuth Callback Latency Analysis",
            content: "Benchmark indicates token exchange endpoint has 45ms p99 latency.",
            tags: ["oauth", "latency", "benchmark"],
            lifecycleState: "VALIDATED",
            provenance: {
              source: "benchmarks.log",
              author: "QA Engineer",
              timestamp: new Date().toISOString(),
            },
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.saveResearch(research1, testAgent, testSession);

      const authMatches = storage.queryKnowledgeItems({ query: "authentication" });
      assert.strictEqual(authMatches.length >= 1, true, "Should find at least 1 authentication match");
      assert.strictEqual(authMatches[0].item.id, "KNOW-AUTH-001");
      assert.strictEqual(authMatches[0].researchId, "RES-ARCH-001");
      assert.strictEqual(typeof authMatches[0].score, "number");
      assert.strictEqual(authMatches[0].score! > 0, true);
    });

    // 3. Typo Tolerance and Fuzzy Matching
    test("Typo tolerance retrieves target documents with slight spelling variations", () => {
      // Query "authentiction" (missing 'a') or "tokenn"
      const typoMatches = storage.queryKnowledgeItems({ query: "authentiction" });
      assert.strictEqual(typoMatches.length >= 1, true, "Fuzzy query should match despite 1 typo");
      assert.strictEqual(typoMatches[0].item.id, "KNOW-AUTH-001");
    });

    // 4. Spanish Diacritics and Accents Normalization
    test("Spanish accents and diacritics are normalized and matched bidirectionally", () => {
      const researchES: ResearchRecord = {
        id: "RES-CONFIG-ES",
        topic: "Configuración y Autenticación del Sistema",
        category: "ARCHITECTURE",
        status: "COMPLETED",
        summary: "Guía de parámetros de configuración de red y autenticación federada.",
        items: [
          {
            id: "KNOW-ES-001",
            type: "RULE",
            classification: "SECURITY",
            title: "Configuración Obligatoria de Cifrado",
            content: "Es mandatorio habilitar TLS 1.3 y verificación de certificados en producción.",
            tags: ["cifrado", "configuracion", "seguridad"],
            lifecycleState: "ACCEPTED",
            provenance: {
              source: "politicas-seguridad.md",
              author: "Auditor",
              timestamp: new Date().toISOString(),
            },
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.saveResearch(researchES, testAgent, testSession);

      // Query without accent: "configuracion" matches title with "Configuración"
      const noAccentMatch = storage.queryKnowledgeItems({ query: "configuracion" });
      assert.strictEqual(noAccentMatch.some((m) => m.item.id === "KNOW-ES-001"), true);

      // Query with accent: "cifrado producción" matches
      const accentMatch = storage.queryKnowledgeItems({ query: "producción" });
      assert.strictEqual(accentMatch.some((m) => m.item.id === "KNOW-ES-001"), true);
    });

    // 5. Dynamic Index Mutation Consistency
    test("Dynamic mutation on saveResearch updates index without server restart", () => {
      const updatedResearch1 = storage.getResearch("RES-ARCH-001")!;
      assert.ok(updatedResearch1);

      // Add a third item
      updatedResearch1.items.push({
        id: "KNOW-AUTH-003",
        type: "DECISION",
        classification: "SECURITY",
        title: "Session Revocation Blacklist",
        content: "Redis-backed distributed bloom filter for immediate token revocation.",
        tags: ["revocation", "redis", "bloom-filter"],
        lifecycleState: "ACCEPTED",
        provenance: {
          source: "revocation-design.md",
          author: "Security Engineer",
          timestamp: new Date().toISOString(),
        },
      });

      storage.saveResearch(updatedResearch1, testAgent, testSession);

      const revocationMatches = storage.queryKnowledgeItems({ query: "revocation redis" });
      assert.strictEqual(revocationMatches.length >= 1, true);
      assert.strictEqual(revocationMatches[0].item.id, "KNOW-AUTH-003");
    });

    // 6. Delete Knowledge Item Purges from Index
    test("deleteKnowledgeItem immediately removes item from MiniSearch index", () => {
      const beforeDelete = storage.queryKnowledgeItems({ query: "revocation redis" });
      assert.strictEqual(beforeDelete.length >= 1, true);

      const delRes = storage.deleteKnowledgeItem({
        researchId: "RES-ARCH-001",
        itemId: "KNOW-AUTH-003",
        agentId: testAgent,
        sessionId: testSession,
      });
      assert.strictEqual(delRes.success, true);

      const afterDelete = storage.queryKnowledgeItems({ query: "revocation redis" });
      assert.strictEqual(afterDelete.length, 0, "Item should no longer be indexed after deletion");
    });

    // 7. Delete Research Record Purges from Index
    test("deleteResearch purges all associated items from MiniSearch index", () => {
      const beforeDel = storage.queryKnowledgeItems({ query: "cifrado producción" });
      assert.strictEqual(beforeDel.length >= 1, true);

      const deleted = storage.deleteResearch("RES-CONFIG-ES");
      assert.strictEqual(deleted, true);

      const afterDel = storage.queryKnowledgeItems({ query: "cifrado producción" });
      assert.strictEqual(afterDel.length, 0, "Items from deleted research must not appear in search");
    });

    // 8. TMS Lifecycle State Multipliers and Filtering
    test("TMS Lifecycle state weighting ranks active ACCEPTED items above SUPERSEDED", () => {
      const researchTMS: ResearchRecord = {
        id: "RES-TMS-TEST",
        topic: "Database Engine Architecture Selection",
        category: "ARCHITECTURE",
        status: "COMPLETED",
        summary: "Architecture evolution from MySQL to SQLite/WAL.",
        items: [
          {
            id: "KNOW-DB-OLD",
            type: "DECISION",
            classification: "ARCHITECTURE",
            title: "Database Engine Choice MySQL",
            content: "Original database choice using standalone MySQL server cluster.",
            tags: ["database", "storage", "engine"],
            lifecycleState: "SUPERSEDED",
            provenance: {
              source: "adr-001.md",
              author: "Past Team",
              timestamp: "2025-01-01T00:00:00Z",
            },
          },
          {
            id: "KNOW-DB-NEW",
            type: "DECISION",
            classification: "ARCHITECTURE",
            title: "Database Engine Choice SQLite",
            content: "Adopt embedded SQLite WAL mode database engine for local-first zero latency.",
            tags: ["database", "storage", "engine"],
            lifecycleState: "ACCEPTED",
            provenance: {
              source: "adr-015.md",
              author: "Current Team",
              timestamp: "2026-10-01T00:00:00Z",
            },
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.saveResearch(researchTMS, testAgent, testSession);

      // Default search: ACCEPTED must strongly outrank SUPERSEDED
      const rankResults = storage.queryKnowledgeItems({ query: "database engine choice" });
      assert.strictEqual(rankResults.length >= 1, true);
      assert.strictEqual(rankResults[0].item.id, "KNOW-DB-NEW", "Active ACCEPTED item should be top ranked");

      // With includeObsolete: false, SUPERSEDED must be completely excluded
      const activeOnly = storage.queryKnowledgeItems({ query: "database engine choice", includeObsolete: false });
      assert.strictEqual(activeOnly.some((m) => m.item.id === "KNOW-DB-OLD"), false);
      assert.strictEqual(activeOnly.some((m) => m.item.id === "KNOW-DB-NEW"), true);
    });

    // 9. Query Observability with Explain Mode
    test("explain mode produces comprehensive QueryExplainReport with candidate diagnostics", () => {
      const explainReport = storage.explainQueryKnowledgeItems({
        query: "database engine",
        includeObsolete: false,
      });

      assert.strictEqual(explainReport.query, "database engine");
      assert.strictEqual(Array.isArray(explainReport.matches), true);
      assert.strictEqual(Array.isArray(explainReport.suppressed), true);
      assert.strictEqual(explainReport.matchesCount >= 1, true);

      // Verify that KNOW-DB-OLD was registered in suppressed candidates with OBSOLETE_LIFECYCLE
      const suppressedObsolete = explainReport.suppressed.find((s) => s.itemId === "KNOW-DB-OLD");
      assert.ok(suppressedObsolete, "Suppressed candidates must include obsolete item");
      assert.strictEqual(suppressedObsolete?.reason, "OBSOLETE_LIFECYCLE");
    });

    // 10. Rebuild Index Restores Full Consistency
    test("rebuildMiniSearchIndex re-scans JSON records and restores complete index", () => {
      const adapter = storage.getMiniSearchAdapter();
      adapter.clear();
      assert.strictEqual(adapter.documentCount, 0, "Index cleared");

      const indexedCount = storage.rebuildMiniSearchIndex();
      assert.strictEqual(indexedCount > 0, true, "Rebuild should index all active items");
      assert.strictEqual(adapter.documentCount, indexedCount);

      const reCheck = storage.queryKnowledgeItems({ query: "database engine" });
      assert.strictEqual(reCheck.length >= 1, true, "Search works again after rebuild");
    });

    console.log(`\n=== ALL ${passed}/${total} MINISEARCH JSON RETRIEVAL TESTS PASSED (100%) ===\n`);
  } finally {
    cleanupTempDir(testRoot);
  }
}

if (require.main === module) {
  runMiniSearchJsonRetrievalTests();
}
