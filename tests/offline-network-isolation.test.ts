/**
 * Offline & Hard Network-Isolation Verification Suite (AE-007 / Section 5)
 *
 * Empirically proves EVOCARA operates 100% offline with zero network attempts by:
 * 1. Intercepting and blocking all Node.js network primitives (net, tls, http, https,
 *    dns, dgram, globalThis.fetch) both in-process and in spawned CLI child processes
 *    via NODE_OPTIONS="--require <blocker.cjs>".
 * 2. Executing CLI commands, StorageEngine CRUD, MiniSearch retrieval, ADR/Handoff
 *    operations, transactional Backup/Restore, and local MCP Curated Server calls.
 * 3. Asserting zero attempted outbound connections or DNS lookups (networkAttempts === 0).
 */

import * as assert from "assert";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import * as net from "net";
import * as tls from "tls";
import * as http from "http";
import * as https from "https";
import * as dns from "dns";
import * as dgram from "dgram";
import { spawnSync } from "child_process";
import { StorageEngine, createMCPServer } from "../src/index";

function makeTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

const CHILD_BLOCKER_SOURCE = `
const net = require("net");
const tls = require("tls");
const http = require("http");
const https = require("https");
const dns = require("dns");
const dgram = require("dgram");
function block(api) {
  return function() {
    throw new Error("NETWORK_ACCESS_BLOCKED:" + api);
  };
}
net.Socket.prototype.connect = block("net.Socket.connect");
tls.connect = block("tls.connect");
http.request = block("http.request");
https.request = block("https.request");
dns.lookup = block("dns.lookup");
dns.resolve = block("dns.resolve");
dgram.createSocket = block("dgram.createSocket");
if (typeof globalThis.fetch === "function") {
  globalThis.fetch = block("globalThis.fetch");
}
`;

