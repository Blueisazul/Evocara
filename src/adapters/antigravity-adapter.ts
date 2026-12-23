import * as path from "path";
import { StorageEngine } from "../storage";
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

/**
 * Antigravity Adapter (G48)
 *
 * Native integration with Google Antigravity agentic runtime:
 * - Subagent, session, and background task context persistence.
 * - Integration via MCP stdio tools, CLI dual aliases, and programmatic SDK.
 * - Support level: SUPPORTED_AND_TESTED.
 */
export class AntigravityAdapter implements AgentHarnessAdapter {
  public readonly environment: AgentEnvironment = "antigravity";
  public readonly supportLevel: SupportLevel = "SUPPORTED_AND_TESTED";
  public readonly rootDir: string;
  private readonly storage: StorageEngine;

  constructor(rootDir?: string) {
    this.rootDir = path.resolve(rootDir || process.cwd());
    this.storage = new StorageEngine(this.rootDir);
    this.storage.ensureStorageStructure();
  }

  public resolveProject(): { projectName: string; rootDir: string } {
    return { projectName: this.storage.deriveProjectName(), rootDir: this.rootDir };
  }

  public async onSessionStart(params: SessionStartParams): Promise<SessionStartResult> {
    const agentId = params.agentId || "antigravity-agent";
    const sessionId = params.sessionId;

    this.storage.registerSession({
      id: sessionId,
      agentId,
      status: "ACTIVE",
    });

    const workstream = this.storage.getWorkstreamState();
    const contextPack = this.storage.buildScopedContextPack({
      activeGoal: workstream.activeGoal || undefined,
      maxTokens: params.maxTokens || 2048,
    });

    const handoff = this.storage.getOrInitHandoff();
    const allTasksCount =
      workstream.pendingTasks.length +
      workstream.inProgressTasks.length +
      workstream.completedTasks.length;

    const systemPromptSnippet = [
      `=== Evocara Persistent Layer for Antigravity ===`,
      `Project: ${this.resolveProject().projectName}`,
      `Active Goal: ${workstream.activeGoal || "None"}`,
      `Operational Status: ${workstream.operationalStatus}`,
      `Workstream Tasks Count: ${allTasksCount}`,
      `\nActive Handoff:\n${handoff}`,
    ].join("\n");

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
    const agentId = params.agentId || "antigravity-agent";
    const sessionId = params.sessionId;

    const compactionRes = this.storage.compactSession({
      sessionId,
      agentId,
    });

    const handoffText = this.storage.getOrInitHandoff();
    const injectedContext = `[Evocara Antigravity Checkpoint] ID: ${compactionRes.checkpoint.checkpointId}\n${handoffText}`;

    return {
      sessionId,
      checkpoint: compactionRes.checkpoint,
      handoffText,
      injectedContext,
    };
  }

  public async recordKnowledge(
    entry: { topic: string; summary: string; category?: string; items?: any[] },
    agentId: string = "antigravity-agent",
    sessionId: string = "sess-antigravity-default"
  ): Promise<any> {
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
      classification: "ANTIGRAVITY_KNOWLEDGE_QUERY",
    }).taggedContent;

    return {
      matches: formattedMatches,
      taggedPromptBlock: taggedBlock,
    };
  }

  public async updateTaskProgress(params: TaskEvidenceUpdateParams): Promise<WorkstreamState> {
    const agentId = params.agentId || "antigravity-agent";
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

    return updated;
  }

  public sanitizeUntrustedMemory(
    rawContent: string,
    options?: { classification?: string }
  ): UntrustedMemoryWrapper {
    return sanitizeUntrustedMemory(rawContent, options);
  }

  public generateHarnessConfig(): Record<string, any> {
    return {
      mcpServers: {
        evocara: {
          command: "node",
          args: [path.join(this.rootDir, "node_modules", "evocara", "dist", "mcp.js")],
          description: "Evocara Local Persistent Memory for Antigravity Agents",
        },
      },
      cli: {
        bin: "evocara",
        dualAlias: "openmemory",
      },
    };
  }
}
