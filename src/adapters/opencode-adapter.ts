import * as path from "path";
import { StorageEngine } from "../storage";
import { StageEngine } from "../stage-engine";
import { sanitizeUntrustedMemory } from "./memory-sanitizer";
import type {
  AgentHarnessAdapter,
  AgentEnvironment,
  SupportLevel,
  SessionStartParams,
  SessionStartResult,
  CompactingParams,
  CompactingResult,
  TaskEvidenceUpdateParams,
  KnowledgeQueryParams,
  KnowledgeQueryResult,
  UntrustedMemoryWrapper,
} from "./types";
import type { WorkstreamState } from "../storage/types";
import type { Plugin } from "@opencode-ai/plugin" with { "resolution-mode": "import" };

/**
 * OpenCode Native Lifecycle Adapter (G48)
 *
 * Full vertical integration of Evocara with OpenCode:
 * - Native OpenCode lifecycle hooks (chat.system.transform, session.compacting, session events).
 * - ScopedContextPack context injection within token budgets.
 * - Automated pre-compaction SessionCheckpoint generation.
 * - WorkstreamState task progress recording with verifiable evidence.
 * - Safe untrusted memory isolation preventing prompt injection.
 */
export class OpenCodeAdapter implements AgentHarnessAdapter {
  public readonly environment: AgentEnvironment = "opencode";
  public readonly supportLevel: SupportLevel = "SUPPORTED_AND_TESTED";
  public readonly rootDir: string;
  private readonly storage: StorageEngine;
  private readonly stageEngine: StageEngine;

  constructor(rootDir?: string) {
    this.rootDir = path.resolve(rootDir || process.cwd());
    this.storage = new StorageEngine(this.rootDir);
    this.stageEngine = new StageEngine(this.storage);
    this.storage.ensureStorageStructure();
  }

  public resolveProject(): { projectName: string; rootDir: string } {
    const projectName = this.storage.deriveProjectName();
    return { projectName, rootDir: this.rootDir };
  }

  public async onSessionStart(params: SessionStartParams): Promise<SessionStartResult> {
    const agentId = params.agentId || "opencode";
    const sessionId = params.sessionId;

    // 1. Register canonical session in SessionRegistry
    this.storage.registerSession({
      id: sessionId,
      agentId,
      status: "ACTIVE",
    });

    // 2. Ensure handoff and storage structures are initialized
    this.storage.getOrInitHandoff();

    // 3. Load or initialize canonical WorkstreamState
    const workstream = this.storage.getWorkstreamState();

    // 4. Build ScopedContextPack with budget enforcement (G41)
    const contextPack = this.storage.buildScopedContextPack({
      activeGoal: workstream.activeGoal || undefined,
      maxTokens: params.maxTokens || 2048,
    });

    // 4. Construct sanitized system prompt injection
    const stagePromptContext = this.stageEngine.formatSystemPromptContext();
    const knowledgeIndexSummary = this.storage.formatKnowledgeIndexSummary();
    const sanitizedIndex = this.sanitizeUntrustedMemory(knowledgeIndexSummary);

    const systemPromptSnippet = [
      `=== Evocara Session Context (Project: ${this.resolveProject().projectName}) ===`,
      `Active Goal: ${workstream.activeGoal || "None"}`,
      `Operational Status: ${workstream.operationalStatus}`,
      stagePromptContext,
      sanitizedIndex.taggedContent,
    ].join("\n\n");

    this.storage.logEvent(
      "adapter.session_start",
      {
        environment: this.environment,
        sessionId,
        agentId,
        operationalStatus: workstream.operationalStatus,
        packTokens: contextPack.budget?.consumedTokensEstimated || 0,
      },
      agentId,
      sessionId
    );

    return {
      sessionId,
      agentId,
      projectName: this.resolveProject().projectName,
      rootDir: this.rootDir,
      contextPack,
      workstream,
      systemPromptSnippet,
    };
  }

