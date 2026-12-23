import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import assert from "assert";

import { StorageEngine } from "../src/storage";
import { StageEngine } from "../src/stage-engine";

export async function runStateUnificationTests() {
  console.log("=================================================");
  console.log("=== SSOT-001: STATE UNIFICATION & ENGINE TESTS ===");
  console.log("=================================================\n");

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "evocara-ssot-test-"));
  console.log(`Isolated Test Sandbox: ${tempRoot}\n`);

  let totalTests = 0;
  let passedTests = 0;

  function test(name: string, fn: () => void) {
    totalTests++;
    try {
      fn();
      passedTests++;
      console.log(`  [PASS ${totalTests}] ${name}`);
    } catch (err: any) {
      console.error(`  [FAIL ${totalTests}] ${name}:`, err.message);
      throw err;
    }
  }

  try {
    const storage = new StorageEngine(tempRoot);
    storage.ensureStorageStructure();

    const openmemoryDir = path.join(tempRoot, ".openmemory");
    const projectStatePath = path.join(openmemoryDir, "project-state.json");
    const stageStatePath = path.join(openmemoryDir, "stage-state.json");

    // 1. Single Instance Reuse
    test("StageEngine accepts and reuses existing StorageEngine instance (Zero duplication)", () => {
      const stageEngine = new StageEngine(storage);
      // Access storage via reflection to verify instance equality
      assert.strictEqual((stageEngine as any).storage, storage, "StageEngine must reuse passed StorageEngine instance");
    });

    // 2. Canonical Initialization
    test("Initializing stage state writes to project-state.json and NEVER creates stage-state.json", () => {
      const stageEngine = new StageEngine(storage);
      const state = stageEngine.getStageState();

      assert.ok(state, "State should be initialized");
      assert.strictEqual(state.currentStage, "DESCUBRIR");
      assert.ok(fs.existsSync(projectStatePath), "project-state.json MUST exist");
      assert.ok(!fs.existsSync(stageStatePath), "stage-state.json MUST NOT exist");

      // Inspect project-state.json content
      const savedProjectState = JSON.parse(fs.readFileSync(projectStatePath, "utf-8"));
      assert.strictEqual(savedProjectState.currentStage, "DESCUBRIR");
      assert.ok(savedProjectState.roadmap, "Roadmap must be embedded in project-state.json");
    });

    // 3. Stage Progression Persistence in project-state.json
    test("Stage transitions persist into project-state.json without creating stage-state.json", () => {
      const stageEngine = new StageEngine(storage);
      stageEngine.approveStage("Approved to advance to next stage");

      assert.ok(!fs.existsSync(stageStatePath), "stage-state.json MUST NOT be created during stage advance");
      const updatedState = JSON.parse(fs.readFileSync(projectStatePath, "utf-8"));
      assert.strictEqual(updatedState.currentStage, "DEFINIR");
    });

    // 4. Automated Legacy Migration & Physical Purge of stage-state.json
    test("Legacy stage-state.json is automatically migrated into project-state.json and physically purged", () => {
      // Create artificial legacy stage-state.json with distinctive fields
      const legacyData = {
        projectName: "MigratedProject",
        currentStage: "DISEÑAR",
        phaseStatus: "IN_PROGRESS",
        activeGoal: "Legacy goal from stage-state",
        activeTasks: [
          { id: "TASK-LEGACY-1", description: "Legacy task", status: "PENDING" },
        ],
        lastUpdated: new Date().toISOString(),
      };
      fs.writeFileSync(stageStatePath, JSON.stringify(legacyData, null, 2), "utf-8");
      assert.ok(fs.existsSync(stageStatePath), "Legacy file exists prior to read");

      // Trigger read via StageEngine
      const stageEngine = new StageEngine(storage);
      const migratedState = stageEngine.getStageState();

      // Check migration
      assert.strictEqual(migratedState.currentStage, "DISEÑAR");
      assert.strictEqual(migratedState.activeGoal, "Legacy goal from stage-state");
      assert.strictEqual(migratedState.activeTasks.length, 1);
      assert.strictEqual(migratedState.activeTasks[0].id, "TASK-LEGACY-1");

      // Verify physical purge
      assert.ok(!fs.existsSync(stageStatePath), "stage-state.json MUST be unlinked after migration");

      // Verify canonical persistence
      const canonical = JSON.parse(fs.readFileSync(projectStatePath, "utf-8"));
      assert.strictEqual(canonical.currentStage, "DISEÑAR");
      assert.strictEqual(canonical.activeGoal, "Legacy goal from stage-state");
    });

    // 5. Idempotent Migration
    test("Migration is idempotent: subsequent reads operate purely from project-state.json", () => {
      assert.ok(!fs.existsSync(stageStatePath), "stage-state.json remains absent");
      const stageEngine = new StageEngine(storage);
      const state = stageEngine.getStageState();
      assert.strictEqual(state.currentStage, "DISEÑAR");
      assert.ok(!fs.existsSync(stageStatePath), "stage-state.json still absent after read");
    });

    // 6. Backups Do Not Include stage-state.json
    test("createBackup produces snapshots with project-state.json and without stage-state.json", () => {
      const backup = storage.createBackup("SSOT Test Snapshot");
      const manifestPath = path.join(backup.backupPath, "manifest.json");
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

      const hasProjectState = manifest.files.some((f: any) => f.name === "project-state.json");
      const hasStageState = manifest.files.some((f: any) => f.name === "stage-state.json");

      assert.ok(hasProjectState, "Backup manifest must contain project-state.json");
      assert.ok(!hasStageState, "Backup manifest must NOT contain stage-state.json");
      assert.ok(!fs.existsSync(path.join(backup.backupPath, "stage-state.json")));
    });

    // 7. Restoring Legacy Backup Migrates and Purges stage-state.json
    test("Restoring a legacy backup containing stage-state.json migrates and purges it", () => {
      // Synthesize an older backup directory that has stage-state.json
      const legacyBackupId = "backup-legacy-with-stage-state";
      const legacyBackupDir = path.join(openmemoryDir, "backups", legacyBackupId);
      fs.mkdirSync(legacyBackupDir, { recursive: true });

      const legacyStageContent = JSON.stringify({
        currentStage: "VALIDAR",
        phaseStatus: "IN_PROGRESS",
        activeGoal: "Restored from legacy backup",
        activeTasks: [{ id: "RESTORED-1", description: "Restored", status: "COMPLETED" }],
        lastUpdated: new Date().toISOString(),
      });
      const legacyProjectContent = JSON.stringify({
        version: "0.1.0",
        currentStatus: "INITIAL",
      });
      const legacyManifestContent = JSON.stringify({
        name: "LegacyProject",
        version: "0.1.0",
      });

      fs.writeFileSync(path.join(legacyBackupDir, "stage-state.json"), legacyStageContent);
      fs.writeFileSync(path.join(legacyBackupDir, "project-state.json"), legacyProjectContent);
      fs.writeFileSync(path.join(legacyBackupDir, "openmemory.json"), legacyManifestContent);
      fs.writeFileSync(path.join(legacyBackupDir, "backup-metadata.json"), JSON.stringify({
        id: legacyBackupId,
        timestamp: new Date().toISOString(),
        label: "Legacy with stage-state",
      }));
      const sha256 = (str: string) => require("crypto").createHash("sha256").update(str).digest("hex");
      fs.writeFileSync(path.join(legacyBackupDir, "manifest.json"), JSON.stringify({
        backupId: legacyBackupId,
        files: [
          { name: "stage-state.json", sha256: sha256(legacyStageContent), size: legacyStageContent.length },
          { name: "project-state.json", sha256: sha256(legacyProjectContent), size: legacyProjectContent.length },
          { name: "openmemory.json", sha256: sha256(legacyManifestContent), size: legacyManifestContent.length },
        ],
      }));

      // Execute restore
      const restoreSuccess = storage.restoreBackup(legacyBackupId);
      assert.ok(restoreSuccess, "Restore of legacy backup must succeed");

      // Verify that stage-state.json was migrated and unlinked
      assert.ok(!fs.existsSync(stageStatePath), "stage-state.json MUST NOT remain on live disk after restore");

      // Verify project-state.json was updated with restored stage data
      const liveProjectState = JSON.parse(fs.readFileSync(projectStatePath, "utf-8"));
      assert.strictEqual(liveProjectState.currentStage, "VALIDAR");
      assert.strictEqual(liveProjectState.activeGoal, "Restored from legacy backup");
    });

    console.log(`\n=== ALL ${passedTests}/${totalTests} STATE UNIFICATION TESTS PASSED (100%) ===\n`);
    return { passed: passedTests, total: totalTests };
  } finally {
    try {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    } catch (_) {}
  }
}

if (require.main === module) {
  runStateUnificationTests().catch((err) => {
    console.error("FATAL: State unification test suite failed:", err);
    process.exit(1);
  });
}
