import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { spawn } from "child_process";
import { StorageEngine } from "../src/storage";

if (process.argv.includes("--worker")) {
  runWorkerProcess();
} else if (process.argv.includes("--lock-holder")) {
  runLockHolderProcess();
} else if (require.main === module) {
  runConcurrencyLockTests().catch((err) => {
    console.error("FATAL: Concurrency test suite failed:", err);
    process.exit(1);
  });
}

function runWorkerProcess() {
  const rootDirArgIndex = process.argv.indexOf("--root");
  const workerIdIndex = process.argv.indexOf("--id");
  const iterationsIndex = process.argv.indexOf("--iterations");

  if (rootDirArgIndex === -1 || workerIdIndex === -1) {
    console.error("Worker missing required arguments");
    process.exit(1);
  }

  const rootDir = process.argv[rootDirArgIndex + 1];
  const workerId = process.argv[workerIdIndex + 1];
  const iterations = iterationsIndex !== -1 ? parseInt(process.argv[iterationsIndex + 1], 10) : 10;

  const storage = new StorageEngine(rootDir);

  const sessionId = `sess-worker-${workerId}-${process.pid}`;
  storage.registerSession({
    id: sessionId,
    agentId: `agent-${workerId}`,
    status: "ACTIVE",
  });

  const statePath = path.join(rootDir, ".openmemory", "project-state.json");

  for (let i = 0; i < iterations; i++) {
    storage.withStateLock(() => {
      const state = storage.getOrInitProjectState();
      if (!(state as any).customMetrics) {
        (state as any).customMetrics = { counter: 0, history: [] };
      }
      (state as any).customMetrics.counter = ((state as any).customMetrics.counter || 0) + 1;
      (state as any).customMetrics.history.push({
        workerId,
        pid: process.pid,
        iteration: i,
        ts: Date.now(),
      });

      storage.atomicWriteFileSync(statePath, JSON.stringify(state, null, 2));
    }, `worker-${workerId}`, { maxWaitMs: 25000 });
  }

  console.log(`WORKER_OK:${workerId}`);
  process.exit(0);
}

function runLockHolderProcess() {
  const rootDirArgIndex = process.argv.indexOf("--root");
  const holdMsArgIndex = process.argv.indexOf("--hold-ms");
  const rootDir = process.argv[rootDirArgIndex + 1];
  const holdMs = parseInt(process.argv[holdMsArgIndex + 1], 10);

  const storage = new StorageEngine(rootDir);

  console.log("LOCK_HOLDER_READY");
  storage.withStateLock(() => {
    console.log("LOCK_HOLDER_ACQUIRED");
    const end = Date.now() + holdMs;
    while (Date.now() < end) {
      // Intentionally holding lock
    }
  }, "lock-holder-process", { maxWaitMs: 5000 });

  console.log("LOCK_HOLDER_RELEASED");
  process.exit(0);
}