  public async onSessionCompacting(params: CompactingParams): Promise<CompactingResult> {
    const agentId = params.agentId || "opencode";
    const sessionId = params.sessionId;

    // Automated Pre-Compaction Checkpoint & ScopedContextPack Injection (G42)
    const compactionRes = this.storage.compactSession({
      sessionId,
      agentId,
    });

    const handoffText = this.storage.getOrInitHandoff();
    const stageState = this.stageEngine.getStageState();
    const injectedContext = `[Evocara Context Handoff] - Fase ${stageState.currentPhase}\nCheckpoint: ${compactionRes.checkpoint.checkpointId} (SHA256: ${compactionRes.checkpoint.deterministicSignature.slice(0, 16)}...)\n\n${handoffText}`;

    this.storage.logEvent(
      "adapter.session_compacting",
      {
        environment: this.environment,
        sessionId,
        checkpointId: compactionRes.checkpoint.checkpointId,
        checkpointSignature: compactionRes.checkpoint.deterministicSignature,
      },
      agentId,
      sessionId
    );

    return {
      sessionId,
      checkpoint: compactionRes.checkpoint,
      handoffText,
      injectedContext,
    };
  }

  public async recordKnowledge(
    entry: { topic: string; summary: string; category?: string; items?: any[] },
    agentId: string = "opencode",
    sessionId: string = "sess-default"
  ): Promise<any> {
    // Ensure session is registered for session ownership check
    if (!this.storage.getSession(sessionId)) {
      this.storage.registerSession({ id: sessionId, agentId, status: "ACTIVE" });
    }

    const researchId = `RES-${Date.now()}`;
    const now = new Date().toISOString();
    const items = (entry.items && entry.items.length > 0)
      ? entry.items
      : [
          {
            id: `ITEM-${Date.now()}-1`,
            type: "FINDING",
            classification: "FINDING",
            title: entry.topic,
            content: entry.summary,
            tags: [],
            lifecycleState: "CREATED",
            provenance: {
              agentId,
              sessionId,
              timestamp: now,
            },
          },
        ];

    const result = this.storage.saveResearch(
      {
        id: researchId,
        topic: entry.topic,
        summary: entry.summary,
        category: entry.category || "FINDING",
        status: "COMPLETED",
        createdAt: now,
        updatedAt: now,
        sessionId,
        agentId,
        items: items as any,
      },
      agentId,
      sessionId
    );

    return { id: researchId, result };
  }

  public async queryKnowledge(params: KnowledgeQueryParams): Promise<KnowledgeQueryResult> {
    const matches = this.storage.queryKnowledgeItems({
      query: params.query,
      limit: params.limit || 5,
      minScore: params.minScore !== undefined ? params.minScore : 0.05,
      category: params.category,
    });

    const formattedMatches = matches.map((m: any) => {
      const rawContent = m.item?.content || m.item?.title || "";
      const sanitized = this.sanitizeUntrustedMemory(rawContent);
      return {
        id: m.item?.id || m.researchId || "item",
        topic: m.topic || m.item?.title || "Untitled",
        summary: sanitized.content,
        category: m.item?.classification || m.category,
        score: m.score,
      };
    });

    const textPayload = formattedMatches
      .map((m: any) => `- [${m.id}] (${m.topic}): ${m.summary}`)
      .join("\n");

    const taggedBlock = this.sanitizeUntrustedMemory(textPayload, {
      classification: "KNOWLEDGE_QUERY_RESULT",
    }).taggedContent;

    return {
      matches: formattedMatches,
      taggedPromptBlock: taggedBlock,
    };
  }

  public async updateTaskProgress(params: TaskEvidenceUpdateParams): Promise<WorkstreamState> {
    const agentId = params.agentId || "opencode";
    const current = this.storage.getWorkstreamState();
    const allTasks = [
      ...current.pendingTasks,
      ...current.inProgressTasks,
      ...current.completedTasks,
      ...current.blockedTasks,
      ...current.cancelledOrSupersededTasks,
    ];
    const task = allTasks.find((t) => t.id === params.taskId);

    if (!task) {
      throw new Error(`Task ${params.taskId} not found in workstream`);
    }

    let updated: WorkstreamState;
    if (params.status === "COMPLETED") {
      updated = this.storage.updateWorkstreamState(
        {
          completeTasks: [
            {
              taskId: params.taskId,
              evidenceReference: params.evidence,
              completionSummary: params.summary || task.title,
            },
          ],
        },
        agentId
      );
    } else {
      updated = this.storage.updateWorkstreamState(
        {
          tasks: [
            {
              id: task.id,
              title: task.title,
              description: task.description,
              status: params.status || "IN_PROGRESS",
              dependsOn: task.dependsOn,
            },
          ],
        },
        agentId
      );
    }

    // Synchronize TaskDAG
    this.storage.syncTaskGraphWithWorkstream();

    return updated;
  }

