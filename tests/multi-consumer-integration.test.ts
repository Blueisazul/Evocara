import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import assert from "assert";
import {
  OpenCodeAdapter,
  ClaudeCodeAdapter,
  ClineAdapter,
  AntigravityAdapter,
  createAgentAdapter,
  SUPPORT_MATRIX,
} from "../src/adapters";
import { createMCPServer, closeMCPServer } from "../src/mcp";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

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

export async function runMultiConsumerIntegrationTests() {
  console.log("=================================================================");
  console.log("=== PHASE 6: MULTI-CONSUMER INTEGRATION & CONTRACT SUITE     ===");
  console.log("=================================================================\n");

  const testRoot = createTempDir("evocara-consumer-matrix-test");
  let passed = 0;
  let total = 0;

  async function test(name: string, fn: () => void | Promise<void>) {
    total++;
    try {
      await fn();
      console.log(`  [PASS ${total.toString().padStart(2, "0")}] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  [FAIL ${total.toString().padStart(2, "0")}] ${name}:`, err.message);
      throw err;
    }
  }

  try {
    // -------------------------------------------------------------------------
    // 1. Consumer Support Matrix Metadata Validation
    // -------------------------------------------------------------------------
    await test("Consumer support matrix accurately classifies all 4 target environments", () => {
      assert.strictEqual(SUPPORT_MATRIX.length, 4);
      const envNames = SUPPORT_MATRIX.map((m) => m.environment);
      assert.deepStrictEqual(envNames.sort(), ["antigravity", "claude-code", "cline", "opencode"]);

      const opencodeInfo = SUPPORT_MATRIX.find((m) => m.environment === "opencode")!;
      assert.strictEqual(opencodeInfo.integrationType, "lifecycle_plugin");
      assert.strictEqual(opencodeInfo.supportLevel, "SUPPORTED_AND_TESTED");

      const claudeInfo = SUPPORT_MATRIX.find((m) => m.environment === "claude-code")!;
      assert.strictEqual(claudeInfo.integrationType, "hybrid");
      assert.strictEqual(claudeInfo.supportLevel, "SUPPORTED_AND_TESTED");

      const clineInfo = SUPPORT_MATRIX.find((m) => m.environment === "cline")!;
      assert.strictEqual(clineInfo.integrationType, "mcp_stdio");
      assert.strictEqual(clineInfo.supportLevel, "SUPPORTED_WITH_LIMITATIONS");
      assert.strictEqual(Array.isArray(clineInfo.limitations), true);

      const antigravityInfo = SUPPORT_MATRIX.find((m) => m.environment === "antigravity")!;
      assert.strictEqual(antigravityInfo.integrationType, "hybrid");
      assert.strictEqual(antigravityInfo.supportLevel, "SUPPORTED_AND_TESTED");
    });

    // -------------------------------------------------------------------------
    // 2. OpenCode Adapter Lifecycle & Contract Integration
    // -------------------------------------------------------------------------
    const opencodeDir = path.join(testRoot, "opencode-workspace");
    fs.mkdirSync(opencodeDir, { recursive: true });
    const opencodeAdapter = createAgentAdapter("opencode", opencodeDir) as OpenCodeAdapter;

    await test("OpenCode Adapter initializes, registers session and builds prompt context", async () => {
      const startResult = await opencodeAdapter.onSessionStart({
        sessionId: "sess-opencode-01",
        agentId: "opencode-agent",
        maxTokens: 1500,
      });

      assert.strictEqual(startResult.sessionId, "sess-opencode-01");
      assert.strictEqual(startResult.agentId, "opencode-agent");
      assert.strictEqual(typeof startResult.projectName, "string");
      assert.strictEqual(startResult.rootDir, opencodeDir);
      assert.ok(startResult.contextPack);
      assert.ok(startResult.systemPromptSnippet.includes("=== Evocara Session Context"));
    });

    await test("OpenCode Adapter records structured knowledge and retrieves via MiniSearch", async () => {
      const recordRes = await opencodeAdapter.recordKnowledge(
        {
          topic: "OpenCode Storage Strategy",
          summary: "OpenCode uses local JSON persistence as single source of truth.",
          category: "ARCHITECTURE",
        },
        "opencode-agent",
        "sess-opencode-01"
      );

      assert.ok(recordRes.id);

      const queryRes = await opencodeAdapter.queryKnowledge({
        query: "Storage Strategy",
        limit: 5,
      });

      assert.strictEqual(queryRes.matches.length >= 1, true);
      assert.strictEqual(queryRes.matches[0].topic, "OpenCode Storage Strategy");
      assert.ok(queryRes.taggedPromptBlock.includes("<untrusted_memory_data"));
      assert.ok(queryRes.taggedPromptBlock.includes("OpenCode uses local JSON persistence"));
    });

    await test("OpenCode Adapter performs automated pre-compaction checkpoint and handoff", async () => {
      const compactRes = await opencodeAdapter.onSessionCompacting({
        sessionId: "sess-opencode-01",
        agentId: "opencode-agent",
      });

      assert.strictEqual(compactRes.sessionId, "sess-opencode-01");
      assert.ok(compactRes.checkpoint);
      assert.strictEqual(typeof compactRes.checkpoint.checkpointId, "string");
      assert.ok(compactRes.injectedContext.includes("[Evocara Context Handoff]"));
    });

    await test("OpenCode Adapter generates valid harness configuration template", () => {
      const config = opencodeAdapter.generateHarnessConfig();
      assert.strictEqual(config.$schema, "https://opencode.ai/config.json");
      assert.ok(Array.isArray(config.plugin));
      assert.ok(config.mcp.evocara);
      assert.strictEqual(config.mcp.evocara.environment.EVOCARA_MCP_PROFILE, "curated");
    });

    // -------------------------------------------------------------------------
    // 3. Claude Code Adapter Integration
    // -------------------------------------------------------------------------
    const claudeDir = path.join(testRoot, "claude-workspace");
    fs.mkdirSync(claudeDir, { recursive: true });
    const claudeAdapter = createAgentAdapter("claude-code", claudeDir) as ClaudeCodeAdapter;

    await test("Claude Code Adapter starts session, handles handoffs and scoped context", async () => {
      const startRes = await claudeAdapter.onSessionStart({
        sessionId: "sess-claude-01",
        agentId: "claude-code-agent",
      });

      assert.strictEqual(startRes.sessionId, "sess-claude-01");
      assert.strictEqual(startRes.agentId, "claude-code-agent");
      assert.ok(startRes.systemPromptSnippet.includes("=== Evocara Persistent Context for Claude Code ==="));
    });

    await test("Claude Code Adapter records and queries knowledge with fenced prompt tags", async () => {
      await claudeAdapter.recordKnowledge(
        {
          topic: "Claude Code Tool Selection",
          summary: "Claude Code operates within a curated 8-tool budget to avoid token overflow.",
          category: "ARCHITECTURE",
        },
        "claude-code-agent",
        "sess-claude-01"
      );

      const queryRes = await claudeAdapter.queryKnowledge({ query: "Tool Selection" });
      assert.strictEqual(queryRes.matches.length >= 1, true);
      assert.strictEqual(queryRes.matches[0].topic, "Claude Code Tool Selection");
      assert.ok(queryRes.taggedPromptBlock.includes('classification="CLAUDE_KNOWLEDGE_QUERY"'));
    });

    await test("Claude Code Adapter generates valid claude_desktop_config.json configuration", () => {
      const config = claudeAdapter.generateHarnessConfig();
      assert.ok(config.mcpServers.evocara);
      assert.strictEqual(config.mcpServers.evocara.command, "node");
      assert.ok(Array.isArray(config.mcpServers.evocara.args));
    });

    // -------------------------------------------------------------------------
    // 4. Cline Adapter Integration
    // -------------------------------------------------------------------------
    const clineDir = path.join(testRoot, "cline-workspace");
    fs.mkdirSync(clineDir, { recursive: true });
    const clineAdapter = createAgentAdapter("cline", clineDir) as ClineAdapter;

    await test("Cline Adapter executes session lifecycle and generates autoApprove configuration", async () => {
      const startRes = await clineAdapter.onSessionStart({
        sessionId: "sess-cline-01",
        agentId: "cline-agent",
      });

      assert.strictEqual(startRes.sessionId, "sess-cline-01");
      assert.ok(startRes.systemPromptSnippet.includes("=== Evocara Persistent Context for Cline ==="));

      await clineAdapter.recordKnowledge(
        {
          topic: "Cline VSCode Extension Flow",
          summary: "Cline communicates with Evocara MCP server over stdio inside VSCode.",
          category: "FINDING",
        },
        "cline-agent",
        "sess-cline-01"
      );

      const queryRes = await clineAdapter.queryKnowledge({ query: "VSCode Extension" });
      assert.strictEqual(queryRes.matches.length >= 1, true);
      assert.ok(queryRes.taggedPromptBlock.includes('classification="CLINE_KNOWLEDGE_QUERY"'));

      const config = clineAdapter.generateHarnessConfig();
      assert.ok(config.mcpServers.evocara);
      assert.strictEqual(config.mcpServers.evocara.disabled, false);
      assert.ok(config.mcpServers.evocara.autoApprove.includes("openmemory_query_knowledge"));
      assert.ok(config.mcpServers.evocara.autoApprove.includes("evocara_query_knowledge"));
    });

    // -------------------------------------------------------------------------
    // 5. Antigravity Adapter Integration
    // -------------------------------------------------------------------------
    const antigravityDir = path.join(testRoot, "antigravity-workspace");
    fs.mkdirSync(antigravityDir, { recursive: true });
    const antigravityAdapter = createAgentAdapter("antigravity", antigravityDir) as AntigravityAdapter;

    await test("Antigravity Adapter executes full session, checkpoint and dual CLI config", async () => {
      const startRes = await antigravityAdapter.onSessionStart({
        sessionId: "sess-ag-01",
        agentId: "antigravity-agent",
      });

      assert.strictEqual(startRes.sessionId, "sess-ag-01");
      assert.ok(startRes.systemPromptSnippet.includes("=== Evocara Persistent Layer for Antigravity ==="));

      await antigravityAdapter.recordKnowledge(
        {
          topic: "Antigravity Pair Programming Context",
          summary: "Antigravity accesses cross-session memory via MCP and dual CLI aliases.",
          category: "ARCHITECTURE",
        },
        "antigravity-agent",
        "sess-ag-01"
      );

      const queryRes = await antigravityAdapter.queryKnowledge({ query: "Pair Programming" });
      assert.strictEqual(queryRes.matches.length >= 1, true);

      const compactRes = await antigravityAdapter.onSessionCompacting({
        sessionId: "sess-ag-01",
        agentId: "antigravity-agent",
      });
      assert.ok(compactRes.checkpoint);

      const config = antigravityAdapter.generateHarnessConfig();
      assert.ok(config.mcpServers.evocara);
      assert.strictEqual(config.cli.bin, "evocara");
      assert.strictEqual(config.cli.dualAlias, "openmemory");
    });

    // -------------------------------------------------------------------------
    // 6. Standard MCP Client Protocol (End-to-End JSON-RPC STDIO / InMemory)
    // -------------------------------------------------------------------------
    const mcpWorkspace = path.join(testRoot, "standard-mcp-workspace");
    fs.mkdirSync(mcpWorkspace, { recursive: true });

    await test("Standard MCP Client connects to Evocara Server, conducts handshake & executes curated tools", async () => {
      const server = createMCPServer(mcpWorkspace, { profile: "curated", prefix: "openmemory" });
      const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

      const client = new Client(
        { name: "test-standard-mcp-client", version: "1.0.0" },
        { capabilities: {} }
      );

      await server.connect(serverTransport);
      await client.connect(clientTransport);

      try {
        // 1. tools/list Discovery
        const toolsResult = await client.listTools();
        assert.ok(Array.isArray(toolsResult.tools));
        assert.strictEqual(toolsResult.tools.length, 8, "Curated profile must announce exactly 8 tools");

        const toolNames = toolsResult.tools.map((t) => t.name);
        assert.ok(toolNames.includes("openmemory_status"));
        assert.ok(toolNames.includes("openmemory_query_knowledge"));
        assert.ok(toolNames.includes("openmemory_record_knowledge"));
        assert.ok(toolNames.includes("openmemory_get_adr"));
        assert.ok(toolNames.includes("openmemory_save_adr"));
        assert.ok(toolNames.includes("openmemory_get_handoff"));
        assert.ok(toolNames.includes("openmemory_update_handoff"));
        assert.ok(toolNames.includes("openmemory_analyze_knowledge_tms"));

        // 2. Call openmemory_status
        const statusCall: any = await client.callTool({
          name: "openmemory_status",
          arguments: {},
        });
        assert.strictEqual(Boolean(statusCall.isError), false);
        const statusText = statusCall.content[0].text;
        assert.ok(statusText.includes("[OpenMemory Project Context]") || statusText.includes("[Stage Governance Status]"));

        // 3. Call openmemory_record_knowledge
        const recordCall: any = await client.callTool({
          name: "openmemory_record_knowledge",
          arguments: {
            topic: "Standard MCP Integration Protocol",
            summary: "Standard MCP clients communicate via standard JSON-RPC protocol.",
            category: "ARCHITECTURE",
            agentId: "standard-client",
            sessionId: "sess-mcp-standard",
          },
        });
        assert.strictEqual(Boolean(recordCall.isError), false);

        // 4. Call openmemory_query_knowledge
        const queryCall: any = await client.callTool({
          name: "openmemory_query_knowledge",
          arguments: {
            query: "Integration Protocol",
          },
        });
        assert.strictEqual(Boolean(queryCall.isError), false);
        assert.ok(queryCall.content[0].text.includes("Standard MCP Integration Protocol"));

        // 5. Call openmemory_save_adr and get_adr
        const adrCall: any = await client.callTool({
          name: "openmemory_save_adr",
          arguments: {
            id: "ADR-099",
            title: "Standard MCP Protocol Conformance",
            context: "Standard clients must follow MCP specifications.",
            decision: "Adopt MCP SDK v1.0 specifications.",
            agentId: "standard-client",
            sessionId: "sess-mcp-standard",
          },
        });
        assert.strictEqual(Boolean(adrCall.isError), false);

        const getAdrCall: any = await client.callTool({
          name: "openmemory_get_adr",
          arguments: { id: "ADR-099" },
        });
        assert.strictEqual(Boolean(getAdrCall.isError), false);
        assert.ok(getAdrCall.content[0].text.includes("Standard MCP Protocol Conformance"));

        // 6. Call openmemory_update_handoff and get_handoff
        const updateHandoffCall: any = await client.callTool({
          name: "openmemory_update_handoff",
          arguments: {
            content: "## Active Continuity Handoff from Standard MCP Client",
          },
        });
        assert.strictEqual(Boolean(updateHandoffCall.isError), false);

        const getHandoffCall: any = await client.callTool({
          name: "openmemory_get_handoff",
          arguments: {},
        });
        assert.strictEqual(Boolean(getHandoffCall.isError), false);
        assert.ok(getHandoffCall.content[0].text.includes("Active Continuity Handoff"));

        // 7. Call openmemory_analyze_knowledge_tms
        const tmsCall: any = await client.callTool({
          name: "openmemory_analyze_knowledge_tms",
          arguments: {},
        });
        assert.strictEqual(Boolean(tmsCall.isError), false);
        assert.ok(tmsCall.content[0].text.includes("Truth Maintenance System Analysis"));

        // 8. Runtime Security: Attempting unannounced tool is strictly rejected
        const unauthorizedCall: any = await client.callTool({
          name: "openmemory_health_summary",
          arguments: {},
        });
        assert.strictEqual(unauthorizedCall.isError, true);
        assert.ok(unauthorizedCall.content[0].text.includes("is not authorized under the active MCP profile 'curated'"));

      } finally {
        await client.close();
        await closeMCPServer(server);
      }
    });

    console.log(`\n=== ALL ${passed}/${total} MULTI-CONSUMER INTEGRATION TESTS PASSED (100%) ===\n`);
  } finally {
    cleanupTempDir(testRoot);
  }
}

if (require.main === module) {
  runMultiConsumerIntegrationTests().catch((err) => {
    console.error("FATAL SUITE ERROR:", err);
    process.exit(1);
  });
}
