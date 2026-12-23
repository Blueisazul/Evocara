import assert from "assert";
import {
  MiniSearchRetrievalAdapter,
  BM25Engine,
  levenshteinDistance,
} from "../src/storage/retrieval/bm25";

export function runMiniSearchValidationSuite() {
  console.log("================================================================");
  console.log("   TEST SUITE: MiniSearch Retrieval & BM25 Scoring Validation   ");
  console.log("================================================================\n");

  let passed = 0;
  let total = 0;

  function test(name: string, fn: () => void) {
    total++;
    try {
      fn();
      console.log(`  [PASS] [${total.toString().padStart(2, "0")}] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  [FAIL] [${total.toString().padStart(2, "0")}] ${name}:`, err.message);
      throw err;
    }
  }

  const sampleItems: any[] = [
    {
      id: "ITEM-SQLITE-WAL",
      type: "DECISION",
      classification: "ARCHITECTURE",
      title: "SQLite WAL Mode Architecture",
      content: "Configures write-ahead logging journal mode for atomic operations and concurrency.",
      tags: ["sqlite", "wal", "database"],
      lifecycleState: "ACCEPTED",
      provenance: { timestamp: "2026-10-15T10:00:00Z" },
    },
    {
      id: "ITEM-POSTGRES-REP",
      type: "FINDING",
      classification: "ARCHITECTURE",
      title: "PostgreSQL Cluster Replication",
      content: "Evaluates logical replication streams and sharding across distributed nodes.",
      tags: ["postgres", "cluster", "replication"],
      lifecycleState: "ACCEPTED",
      provenance: { timestamp: "2026-10-16T12:00:00Z" },
    },
    {
      id: "ITEM-LEGACY-MONGO",
      type: "DECISION",
      classification: "ARCHITECTURE",
      title: "Legacy MongoDB Clustering",
      content: "Historical database clustering notes superseded by relational models.",
      tags: ["mongodb", "cluster", "nosql"],
      lifecycleState: "SUPERSEDED",
      provenance: { timestamp: "2026-09-01T08:00:00Z" },
    },
    {
      id: "ITEM-SPANISH-CACHE",
      type: "FACT",
      classification: "QA",
      title: "Optimización de Gestión de Caché",
      content: "Pruebas de validación y políticas de depuración en entornos de alta latencia.",
      tags: ["cache", "optimizacion"],
      lifecycleState: "VALIDATED",
      provenance: { timestamp: "2026-10-20T14:00:00Z" },
    },
  ];

  test("MiniSearchRetrievalAdapter instantiates with valid defaults", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    assert.strictEqual(adapter.documentCount, 0);
  });

  test("Index building and incremental additions/removals work cleanly", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);
    assert.strictEqual(adapter.documentCount, 4);

    const extraItem: any = {
      id: "ITEM-EXTRA",
      type: "NOTE",
      classification: "GENERAL",
      title: "Ephemeral Session Notes",
      content: "Temporary observation.",
      lifecycleState: "DRAFT",
      provenance: { timestamp: "2026-10-25T10:00:00Z" },
    };
    adapter.addOrUpdateItem(extraItem);
    assert.strictEqual(adapter.documentCount, 5);

    adapter.removeItem("ITEM-EXTRA");
    assert.strictEqual(adapter.documentCount, 4);
  });

  test("Exact matching prioritizes Title matches over Content-only matches", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const res = adapter.search("SQLite WAL Mode");
    assert(res.length > 0);
    assert.strictEqual(res[0].item.id, "ITEM-SQLITE-WAL");
    assert(res[0].score > 5.0, `Score should reflect boost weighting, got ${res[0].score}`);
  });

  test("Fuzzy matching successfully retrieves relevant items on typos (sqllite, clustr, jorunal)", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const typoRes1 = adapter.search("sqllite wal");
    assert(typoRes1.length > 0, 'Should match sqlite on typo "sqllite"');
    assert.strictEqual(typoRes1[0].item.id, "ITEM-SQLITE-WAL");

    const typoRes2 = adapter.search("clustr replication");
    assert(typoRes2.length > 0, 'Should match cluster on typo "clustr"');
    assert.strictEqual(typoRes2[0].item.id, "ITEM-POSTGRES-REP");
  });

  test("Short terms (< 4 chars) are not subjected to fuzzy matching, preventing false positives", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const resShort = adapter.search("wa");
    assert.strictEqual(resShort.length, 0, "Short 2-char query without exact match yields 0 hits");
  });

  test("Prefix search matches technical stems of length >= 4", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const resPrefix = adapter.search("postg");
    assert(resPrefix.length > 0);
    assert.strictEqual(resPrefix[0].item.id, "ITEM-POSTGRES-REP");
  });

  test("Accent-insensitive search retrieves Spanish items without requiring diacritics", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const res = adapter.search("optimizacion gestion cache");
    assert(res.length > 0);
    assert.strictEqual(res[0].item.id, "ITEM-SPANISH-CACHE");
  });

  test("TMS Lifecycle multiplier elevates ACCEPTED items and demotes SUPERSEDED items", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const res = adapter.search("clustering database");
    assert(res.length >= 2);
    assert.strictEqual(res[0].item.id, "ITEM-POSTGRES-REP", "ACCEPTED item must rank #1 over SUPERSEDED");
    const mongoRes = res.find((r) => r.item.id === "ITEM-LEGACY-MONGO");
    assert(mongoRes);
    assert(res[0].score > mongoRes.score * 5, `ACCEPTED score (${res[0].score}) must dominate SUPERSEDED (${mongoRes.score})`);
  });

  test("Historical queries boost superseded records when query explicitly requests historical context", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const normalRes = adapter.search("mongodb clustering");
    const histRes = adapter.search("prior superseded legacy mongodb clustering");

    const normalMongo = normalRes.find((r) => r.item.id === "ITEM-LEGACY-MONGO");
    const histMongo = histRes.find((r) => r.item.id === "ITEM-LEGACY-MONGO");

    assert(normalMongo && histMongo);
    assert(histMongo.score > normalMongo.score * 5, "Historical query must boost superseded record");
  });

  test("Exact phrase in title receives 1.8x multiplier", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const res = adapter.search("SQLite WAL Mode Architecture");
    assert(res.length > 0);
    assert(res[0].score > 10.0, "Phrase match in title must receive boost");
  });

  test("Tied items are deterministically sorted by lifecycle, then timestamp, then ID", () => {
    const tiedItems: any[] = [
      { id: "ITEM-B", title: "Same Title", content: "Same Content", lifecycleState: "ACCEPTED", provenance: { timestamp: "2026-10-10" } },
      { id: "ITEM-A", title: "Same Title", content: "Same Content", lifecycleState: "ACCEPTED", provenance: { timestamp: "2026-10-10" } },
      { id: "ITEM-C", title: "Same Title", content: "Same Content", lifecycleState: "VALIDATED", provenance: { timestamp: "2026-10-12" } },
    ];
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(tiedItems);

    const res = adapter.search("Same Title");
    assert.strictEqual(res[0].item.id, "ITEM-A", "Stable ID tie-break should place ITEM-A before ITEM-B");
    assert.strictEqual(res[1].item.id, "ITEM-B");
    assert.strictEqual(res[2].item.id, "ITEM-C");
  });

  test("includeObsolete: false excludes superseded and deprecated records", () => {
    const adapter = new MiniSearchRetrievalAdapter();
    adapter.indexItems(sampleItems);

    const res = adapter.search("clustering", { includeObsolete: false });
    assert(!res.some((r) => r.item.id === "ITEM-LEGACY-MONGO"), "SUPERSEDED item must be filtered out");
  });

  test("levenshteinDistance computes exact edit distance", () => {
    assert.strictEqual(levenshteinDistance("sqlite", "sqlite"), 0);
    assert.strictEqual(levenshteinDistance("sqlite", "sqllite"), 1);
    assert.strictEqual(levenshteinDistance("cluster", "clustr"), 1);
    assert.strictEqual(levenshteinDistance("database", "network"), 7);
  });

  test("BM25Engine facade creates MiniSearch adapter and executes searches", () => {
    const engine = new BM25Engine();
    const adapter = engine.createMiniSearchAdapter(sampleItems);
    assert.strictEqual(adapter.documentCount, 4);

    const searchRes = engine.searchWithMiniSearch("sqlite wal", sampleItems);
    assert(searchRes.length > 0);
    assert.strictEqual(searchRes[0].item.id, "ITEM-SQLITE-WAL");
  });

  console.log(`\nMiniSearch Validation: ${passed}/${total} PASS (100%)\n`);
  return { passed, total };
}

if (require.main === module) {
  runMiniSearchValidationSuite();
}