  public sanitizeUntrustedMemory(
    rawContent: string,
    options?: { classification?: string }
  ): UntrustedMemoryWrapper {
    return sanitizeUntrustedMemory(rawContent, options);
  }

  public generateHarnessConfig(): Record<string, any> {
    const mcpScriptPath = path.join(this.rootDir, "node_modules", "evocara", "dist", "mcp.js");
    return {
      $schema: "https://opencode.ai/config.json",
      plugin: [".opencode/plugins/openmemory.ts"],
      mcp: {
        evocara: {
          type: "local",
          command: ["node", mcpScriptPath],
          environment: {
            EVOCARA_MCP_PROFILE: "curated",
            EVOCARA_MCP_PREFIX: "dual",
          },
        },
      },
      mcpServers: {
        evocara: {
          command: "node",
          args: [mcpScriptPath],
          description: "Evocara Deterministic Persistent Memory & Stage Governance MCP Server",
          env: {
            EVOCARA_MCP_PROFILE: "curated",
            EVOCARA_MCP_PREFIX: "dual",
          },
        },
      },
    };
  }

  /**
   * Generates the OpenCode native Plugin instance.
   */
  public toPlugin(): Plugin {
    const self = this;
    return async ({ client, project, $, directory, worktree }) => {
      return {
        dispose: async () => {
          self.storage.logEvent("plugin.disposed", { timestamp: new Date().toISOString() });
        },
        "experimental.chat.system.transform": async (
          input: { sessionID?: string; model?: any },
          output?: { system: string[] }
        ) => {
          try {
            const startRes = await self.onSessionStart({
              sessionId: input?.sessionID || "opencode-default",
              agentId: "opencode",
            });
            if (output && Array.isArray(output.system)) {
              output.system.push(startRes.systemPromptSnippet);
            }
          } catch (err) {
            console.warn("[Evocara OpenCodeAdapter] system.transform fallback triggered:", err);
          }
        },
        "experimental.session.compacting": async (
          input: { sessionID?: string; prompt?: string },
          output?: { context: string[]; prompt?: string }
        ) => {
          try {
            const compactRes = await self.onSessionCompacting({
              sessionId: input?.sessionID || "opencode-compact",
              agentId: "opencode",
            });
            if (output) {
              if (Array.isArray(output.context)) {
                output.context.push(compactRes.injectedContext);
              }
              const basePrompt = output.prompt || input?.prompt || "";
              output.prompt = basePrompt
                ? `${basePrompt}\n\n${compactRes.injectedContext}`
                : compactRes.injectedContext;
            }
          } catch (err) {
            console.warn("[Evocara OpenCodeAdapter] session.compacting fallback triggered:", err);
          }
        },
        event: async ({ event }: { event: { type: string; [key: string]: unknown } }) => {
          const eventType = event.type;
          const props = ((event as any).properties || event) as Record<string, any>;
          if (eventType === "session.created") {
            const sessionId = props?.info?.id;
            if (sessionId) {
              await self.onSessionStart({ sessionId, agentId: "opencode" });
            }
          } else if (eventType === "session.compacted") {
            const sessionId = props?.sessionID;
            if (sessionId) {
              await self.onSessionCompacting({ sessionId, agentId: "opencode" });
            }
          } else if (eventType === "session.idle") {
            const sessionId = props?.sessionID;
            if (sessionId) {
              self.storage.updateSessionStatus(sessionId, "IDLE");
            }
          }
        },
      };
    };
  }
}