export async function runConcurrencyLockTests() {
  console.log("=================================================");
  console.log("=== PERSIST-001: MULTI-PROCESS CONCURRENCY SUITE ===");
  console.log("=================================================\n");

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "openmemory-persist001-"));
  console.log(`Isolated Test Sandbox: ${tempRoot}\n`);

  const storage = new StorageEngine(tempRoot);
  storage.ensureStorageStructure();

  const statePath = path.join(tempRoot, ".openmemory", "project-state.json");

  storage.withStateLock(() => {
    const state = storage.getOrInitProjectState();
    (state as any).customMetrics = { counter: 0, history: [] };
    storage.atomicWriteFileSync(statePath, JSON.stringify(state, null, 2));
  }, "master-init");

  console.log("--- TEST 1: Multi-Process High-Contention State Writes ---");
  const NUM_WORKERS = 10;
  const ITERATIONS_PER_WORKER = 10;
  const EXPECTED_TOTAL_INCREMENTS = NUM_WORKERS * ITERATIONS_PER_WORKER;

  console.log(`Spawning ${NUM_WORKERS} independent OS processes (${ITERATIONS_PER_WORKER} writes each = ${EXPECTED_TOTAL_INCREMENTS} total writes)...`);

  const tsxCli = path.resolve(__dirname, "../node_modules/typescript/bin/tsc"); // fallback check
  // Use npx tsx to spawn child processes running this test file
  const isWindows = process.platform === "win32";
  const cmd = isWindows ? "npx.cmd" : "npx";

  const workerPromises = [];
  const workerResults: string[] = [];

  for (let i = 0; i < NUM_WORKERS; i++) {
    const workerId = `w${i}`;
    const p = new Promise<void>((resolve, reject) => {
      const child = spawn(cmd, [
        "tsx",
        __filename,
        "--worker",
        "--root", tempRoot,
        "--id", workerId,
        "--iterations", String(ITERATIONS_PER_WORKER),
      ], { shell: true });

      let output = "";
      child.stdout?.on("data", (data) => { output += data.toString(); });
      child.stderr?.on("data", (data) => { output += data.toString(); });

      child.on("close", (code) => {
        if (code === 0) {
          workerResults.push(output.trim());
          resolve();
        } else {
          reject(new Error(`Worker ${workerId} exited with code ${code}. Output:\n${output}`));
        }
      });
    });
    workerPromises.push(p);
  }

  const startTime = Date.now();
  await Promise.all(workerPromises);
  const totalDuration = Date.now() - startTime;

  console.log(`All ${NUM_WORKERS} worker processes completed in ${totalDuration}ms.\n`);

  const finalState = storage.getOrInitProjectState();
  const actualCounter = (finalState as any).customMetrics?.counter || 0;
  const historyLen = (finalState as any).customMetrics?.history?.length || 0;

  console.log(`Verification:`);
  console.log(`- Expected Counter: ${EXPECTED_TOTAL_INCREMENTS}`);
  console.log(`- Actual Counter:   ${actualCounter}`);
  console.log(`- History Records:  ${historyLen}`);
  console.log(`- Active Sessions:  ${finalState.sessions.length}`);

  if (actualCounter !== EXPECTED_TOTAL_INCREMENTS) {
    throw new Error(`RACE CONDITION DETECTED: Expected counter ${EXPECTED_TOTAL_INCREMENTS}, got ${actualCounter}. Lost ${EXPECTED_TOTAL_INCREMENTS - actualCounter} updates!`);
  }
  if (historyLen !== EXPECTED_TOTAL_INCREMENTS) {
    throw new Error(`HISTORY MISMATCH: Expected ${EXPECTED_TOTAL_INCREMENTS} entries, got ${historyLen}`);
  }
  if (finalState.sessions.length !== NUM_WORKERS) {
    throw new Error(`SESSION REGISTRATION MISMATCH: Expected ${NUM_WORKERS} sessions, got ${finalState.sessions.length}`);
  }

  console.log("\n  [PASS] 100% mutual exclusion confirmed: Zero lost updates across 10 concurrent processes!");
  console.log("  [PASS] Concurrent session registration succeeded with zero collisions!\n");

  console.log("--- TEST 2: Lock Acquisition Timeout Enforcement ---");
  const holdMs = 2500;
  console.log(`Spawning lock holder process (holds lock for ${holdMs}ms)...`);

  const holderChild = spawn(cmd, [
    "tsx",
    __filename,
    "--lock-holder",
    "--root", tempRoot,
    "--hold-ms", String(holdMs),
  ], { shell: true });

  await new Promise<void>((resolve) => {
    holderChild.stdout?.on("data", (data) => {
      if (data.toString().includes("LOCK_HOLDER_ACQUIRED")) {
        resolve();
      }
    });
  });

  console.log("Lock holder has confirmed lock acquisition.");
  console.log("Attempting acquisition with maxWaitMs = 500ms (expecting timeout)...");

  let timeoutCaught = false;
  const timeoutStart = Date.now();
  try {
    storage.withStateLock(() => "should-not-run", "timeout-tester", { maxWaitMs: 500 });
  } catch (err: any) {
    if (err.message && (err.message.includes("lock contention") || err.message.includes("timed out") || err.message.includes("Could not acquire"))) {
      timeoutCaught = true;
      const elapsed = Date.now() - timeoutStart;
      console.log(`  [PASS] Correctly timed out after ${elapsed}ms: "${err.message}"`);
    } else {
      throw err;
    }
  }

  if (!timeoutCaught) {
    throw new Error("Lock timeout test failed: function did not throw timeout error!");
  }

  await new Promise((resolve) => holderChild.on("close", resolve));
  console.log("  [PASS] Lock holder released cleanly.\n");

  console.log("--- TEST 3: Stale Lock Auto-Recovery ---");
  const locksDir = path.join(tempRoot, ".openmemory", "locks");
  const stateLockPath = path.join(locksDir, "project-state-transaction.lock");

  const staleTimestamp = Date.now() - 15000;
  const staleLockData = {
    owner: "dead-pid-99999",
    timestamp: staleTimestamp,
    acquiredAt: new Date(staleTimestamp).toISOString(),
    staleThresholdMs: 5000,
  };
  fs.mkdirSync(locksDir, { recursive: true });
  fs.writeFileSync(stateLockPath, JSON.stringify(staleLockData, null, 2), "utf-8");
  console.log(`Created artificial stale lock (age: 15s, threshold: 5s, owner: dead-pid-99999)`);

  let recovered = false;
  storage.withStateLock(() => {
    recovered = true;
    return "ok";
  }, "recovery-tester", { maxWaitMs: 2000 });

  if (recovered) {
    console.log("  [PASS] Stale lock successfully broken and reclaimed by healthy process without deadlock!\n");
  } else {
    throw new Error("Stale lock recovery failed!");
  }

  console.log("--- TEST 4: Protection of In-Flight Lock during cleanupStaleLocks ---");
  const inFlightLockPath = path.join(locksDir, "in-flight-test.lock");
  fs.writeFileSync(inFlightLockPath, "");
  storage.cleanupStaleLocks();
  const inFlightStillExists = fs.existsSync(inFlightLockPath);
  if (!inFlightStillExists) {
    throw new Error("Race condition defect: in-flight lock was prematurely deleted by cleanupStaleLocks!");
  }
  console.log("  [PASS] In-flight 0ms lock was protected from premature deletion by cleanupStaleLocks!\n");
  try { fs.unlinkSync(inFlightLockPath); } catch (_) {}

  console.log("--- TEST 5: Dead Process PID Lock Auto-Recovery ---");
  const deadPid = 9999999;
  const deadProcessLock = {
    owner: "crashed-agent",
    token: "tok_crashed",
    pid: deadPid,
    acquiredAt: Date.now(),
    expiresAt: Date.now() + 60000,
  };
  fs.writeFileSync(stateLockPath, JSON.stringify(deadProcessLock, null, 2), "utf-8");
  console.log(`Created lock held by dead PID ${deadPid} with 60s remaining TTL...`);

  let deadPidReclaimed = false;
  storage.withStateLock(() => {
    deadPidReclaimed = true;
    return "ok";
  }, "dead-pid-tester", { maxWaitMs: 2000 });

  if (deadPidReclaimed) {
    console.log("  [PASS] Orphan lock from dead process PID was immediately reclaimed without waiting for TTL!\n");
  } else {
    throw new Error("Dead PID lock recovery failed!");
  }

  try {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  } catch (_) {}

  console.log("=================================================");
  console.log("=== ALL PERSIST-001 CONCURRENCY TESTS PASSED! ===");
  console.log("=================================================");
}

