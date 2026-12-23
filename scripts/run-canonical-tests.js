#!/usr/bin/env node
/**
 * Canonical Test Runner for EVOCARA (AE-002 / Phase B)
 *
 * Cross-platform runner (Windows / Linux / macOS) that executes all canonical
 * TypeScript test suites in `tests/*.test.ts` using the locally installed `tsx`
 * package (zero reliance on global `tsx` or `npx` caches).
 *
 * Flags:
 *   --skip-packaging   Skip `lts-clean-packaging.test.ts` (useful during coverage runs)
 *   --filter=<substr>  Run only suites whose filename includes <substr>
 */

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const testsDir = path.join(projectRoot, "tests");
const tsxCli = path.join(projectRoot, "node_modules", "tsx", "dist", "cli.mjs");

if (!fs.existsSync(tsxCli)) {
  console.error(
    `[EVOCARA Test Runner] ERROR: Local 'tsx' CLI not found at ${tsxCli}. Run 'npm install' or 'npm ci' first.`
  );
  process.exit(1);
}

const args = process.argv.slice(2);
const skipPackaging = args.includes("--skip-packaging");
const filterArg = args.find((a) => a.startsWith("--filter="));
const filterSubstr = filterArg ? filterArg.slice("--filter=".length).toLowerCase() : null;

function isNodeSqliteAvailable() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 5)) return false;
  try {
    require("node:sqlite");
    return true;
  } catch {
    return false;
  }
}

const allSuites = fs
  .readdirSync(testsDir)
  .filter((f) => f.endsWith(".test.ts"))
  .sort((a, b) => a.localeCompare(b));

const selectedSuites = allSuites.filter((f) => {
  if (skipPackaging && f === "lts-clean-packaging.test.ts") return false;
  if (filterSubstr && !f.toLowerCase().includes(filterSubstr)) return false;
  return true;
});

if (selectedSuites.length === 0) {
  console.error("[EVOCARA Test Runner] ERROR: No test suites matched selection.");
  process.exit(1);
}

const sqliteAvailable = isNodeSqliteAvailable();

console.log("=================================================================");
console.log("=== EVOCARA CANONICAL TEST SUITE RUNNER                       ===");
console.log("=================================================================");
console.log(`Runtime: Node.js ${process.version} (${process.platform}/${process.arch})`);
console.log(`Suites discovered: ${selectedSuites.length} (sqlite available: ${sqliteAvailable})`);
console.log("");

const results = [];
let failedCount = 0;
let skippedCount = 0;
const startAll = Date.now();

for (const suiteFile of selectedSuites) {
  const suiteRel = path.join("tests", suiteFile);
  const suiteAbs = path.join(testsDir, suiteFile);

  if (suiteFile === "sqlite-adapter.test.ts" && !sqliteAvailable) {
    console.log(
      `[SKIP] ${suiteRel} (node:sqlite requires Node.js >= 22.5.0; current: ${process.version})`
    );
    skippedCount++;
    results.push({ suite: suiteRel, status: "SKIP", durationMs: 0 });
    continue;
  }

  const startedAt = Date.now();
  const proc = spawnSync(process.execPath, [tsxCli, suiteAbs], {
    cwd: projectRoot,
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env },
  });
  const durationMs = Date.now() - startedAt;

  if (proc.status === 0) {
    console.log(`[PASS] ${suiteRel} (${durationMs} ms)`);
    results.push({ suite: suiteRel, status: "PASS", durationMs });
  } else {
    failedCount++;
    console.error(`[FAIL] ${suiteRel} (exit ${proc.status}, ${durationMs} ms)`);
    if (proc.stdout) console.error(proc.stdout.trim());
    if (proc.stderr) console.error(proc.stderr.trim());
    results.push({ suite: suiteRel, status: "FAIL", durationMs, exitCode: proc.status });
  }
}

const totalMs = Date.now() - startAll;
const passedCount = results.filter((r) => r.status === "PASS").length;

console.log("");
console.log("=================================================================");
console.log(
  `SUMMARY: ${passedCount} PASS, ${failedCount} FAIL, ${skippedCount} SKIP (Total: ${results.length} suites in ${totalMs} ms)`
);
console.log("=================================================================");

process.exit(failedCount > 0 ? 1 : 0);
