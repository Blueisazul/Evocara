import { OpenCodeAdapter } from "./opencode-adapter";
import { ClaudeCodeAdapter } from "./claude-code-adapter";
import { ClineAdapter } from "./cline-adapter";
import { AntigravityAdapter } from "./antigravity-adapter";
import type { AgentEnvironment, AgentHarnessAdapter, AdapterEnvironmentInfo } from "./types";

export * from "./types";
export * from "./memory-sanitizer";
export * from "./opencode-adapter";
export * from "./claude-code-adapter";
export * from "./cline-adapter";
export * from "./antigravity-adapter";

export const SUPPORT_MATRIX: AdapterEnvironmentInfo[] = [
  {
    environment: "opencode",
    supportLevel: "SUPPORTED_AND_TESTED",
    description: "Official native lifecycle plugin for OpenCode runtime",
    integrationType: "lifecycle_plugin",
    notes: "Direct integration via @opencode-ai/plugin hooks, ScopedContextPack injection, automated SessionCheckpoint, and session event synchronization.",
  },
  {
    environment: "claude-code",
    supportLevel: "SUPPORTED_AND_TESTED",
    description: "Model Context Protocol (MCP) stdio and CLI integration for Claude Code",
    integrationType: "hybrid",
    notes: "Stdio MCP JSON-RPC protocol verified; CLI dual-alias invocations for external workflows.",
  },
  {
    environment: "cline",
    supportLevel: "SUPPORTED_WITH_LIMITATIONS",
    description: "VSCode Cline extension integration via MCP stdio server",
    integrationType: "mcp_stdio",
    limitations: [
      "Headless / sandbox automated testing covers MCP stdio server and JSON-RPC protocol",
      "Interactive UI and auto-approval features require running inside an interactive VSCode desktop window",
    ],
    notes: "Fully compatible with Cline MCP tools specification (openmemory_* and evocara_* prefixes).",
  },
  {
    environment: "antigravity",
    supportLevel: "SUPPORTED_AND_TESTED",
    description: "Google Antigravity agentic coding environment integration",
    integrationType: "hybrid",
    notes: "Supported via CLI dual alias (evocara/openmemory), MCP stdio server, and direct programmatic SDK in TypeScript/Node.",
  },
];

/**
 * Factory function to instantiate the appropriate adapter for a given agent environment.
 */
export function createAgentAdapter(
  environment: AgentEnvironment,
  rootDir?: string
): AgentHarnessAdapter {
  switch (environment) {
    case "opencode":
      return new OpenCodeAdapter(rootDir);
    case "claude-code":
      return new ClaudeCodeAdapter(rootDir);
    case "cline":
      return new ClineAdapter(rootDir);
    case "antigravity":
      return new AntigravityAdapter(rootDir);
    default:
      throw new Error(`Unsupported agent harness environment: ${environment}`);
  }
}

