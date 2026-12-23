import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import assert from "assert";
import { StorageEngine, ResearchRecord, validateDomainId, PathSecurityError } from "../src/storage";
import { createMCPServer, resolveMCPOptions } from "../src/mcp";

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

export async function runMultiProjectIsolationTests() {
  console.log("=================================================================");
  console.log("=== GAP-ISO-01: STRICT MULTI-PROJECT ISOLATION TEST SUITE    ===");
  console.log("=================================================================\n");

  const sandboxRoot = createTempDir("evocara-isolation-sandbox");
  const projectADir = path.join(sandboxRoot, "project-alpha");
  const projectBDir = path.join(sandboxRoot, "project-beta");
  fs.mkdirSync(projectADir, { recursive: true });
  fs.mkdirSync(projectBDir, { recursive: true });

  let passed = 0;
  let total = 0;

  async function test(name: string, fn: () => void | Promise<void>) {
    total++;
    try {
      await fn();
      console.log(`  [PASS ${total}] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  [FAIL ${total}] ${name}:`, err.message);
      throw err;
    }
  }

  try {
    const storageA = new StorageEngine({ baseDir: projectADir, backend: "json", projectName: "project-alpha" });
    const storageB = new StorageEngine({ baseDir: projectBDir, backend: "json", projectName: "project-beta" });

    storageA.getOrInitProjectState();
    storageB.getOrInitProjectState();

    const agentA = "agent-alpha";
    const sessionA = "sess-alpha-001";
    storageA.registerSession({ id: sessionA, agentId: agentA, status: "ACTIVE" });

    const agentB = "agent-beta";
    const sessionB = "sess-beta-001";
    storageB.registerSession({ id: sessionB, agentId: agentB, status: "ACTIVE" });

    // 1. Dynamic Project Resolution
    await test("Storage engines dynamically resolve their respective project names", () => {
      assert.strictEqual(storageA.deriveProjectName(), "project-alpha");
      assert.strictEqual(storageB.deriveProjectName(), "project-beta");
      assert.notStrictEqual(storageA.deriveProjectName(), storageB.deriveProjectName());
    });

    // 2. Data Confinement & Zero Cross-Project Visibility
    await test("Knowledge items saved in Project Alpha are completely invisible in Project Beta", () => {
      const resAlpha: ResearchRecord = {
        id: "RES-ALPHA-001",
        topic: "Alpha Architecture Blueprint",
        category: "ARCHITECTURE",
        status: "COMPLETED",
        summary: "Architecture and design choices for Project Alpha",
        items: [
          {
            id: "KNOW-ALPHA-01",
            type: "DECISION",
            classification: "ARCHITECTURE",
            title: "Microservices Architecture in Go",
            content: "Alpha implements distributed gRPC services written in Go.",
            tags: ["alpha", "grpc", "golang"],
            lifecycleState: "ACCEPTED",
            provenance: {
              source: "alpha-spec.md",
              author: "Alpha Architect",
              timestamp: new Date().toISOString(),
              repository: "project-alpha",
            },
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const resBeta: ResearchRecord = {
        id: "RES-BETA-001",
        topic: "Beta Architecture Blueprint",
        category: "ARCHITECTURE",
        status: "COMPLETED",
        summary: "Architecture and design choices for Project Beta",
        items: [
          {
            id: "KNOW-BETA-01",
            type: "DECISION",
            classification: "ARCHITECTURE",
            title: "Event-Driven Architecture in Rust",
            content: "Beta implements event sourcing on Apache Kafka written in Rust.",
            tags: ["beta", "kafka", "rust"],
            lifecycleState: "ACCEPTED",
            provenance: {
              source: "beta-spec.md",
              author: "Beta Architect",
              timestamp: new Date().toISOString(),
              repository: "project-beta",
            },
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storageA.saveResearch(resAlpha, agentA, sessionA);
      storageB.saveResearch(resBeta, agentB, sessionB);

      // Verify Project A sees only Alpha
      const alphaResearches = storageA.listResearches();
      assert.strictEqual(alphaResearches.length >= 1, true);
      assert.strictEqual(alphaResearches.every((r) => r.id.includes("ALPHA")), true, "Project Alpha must only see Alpha researches");

      const alphaMatches = storageA.queryKnowledgeItems({ query: "Architecture" });
      assert.strictEqual(alphaMatches.length, 1);
      assert.strictEqual(alphaMatches[0].item.id, "KNOW-ALPHA-01");

      // Verify Project B sees only Beta
      const betaResearches = storageB.listResearches();
      assert.strictEqual(betaResearches.length >= 1, true);
      assert.strictEqual(betaResearches.every((r) => r.id.includes("BETA")), true, "Project Beta must only see Beta researches");

      const betaMatches = storageB.queryKnowledgeItems({ query: "Architecture" });
      assert.strictEqual(betaMatches.length, 1);
      assert.strictEqual(betaMatches[0].item.id, "KNOW-BETA-01");
    });

    // 3. MiniSearch In-Memory Index Isolation
    await test("MiniSearch in-memory inverted indices are isolated per instance", () => {
      const adapterA = storageA.getMiniSearchAdapter();
      const adapterB = storageB.getMiniSearchAdapter();

      assert.strictEqual(adapterA.documentCount, 1);
      assert.strictEqual(adapterB.documentCount, 1);

      // Searching for 'Rust' on Project Alpha yields 0
      const searchRustOnAlpha = storageA.queryKnowledgeItems({ query: "Rust Kafka" });
      assert.strictEqual(searchRustOnAlpha.length, 0, "Project Alpha index must not contain Project Beta terms");

      // Searching for 'Go' on Project Beta yields 0
      const searchGoOnBeta = storageB.queryKnowledgeItems({ query: "Go gRPC" });
      assert.strictEqual(searchGoOnBeta.length, 0, "Project Beta index must not contain Project Alpha terms");
    });

    // 4. Fail-Closed Cross-Project Query Denial
    await test("Cross-project query attempts fail-closed with explicit security violation", () => {
      assert.throws(
        () => {
          storageA.queryKnowledgeItems({ query: "Architecture", projectId: "project-beta" });
        },
        /Project isolation violation: requested projectId 'project-beta' does not match active project 'project-alpha'/
      );

      assert.throws(
        () => {
          storageA.queryKnowledgeItems({ query: "Architecture", scope: "project-beta" });
        },
        /Project isolation violation: requested scope 'project-beta' does not match active project 'project-alpha'/
      );
    });

    // 5. Path Traversal Injection Prevention in projectId
    await test("Path traversal in projectId is strictly rejected by validateDomainId", () => {
      const traversalAttempts = [
        "../project-beta",
        "../../etc/passwd",
        "..\\..\\Windows\\System32",
        "project/subproject",
        "project;rm -rf",
        "project\0nullbyte",
        "",
      ];

      for (const attempt of traversalAttempts) {
        assert.throws(
          () => {
            validateDomainId(attempt, "project");
          },
          (err: any) => err instanceof PathSecurityError || err.name === "PathSecurityError" || /PathSecurityError/.test(err.message) || /Invalid project domain identifier/.test(err.message),
          `Should reject traversal attempt: '${attempt}'`
        );

        assert.throws(
          () => {
            storageA.queryKnowledgeItems({ query: "Architecture", projectId: attempt });
          },
          `StorageEngine query should reject traversal attempt: '${attempt}'`
        );
      }
    });

    // 6. Arbitrary Project Identifiers (Elimination of knownDomains static list)
    await test("Any valid RFC-compliant project identifier is permitted without hardcoded lists", () => {
      const customProjectDir = path.join(sandboxRoot, "arbitrary-service-99");
      fs.mkdirSync(customProjectDir, { recursive: true });

      const customStorage = new StorageEngine({
        baseDir: customProjectDir,
        backend: "json",
        projectName: "arbitrary-service-99",
      });

      assert.strictEqual(customStorage.deriveProjectName(), "arbitrary-service-99");

      // Query with matching project ID must succeed without hardcoded whitelist check
      const validQuery = customStorage.queryKnowledgeItems({ projectId: "arbitrary-service-99" });
      assert.strictEqual(Array.isArray(validQuery), true);
    });

    // 7. MCP Server Level Project Isolation Enforcement
    await test("MCP server layer rejects cross-project queries and path traversal fail-closed", async () => {
      const mcpServerA = createMCPServer(projectADir, { profile: "curated", prefix: "openmemory", storage: storageA });

      const handlers = (mcpServerA as any)._requestHandlers;
      assert.ok(handlers);

      let callHandler: any;
      for (const [key, handler] of handlers.entries()) {
        if (typeof key === "string" && key.includes("tools/call")) {
          callHandler = handler;
          break;
        }
      }
      assert.ok(callHandler, "MCP CallTool handler must exist");

      // Valid query to bound project succeeds
      const validCall = await callHandler({
        method: "tools/call",
        params: {
          name: "openmemory_query_knowledge",
          arguments: {
            query: "Microservices",
            projectId: "project-alpha",
          },
        },
      });
      assert.strictEqual(Boolean(validCall.isError), false);

      // Cross-project query rejected
      const crossCall = await callHandler({
        method: "tools/call",
        params: {
          name: "openmemory_query_knowledge",
          arguments: {
            query: "Microservices",
            projectId: "project-beta",
          },
        },
      });
      assert.strictEqual(crossCall.isError, true);
      assert.strictEqual(crossCall.content[0].text.includes("cross-project query rejected"), true);

      // Path traversal query rejected
      const traversalCall = await callHandler({
        method: "tools/call",
        params: {
          name: "openmemory_query_knowledge",
          arguments: {
            query: "Microservices",
            projectId: "../project-beta",
          },
        },
      });
      assert.strictEqual(traversalCall.isError, true);
      assert.strictEqual(traversalCall.content[0].text.includes("invalid projectId"), true);
    });

    // 8. Interleaved Concurrent Execution Across Projects
    await test("Concurrent queries across separate projects execute deterministically without cross-talk", async () => {
      const promises: Promise<any>[] = [];

      for (let i = 0; i < 20; i++) {
        promises.push(
          Promise.resolve().then(() => {
            const resA = storageA.queryKnowledgeItems({ query: "Architecture" });
            assert.strictEqual(resA.length, 1);
            assert.strictEqual(resA[0].item.id, "KNOW-ALPHA-01");

            const resB = storageB.queryKnowledgeItems({ query: "Architecture" });
            assert.strictEqual(resB.length, 1);
            assert.strictEqual(resB[0].item.id, "KNOW-BETA-01");
          })
        );
      }

      await Promise.all(promises);
    });

    console.log(`\n=== ALL ${passed}/${total} MULTI-PROJECT ISOLATION TESTS PASSED (100%) ===\n`);
  } finally {
    cleanupTempDir(sandboxRoot);
  }
}

if (require.main === module) {
  runMultiProjectIsolationTests();
}
