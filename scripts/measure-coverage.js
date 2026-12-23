#!/usr/bin/env node
/**
 * Zero-Dependency Native V8 Coverage Runner for EVOCARA (AE-002 / Phase F)
 *
 * Uses Node.js built-in NODE_V8_COVERAGE to measure empirical function and
 * byte-range execution coverage across `src/` and `dist/` without adding
 * external coverage dependencies.
 */

const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { fileURLToPath } = require("url");

const projectRoot = path.resolve(__dirname, "..");
const covDir = fs.mkdtempSync(path.join(os.tmpdir(), "evocara-v8-cov-"));

try {
  const runnerScript = path.join(__dirname, "run-canonical-tests.js");
  const proc = spawnSync(process.execPath, [runnerScript, "--skip-packaging"], {
    cwd: projectRoot,
    stdio: "inherit",
    env: { ...process.env, NODE_V8_COVERAGE: covDir },
  });

  if (proc.status !== 0) {
    process.exit(proc.status || 1);
  }

  const covFiles = fs.readdirSync(covDir).filter((f) => f.endsWith(".json"));
  const fileStats = new Map();
  const srcRoot = path.join(projectRoot, "src").toLowerCase();

  for (const f of covFiles) {
    const raw = JSON.parse(fs.readFileSync(path.join(covDir, f), "utf-8"));
    for (const entry of raw.result || []) {
      if (!entry.url || !entry.url.startsWith("file://")) continue;
      let filePath;
      try {
        filePath = fileURLToPath(entry.url);
      } catch {
        continue;
      }
      if (!filePath.toLowerCase().startsWith(srcRoot)) continue;

      const rel = path.relative(projectRoot, filePath).replace(/\\/g, "/");
      if (!fileStats.has(rel)) {
        fileStats.set(rel, { totalFns: 0, coveredFns: 0, fnMap: new Map() });
      }
      const stat = fileStats.get(rel);
      for (const fn of entry.functions || []) {
        const key = `${fn.functionName || "<anon>"}@${fn.ranges?.[0]?.startOffset ?? 0}-${fn.ranges?.[0]?.endOffset ?? 0}`;
        const hit = (fn.ranges || []).some((r) => r.count > 0);
        const prev = stat.fnMap.get(key) || false;
        stat.fnMap.set(key, prev || hit);
      }
    }
  }

  let totalFiles = 0;
  let totalFns = 0;
  let coveredFns = 0;
  const rows = [];

  for (const [rel, stat] of [...fileStats.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const fns = stat.fnMap.size;
    const cov = [...stat.fnMap.values()].filter(Boolean).length;
    totalFiles++;
    totalFns += fns;
    coveredFns += cov;
    const pct = fns > 0 ? ((cov / fns) * 100).toFixed(1) : "0.0";
    rows.push({ file: rel, covered: cov, total: fns, pct });
  }

  const allSrcFiles = [];
  function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith(".ts")) allSrcFiles.push(full);
    }
  }
  walk(path.join(projectRoot, "src"));

  console.log("\n=================================================================");
  console.log("=== EVOCARA NATIVE V8 FUNCTION COVERAGE REPORT (src/)         ===");
  console.log("=================================================================");
  console.log(`Source files loaded during canonical tests: ${totalFiles} / ${allSrcFiles.length}`);
  console.log(
    `Functions executed (loaded files):          ${coveredFns} / ${totalFns} (${
      totalFns > 0 ? ((coveredFns / totalFns) * 100).toFixed(1) : "0.0"
    }%)`
  );
  console.log("-----------------------------------------------------------------");
  for (const r of rows) {
    console.log(`  ${r.pct.padStart(5)}%  (${String(r.covered).padStart(3)}/${String(r.total).padStart(3)} fns)  ${r.file}`);
  }
  console.log("=================================================================");
} finally {
  fs.rmSync(covDir, { recursive: true, force: true });
}
