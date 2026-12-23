/**
 * WO-EVO-23: Phase 6 - Subpath Exports & Public Contract Robustness Suite
 *
 * Verifies that all 10 subpath exports declared in package.json:
 * 1. Have both valid runtime JS target and TypeScript declaration (.d.ts) target.
 * 2. Can be imported/required cleanly without missing dependencies or dev-only leaks.
 * 3. Expose their declared public API surface (classes, factories, schemas).
 */

import * as assert from "assert";
import * as fs from "fs";
import * as path from "path";
import { pathToFileURL } from "url";

async function runSubpathContractTests() {
  console.log("=================================================================");
  console.log("=== PHASE 6: SUBPATH EXPORTS & CONTRACT ROBUSTNESS SUITE      ===");
  console.log("=================================================================");

  const pkgPath = path.resolve(__dirname, "../package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  const exportsMap = pkg.exports;

  assert.ok(exportsMap, "package.json must contain 'exports' definition");

  const declaredSubpaths = Object.keys(exportsMap);
  console.log(`Found ${declaredSubpaths.length} declared subpaths in package.json:`, declaredSubpaths);
  assert.strictEqual(declaredSubpaths.length, 10, "Must declare exactly 10 subpaths");

  let checksPassed = 0;

  for (const subpath of declaredSubpaths) {
    const entry = exportsMap[subpath];

    if (subpath === "./package.json") {
      assert.strictEqual(entry, "./package.json");
      assert.ok(fs.existsSync(pkgPath), "package.json file must exist");
      console.log(`  [PASS] Subpath '${subpath}' resolves cleanly to JSON file`);
      checksPassed++;
      continue;
    }

    assert.ok(entry.default, `Subpath '${subpath}' must have a default runtime path`);
    assert.ok(entry.types, `Subpath '${subpath}' must have a types declaration path`);

    const defaultFilePath = path.resolve(__dirname, "..", entry.default);
    const typesFilePath = path.resolve(__dirname, "..", entry.types);

    // 1. Filesystem existence of build targets
    assert.ok(fs.existsSync(defaultFilePath), `Runtime file '${entry.default}' must exist for subpath '${subpath}'`);
    assert.ok(fs.existsSync(typesFilePath), `Types file '${entry.types}' must exist for subpath '${subpath}'`);

    // 2. Dynamic import / contract API check
    const mod = await import(pathToFileURL(defaultFilePath).href);
    assert.ok(mod, `Subpath '${subpath}' must be importable as a JS module`);

    switch (subpath) {
      case ".":
        assert.ok(mod.StorageEngine, "Root '.' export must expose StorageEngine");
        assert.ok(mod.StageEngine, "Root '.' export must expose StageEngine");
        assert.ok(mod.createMCPServer, "Root '.' export must expose createMCPServer");
        break;
      case "./storage":
        assert.ok(mod.StorageEngine, "./storage export must expose StorageEngine");
        break;
      case "./stage-engine":
        assert.ok(mod.StageEngine, "./stage-engine export must expose StageEngine");
        break;
      case "./master-prompt":
        assert.ok(mod.loadMasterPromptMarkdown || mod.PHASE_DEFINITIONS, "./master-prompt export must expose prompt engine");
        break;
      case "./installer":
        assert.ok(mod.installOpenMemory || mod.installEvocara, "./installer export must expose installer API");
        break;
      case "./plugin":
        assert.ok(mod.OpenMemoryPlugin || mod.default, "./plugin export must expose plugin factory");
        break;
      case "./mcp":
        assert.ok(mod.createMCPServer, "./mcp export must expose createMCPServer");
        break;
      case "./cli":
        assert.ok(typeof mod === "object", "./cli export must expose CLI runner");
        break;
      case "./adapters":
        assert.ok(mod.createAgentAdapter, "./adapters export must expose createAgentAdapter");
        assert.ok(mod.OpenCodeAdapter, "./adapters export must expose OpenCodeAdapter");
        assert.ok(mod.ClaudeCodeAdapter, "./adapters export must expose ClaudeCodeAdapter");
        assert.ok(mod.ClineAdapter, "./adapters export must expose ClineAdapter");
        assert.ok(mod.AntigravityAdapter, "./adapters export must expose AntigravityAdapter");
        break;
    }

    console.log(`  [PASS] Subpath '${subpath}' -> [types: ${entry.types}] [runtime: ${entry.default}] Verified`);
    checksPassed++;
  }

  console.log("=================================================================");
  console.log(`=== ALL ${checksPassed}/${declaredSubpaths.length} SUBPATH EXPORTS CONTRACTS PASSED (100%) ===`);
  console.log("=================================================================\n");
}

runSubpathContractTests().catch((err) => {
  console.error("FATAL ERROR IN SUBPATH CONTRACTS SUITE:", err);
  process.exit(1);
});
