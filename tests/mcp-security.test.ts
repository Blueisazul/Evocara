import assert from "assert";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import {
  createMCPServer,
  createCuratedMCPServer,
  createEvocaraMCPServer,
  resolveMCPOptions,
  CURATED_MCP_TOOLS,
} from "../src/mcp";
import { StorageEngine } from "../src/storage";

async function runMCPSecuritySuite() {
  const sandboxDir = path.join(os.tmpdir(), `evocara-mcp-sec-test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  fs.mkdirSync(sandboxDir, { recursive: true });

  const storage = new StorageEngine(sandboxDir);

  console.log("=================================================");
  console.log("=== SEC-002: MCP AUTHORIZATION GATE TESTS (GAP-SEC-01) ===");
  console.log("=================================================\n");
  console.log(`Isolated Sandbox: ${sandboxDir}\n`);

  let passCount = 0;
  function pass(desc: string) {
    passCount++;
    console.log(`  [PASS ${passCount}] ${desc}`);
  }

  // Helper to simulate MCP JSON-RPC callTool
  function createCaller(server: any) {
    return async (name: string, args: Record<string, any> = {}) => {
      const handler = (server as any)._requestHandlers.get("tools/call");
      if (!handler) throw new Error("No tools/call handler found on MCP server");
      return await handler({ method: "tools/call", params: { name, arguments: args } });
    };
  }

  // Helper to simulate ListTools
  function getListedTools(server: any): Promise<any[]> {
    const handler = (server as any)._requestHandlers.get("tools/list");
    if (!handler) throw new Error("No tools/list handler found on MCP server");
    return handler({ method: "tools/list" }).then((res: any) => res.tools);
  }

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Default Curated Profile (openmemory prefix) allows curated tools
    // -------------------------------------------------------------------------
    const curatedServer = createMCPServer(storage, { profile: "curated", prefix: "openmemory" });
    const callCurated = createCaller(curatedServer);
    const listedCurated = await getListedTools(curatedServer);

    assert.strictEqual(listedCurated.length, 8, "Curated profile must announce exactly 8 tools");
    const statusRes = await callCurated("openmemory_status", {});
    assert.strictEqual(statusRes.isError, undefined, "openmemory_status must execute without error in curated profile");
    assert.ok(statusRes.content[0].text.includes("OpenMemory"), "openmemory_status should return valid content");
    pass("Curated tool announced (openmemory_status) executes successfully in curated profile");

    // -------------------------------------------------------------------------
    // TEST 2: Unannounced / Full Tool BLOCKED in Curated Profile (GAP-SEC-01)
    // -------------------------------------------------------------------------
    const bypassHealthRes = await callCurated("openmemory_health_summary", { rootDir: sandboxDir });
    assert.strictEqual(bypassHealthRes.isError, true, "openmemory_health_summary must be rejected in curated profile");
    assert.ok(
      bypassHealthRes.content[0].text.includes("[MCP Authorization Error]"),
      `Expected authorization error message, got: ${bypassHealthRes.content[0].text}`
    );
    assert.ok(
      bypassHealthRes.content[0].text.includes("not authorized under the active MCP profile 'curated'"),
      "Error text must explain profile restriction"
    );
    pass("Full-catalog tool (openmemory_health_summary) is strictly BLOCKED at runtime in curated profile");

    // -------------------------------------------------------------------------
    // TEST 3: Prefix manipulation BLOCKED when prefix does not match
    // -------------------------------------------------------------------------
    const prefixTamperRes = await callCurated("evocara_status", {});
    assert.strictEqual(prefixTamperRes.isError, true, "evocara_status must be rejected when prefix is 'openmemory'");
    assert.ok(
      prefixTamperRes.content[0].text.includes("[MCP Authorization Error]"),
      "Expected authorization error for mismatched prefix"
    );
    pass("Prefix tampering (evocara_status on openmemory prefix) is strictly blocked");

    // -------------------------------------------------------------------------
    // TEST 4: Evocara Prefix Server allows evocara_* and blocks openmemory_*
    // -------------------------------------------------------------------------
    const evocaraServer = createMCPServer(storage, { profile: "curated", prefix: "evocara" });
    const callEvocara = createCaller(evocaraServer);
    const listedEvocara = await getListedTools(evocaraServer);

    assert.strictEqual(listedEvocara.length, 8, "Evocara curated profile must announce 8 tools");
    assert.ok(listedEvocara.every((t: any) => t.name.startsWith("evocara_")), "All announced tools must start with evocara_");

    const evoStatusRes = await callEvocara("evocara_status", {});
    assert.strictEqual(evoStatusRes.isError, undefined, "evocara_status must execute in evocara prefix server");

    const openMemBlocked = await callEvocara("openmemory_status", {});
    assert.strictEqual(openMemBlocked.isError, true, "openmemory_status must be blocked in evocara prefix server");
    pass("Evocara prefix server executes evocara_status and rejects openmemory_status");

    // -------------------------------------------------------------------------
    // TEST 5: Dual Prefix Server allows both aliases
    // -------------------------------------------------------------------------
    const dualServer = createMCPServer(storage, { profile: "curated", prefix: "dual" });
    const callDual = createCaller(dualServer);
    const listedDual = await getListedTools(dualServer);

    assert.strictEqual(listedDual.length, 16, "Dual prefix curated profile must announce 16 tools (8 openmemory + 8 evocara)");
    const dualOpenRes = await callDual("openmemory_status", {});
    assert.strictEqual(dualOpenRes.isError, undefined, "openmemory_status must execute in dual prefix server");
    const dualEvoRes = await callDual("evocara_status", {});
    assert.strictEqual(dualEvoRes.isError, undefined, "evocara_status must execute in dual prefix server");

    const dualHealthBlocked = await callDual("openmemory_health_summary", {});
    assert.strictEqual(dualHealthBlocked.isError, true, "Non-curated tool must still be blocked in dual curated server");
    pass("Dual prefix server allows both openmemory and evocara aliases while still blocking unannounced tools");

    // -------------------------------------------------------------------------
    // TEST 6: Explicit Full Profile allows full tools
    // -------------------------------------------------------------------------
    const fullServer = createMCPServer(storage, { profile: "full", prefix: "openmemory" });
    const callFull = createCaller(fullServer);
    const listedFull = await getListedTools(fullServer);

    assert.ok(listedFull.length > 20, "Full profile announces all full catalog tools");
    const fullHealthRes = await callFull("openmemory_health_summary", { rootDir: sandboxDir });
    assert.strictEqual(fullHealthRes.isError, undefined, "openmemory_health_summary must execute when profile is explicitly 'full'");
    pass("Full profile explicitly enabled allows execution of full catalog tools");

    // -------------------------------------------------------------------------
    // TEST 7: Independent Server Instances do NOT leak residual authorizations
    // -------------------------------------------------------------------------
    const serverA = createMCPServer(storage, { profile: "full", prefix: "openmemory" });
    const serverB = createMCPServer(storage, { profile: "curated", prefix: "openmemory" });
    const callA = createCaller(serverA);
    const callB = createCaller(serverB);

    const resA = await callA("openmemory_health_summary", { rootDir: sandboxDir });
    const resB = await callB("openmemory_health_summary", { rootDir: sandboxDir });

    assert.strictEqual(resA.isError, undefined, "Server A (full) executes health_summary");
    assert.strictEqual(resB.isError, true, "Server B (curated) rejects health_summary without residual state from Server A");
    pass("Independent server instances have isolated authorization boundaries with zero state leakage");

    // -------------------------------------------------------------------------
    // TEST 8: Completely Unknown Tool produces clean unknown tool error
    // -------------------------------------------------------------------------
    const unknownRes = await callCurated("malicious_non_existent_tool_xyz", {});
    assert.strictEqual(unknownRes.isError, true, "Unknown tool must return isError: true");
    assert.ok(
      unknownRes.content[0].text.includes("[MCP Error] Unknown tool: 'malicious_non_existent_tool_xyz'"),
      `Expected unknown tool error, got: ${unknownRes.content[0].text}`
    );
    pass("Completely unknown tool names produce clean error without leaking internals");

    // -------------------------------------------------------------------------
    // TEST 9: Authorization errors produce zero side effects on storage
    // -------------------------------------------------------------------------
    const researchesBefore = storage.listResearches();
    const adrsBefore = storage.listADRs();
    await callCurated("openmemory_prepare_sandbox_migration", { planId: "fake-plan" });
    const researchesAfter = storage.listResearches();
    const adrsAfter = storage.listADRs();

    assert.strictEqual(researchesBefore.length, researchesAfter.length, "Researches count must not change on rejected tool");
    assert.strictEqual(adrsBefore.length, adrsAfter.length, "ADRs count must not change on rejected tool");
    pass("Rejected tool calls produce zero side-effects on disk and state");

    console.log(`\n=== ALL ${passCount}/${passCount} MCP SECURITY TESTS PASSED (100%) ===\n`);
  } finally {
    try {
      fs.rmSync(sandboxDir, { recursive: true, force: true });
    } catch (_) {}
  }
}

runMCPSecuritySuite().catch((err) => {
  console.error("Test Suite Failed:", err);
  process.exit(1);
});