async function runTests() {
  let passed = 0;
  const total = 6;
  let networkAttempts = 0;

  console.log("=================================================================");
  console.log("=== OFFLINE & HARD NETWORK-ISOLATION SUITE (AE-007)           ===");
  console.log("=================================================================");

  // Save originals and install hard in-process network blocker
  const origNetConnect = net.Socket.prototype.connect;
  const origTlsConnect = tls.connect;
  const origHttpReq = http.request;
  const origHttpsReq = https.request;
  const origDnsLookup = dns.lookup;
  const origDnsResolve = dns.resolve;
  const origDgramCreate = dgram.createSocket;
  const origFetch = globalThis.fetch;

  const blockApi = (api: string) => {
    return function (..._args: any[]): never {
      networkAttempts++;
      throw new Error(`NETWORK_ACCESS_BLOCKED:${api}`);
    };
  };

  (net.Socket.prototype as any).connect = blockApi("net.Socket.connect");
  (tls as any).connect = blockApi("tls.connect");
  (http as any).request = blockApi("http.request");
  (https as any).request = blockApi("https.request");
  (dns as any).lookup = blockApi("dns.lookup");
  (dns as any).resolve = blockApi("dns.resolve");
  (dgram as any).createSocket = blockApi("dgram.createSocket");
  if (typeof globalThis.fetch === "function") {
    (globalThis as any).fetch = blockApi("globalThis.fetch");
  }

  const workDir = makeTempDir("evocara-ae007-offline-");
  const blockerPath = path.join(workDir, "network-blocker.cjs");
  fs.writeFileSync(blockerPath, CHILD_BLOCKER_SOURCE, "utf-8");

  try {
    // 1. Verify the network blocker itself genuinely blocks network calls
    let blockerActive = false;
    try {
      await globalThis.fetch("https://example.com");
    } catch (err: any) {
      blockerActive = String(err.message).includes("NETWORK_ACCESS_BLOCKED");
    }
    assert.strictEqual(blockerActive, true, "Hard network blocker must intercept outbound fetch");
    networkAttempts = 0; // Reset after self-test
    console.log("  [PASS 1/6] Hard network blocker verified active (outbound fetch rejected)");
    passed++;

    // 2. CLI operations under hard network-blocked child process
    const cliPath = path.resolve(__dirname, "..", "dist", "cli.js");
    const offlineEnv = {
      ...process.env,
      HTTP_PROXY: "http://127.0.0.1:1",
      HTTPS_PROXY: "http://127.0.0.1:1",
      NO_PROXY: "",
    };
    const cliWorkspace = path.join(workDir, "cli-ws");
    fs.mkdirSync(cliWorkspace, { recursive: true });

    for (const cliArgs of [["version"], ["status"], ["backup", "offline-snap"], ["list-backups"], ["diagnostics"]]) {
      const res = spawnSync(process.execPath, ["--require", blockerPath, cliPath, ...cliArgs], {
        cwd: cliWorkspace,
        encoding: "utf-8",
        env: offlineEnv,
      });
      assert.strictEqual(
        res.status,
        0,
        `Offline CLI '${cliArgs.join(" ")}' failed (exit ${res.status}): ${res.stderr}`
      );
      assert.ok(
        !(res.stderr || "").includes("NETWORK_ACCESS_BLOCKED"),
        `CLI '${cliArgs.join(" ")}' attempted network access!`
      );
    }
    console.log("  [PASS 2/6] Compiled CLI (version, status, backup, list-backups, diagnostics) passed offline");
    passed++;

    // 3. StorageEngine CRUD, Knowledge & MiniSearch retrieval completely offline
    const memWorkspace = path.join(workDir, "mem-ws");
    fs.mkdirSync(memWorkspace, { recursive: true });
    const storage = new StorageEngine(memWorkspace);
    storage.ensureStorageStructure();
    const manifest = storage.getOrInitManifest();
    assert.ok(manifest.projectName);
    const state = storage.getOrInitProjectState();
    state.activeGoal = "Offline deterministic memory test";
    storage.saveProjectState(state);

    const sess = storage.registerSession({ id: "sess-offline-01", agentId: "offline-agent" });
    storage.saveResearch(
      {
        id: "RES-offline-01",
        topic: "Local-First Persistence",
        category: "architecture",
        createdAt: new Date().toISOString(),
        items: [
          {
            id: "KI-offline-01",
            title: "Atomic fsync rename",
            content: "Evocara persists JSON atomically using fsync and rename retries without cloud APIs.",
            category: "architecture",
            tags: ["local-first", "persistence"],
            confidence: 0.98,
            createdAt: new Date().toISOString(),
          },
        ],
      } as any,
      "offline-agent",
      sess.id
    );

    const hits = storage.queryKnowledgeItems("atomic fsync persistence");
    assert.ok(hits.length >= 1, "MiniSearch/BM25 query must retrieve recorded memory offline");
    console.log("  [PASS 3/6] StorageEngine CRUD & MiniSearch retrieval succeeded offline");
    passed++;

    // 4. Backup & atomic bit-for-bit restore offline (including standalone knowledge/*.json)
    const standalonePath = path.join(memWorkspace, ".openmemory", "knowledge", "ki-offline-standalone.json");
    const standaloneContent = JSON.stringify({ id: "KI-standalone-offline", note: "100% local" }, null, 2);
    fs.writeFileSync(standalonePath, standaloneContent, "utf-8");

    const bk = storage.createBackup("ae007-offline-bk");
    fs.unlinkSync(standalonePath);
    const restored = storage.restoreBackup(bk.id);
    assert.strictEqual(restored, true, "Offline restoreBackup must return true");
    assert.strictEqual(
      fs.readFileSync(standalonePath, "utf-8"),
      standaloneContent,
      "Standalone knowledge file must be restored bit-for-bit offline"
    );
    console.log("  [PASS 4/6] Backup & bit-for-bit atomic restore succeeded offline");
    passed++;

    // 5. Local MCP Server (Curated 8-tool profile) completely offline
    const mcp = createMCPServer(memWorkspace, { profile: "curated", prefix: "openmemory" }) as any;
    const listHandler = mcp._requestHandlers.get("tools/list");
    const callHandler = mcp._requestHandlers.get("tools/call");
    const listRes = await listHandler({ method: "tools/list" }, {});
    assert.strictEqual(listRes.tools.length, 8, "Curated MCP profile must expose exactly 8 tools offline");

    const statusRes = await callHandler({ method: "tools/call", params: { name: "openmemory_status", arguments: {} } }, {});
    assert.ok(!statusRes.isError, "openmemory_status must succeed offline");

    const saveAdrRes = await callHandler(
      {
        method: "tools/call",
        params: {
          name: "openmemory_save_adr",
          arguments: {
            id: "ADR-701",
            title: "Offline Autonomy Verification",
            context: "No network available",
            decision: "Operate 100% locally",
            consequences: "Zero external transmission",
          },
        },
      },
      {}
    );
    assert.ok(!saveAdrRes.isError, "openmemory_save_adr must succeed offline");

    const blockedRes = await callHandler(
      { method: "tools/call", params: { name: "openmemory_propose_consensus", arguments: {} } },
      {}
    );
    assert.strictEqual(blockedRes.isError, true, "Unauthorized tool must still be blocked fail-closed offline");
    console.log("  [PASS 5/6] Local MCP Server (ListTools + CallTool + fail-closed gate) succeeded offline");
    passed++;

    // 6. Confirm zero outbound network attempts across all operations
    assert.strictEqual(networkAttempts, 0, `Expected 0 network attempts, observed ${networkAttempts}`);
    console.log("  [PASS 6/6] Zero outbound network or DNS attempts observed (networkAttempts === 0)");
    passed++;
  } finally {
    // Restore Node.js network primitives
    (net.Socket.prototype as any).connect = origNetConnect;
    (tls as any).connect = origTlsConnect;
    (http as any).request = origHttpReq;
    (https as any).request = origHttpsReq;
    (dns as any).lookup = origDnsLookup;
    (dns as any).resolve = origDnsResolve;
    (dgram as any).createSocket = origDgramCreate;
    if (origFetch) {
      (globalThis as any).fetch = origFetch;
    }
    fs.rmSync(workDir, { recursive: true, force: true });
  }

  console.log(`\n=== ALL ${passed}/${total} OFFLINE NETWORK-ISOLATION TESTS PASSED (100%) ===`);
}

runTests().catch((err) => {
  console.error("[FAIL] Offline Network-Isolation Suite failed:", err);
  process.exit(1);
});
