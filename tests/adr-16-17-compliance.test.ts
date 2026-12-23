/**
 * ADR-EVO-16 & ADR-EVO-17 Contractual Compliance Test Suite (AE-005)
 *
 * Verifies every normative clause of the two human-ratified ADRs:
 * - ADR-EVO-16: Curated 8-tool MCP profile, CallTool fail-closed authorization gate,
 *   openmemory/evocara/dual prefix normalization, and transparent session auto-enrollment
 *   on curated mutating tools.
 * - ADR-EVO-17: Frozen StorageEngine v1.x public contract stability, 10 subpath exports,
 *   and StageEngine SSOT delegation without breaking changes.
 */

import * as assert from "assert";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  StorageEngine,
  StageEngine,
  createMCPServer,
  CURATED_MCP_TOOL_NAMES,
  EVOCARA_CURATED_MCP_TOOL_NAMES,
} from "../src/index";

function makeTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

async function runTests() {
  let passed = 0;
  const total = 8;

  console.log("=================================================================");
  console.log("=== ADR-EVO-16 & ADR-EVO-17 COMPLIANCE SUITE (AE-005)         ===");
  console.log("=================================================================");

  const workDir = makeTempDir("evocara-adr-compliance-");
  try {
    // 1. ADR-EVO-16: Exact 8 curated tools set
    const expectedCurated = [
      "openmemory_status",
      "openmemory_query_knowledge",
      "openmemory_record_knowledge",
      "openmemory_get_adr",
      "openmemory_save_adr",
      "openmemory_get_handoff",
      "openmemory_update_handoff",
      "openmemory_analyze_knowledge_tms",
    ];
    assert.strictEqual(CURATED_MCP_TOOL_NAMES.length, 8, "CURATED_MCP_TOOL_NAMES must contain exactly 8 tools");
    assert.deepStrictEqual([...CURATED_MCP_TOOL_NAMES], expectedCurated, "Curated tool catalog must match ADR-EVO-16");
    assert.strictEqual(EVOCARA_CURATED_MCP_TOOL_NAMES.length, 8, "EVOCARA_CURATED_MCP_TOOL_NAMES must contain 8 tools");
    console.log("  [PASS 1/8] ADR-EVO-16: Exact 8-tool curated catalog verified");
    passed++;

    // 2. ADR-EVO-16: Prefix modes (openmemory, evocara, dual)
    const srvOpen = createMCPServer(workDir, { profile: "curated", prefix: "openmemory" }) as any;
    const srvEvo = createMCPServer(workDir, { profile: "curated", prefix: "evocara" }) as any;
    const srvDual = createMCPServer(workDir, { profile: "curated", prefix: "dual" }) as any;
    assert.strictEqual(srvOpen.getEffectiveTools().length, 8);
    assert.strictEqual(srvEvo.getEffectiveTools().length, 8);
    assert.ok(srvEvo.getEffectiveTools().every((t: any) => t.name.startsWith("evocara_")));
    assert.strictEqual(srvDual.getEffectiveTools().length, 16);
    console.log("  [PASS 2/8] ADR-EVO-16: Prefix modes (openmemory=8, evocara=8, dual=16) verified");
    passed++;

    // 3. ADR-EVO-16: CallTool fail-closed gate rejects non-curated & decommissioned tools
    const callHandler = srvOpen._requestHandlers.get("tools/call");
    const blockedRes = await callHandler(
      { method: "tools/call", params: { name: "openmemory_propose_consensus", arguments: {} } },
      {}
    );
    assert.strictEqual(blockedRes.isError, true, "Non-curated tool must be rejected fail-closed");
    assert.ok(blockedRes.content[0].text.includes("not authorized"), "Rejection must explain authorization gate");
    console.log("  [PASS 3/8] ADR-EVO-16: CallTool fail-closed authorization gate rejects non-curated tools");
    passed++;

    // 4. ADR-EVO-16: Prefix spoofing rejected under single-prefix mode
    const spoofRes = await callHandler(
      { method: "tools/call", params: { name: "evocara_status", arguments: {} } },
      {}
    );
    assert.strictEqual(spoofRes.isError, true, "evocara_status must be rejected when server prefix is 'openmemory'");
    console.log("  [PASS 4/8] ADR-EVO-16: Unauthorized prefix invocation rejected fail-closed");
    passed++;

    // 5. ADR-EVO-16: Transparent auto-enrollment on curated mutating tools (update_handoff & save_adr)
    const evoCall = srvEvo._requestHandlers.get("tools/call");
    const handoffRes = await evoCall(
      {
        method: "tools/call",
        params: {
          name: "evocara_update_handoff",
          arguments: {
            activeGoal: "Verify ADR-EVO-16 auto-enrollment",
            currentPhase: "AE-005",
            progressSummary: ["Auto-enrollment verified without pre-registered session"],
          },
        },
      },
      {}
    );
    assert.ok(!handoffRes.isError, `evocara_update_handoff must auto-enroll cleanly: ${JSON.stringify(handoffRes)}`);
    const adrRes = await evoCall(
      {
        method: "tools/call",
        params: {
          name: "evocara_save_adr",
          arguments: {
            id: "ADR-901",
            title: "AE-005 Compliance Check",
            context: "Automated verification",
            decision: "Keep curated profile",
            consequences: "Safe default",
          },
        },
      },
      {}
    );
    assert.ok(!adrRes.isError, `evocara_save_adr must auto-enroll cleanly: ${JSON.stringify(adrRes)}`);
    console.log("  [PASS 5/8] ADR-EVO-16: Transparent session auto-enrollment works on curated mutating tools");
    passed++;

    // 6. ADR-EVO-17: Frozen StorageEngine v1.x public contract methods present
    const storage = new StorageEngine(workDir);
    const requiredStorageMethods = [
      "ensureStorageStructure",
      "getOrInitManifest",
      "getOrInitProjectState",
      "saveProjectState",
      "queryKnowledgeItems",
      "saveResearch",
      "saveADR",
      "getADR",
      "createBackup",
      "restoreBackup",
      "listBackups",
      "buildScopedContextPack",
      "explainDecisionLineage",
      "formatProjectContextSummary",
    ];
    for (const m of requiredStorageMethods) {
      assert.strictEqual(typeof (storage as any)[m], "function", `StorageEngine.${m} must remain a public method in v1.x`);
    }
    console.log(`  [PASS 6/8] ADR-EVO-17: All ${requiredStorageMethods.length} core StorageEngine v1.x public contracts verified`);
    passed++;

    // 7. ADR-EVO-17: StageEngine delegates to StorageEngine SSOT without creating stage-state.json
    const stageEngine = new StageEngine(storage);
    const stageState = stageEngine.getStageState();
    assert.ok(stageState && typeof stageState.activeGoal === "string");
    assert.strictEqual(
      fs.existsSync(path.join(workDir, ".openmemory", "stage-state.json")),
      false,
      "StageEngine must not create legacy stage-state.json"
    );
    console.log("  [PASS 7/8] ADR-EVO-17: StageEngine delegates cleanly to StorageEngine SSOT");
    passed++;

    // 8. ADR-EVO-17: Frozen 10 subpath exports declared in package.json
    const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "..", "package.json"), "utf-8"));
    const exportKeys = Object.keys(pkg.exports || {});
    assert.strictEqual(exportKeys.length, 10, `Expected 10 frozen subpath exports in v1.x, got ${exportKeys.length}`);
    console.log("  [PASS 8/8] ADR-EVO-17: All 10 frozen subpath exports verified in package.json");
    passed++;
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }

  console.log(`\n=== ALL ${passed}/${total} ADR-EVO-16 & ADR-EVO-17 COMPLIANCE TESTS PASSED (100%) ===`);
}

runTests().catch((err) => {
  console.error("[FAIL] ADR-EVO-16 & ADR-EVO-17 Compliance Suite failed:", err);
  process.exit(1);
});
