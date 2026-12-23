import type {
  ScopedContextPack,
  SessionCheckpoint,
  WorkstreamState,
  WorkstreamTaskStatus,
  WorkstreamTaskItem,
} from "../storage/types";

export type AgentEnvironment = "opencode" | "claude-code" | "cline" | "antigravity";

export type SupportLevel =
  | "SUPPORTED_AND_TESTED"
  | "SUPPORTED_WITH_LIMITATIONS"
  | "DESIGN_READY"
  | "BLOCKED";

export interface UntrustedMemoryWrapper {
  content: string;
  isSanitized: boolean;
  hadInjectionAttempt: boolean;
  injectionThreats: string[];
  taggedContent: string;
}

export interface SessionStartParams {
  sessionId: string;
  agentId?: string;
  maxTokens?: number;
}

export interface SessionStartResult {
  sessionId: string;
  agentId: string;
  projectName: string;
  rootDir: string;
  contextPack: ScopedContextPack;
  workstream: WorkstreamState;
  systemPromptSnippet: string;
}

export interface CompactingParams {
  sessionId: string;
  agentId?: string;
}

export interface CompactingResult {
  sessionId: string;
  checkpoint: SessionCheckpoint;
  handoffText: string;
  injectedContext: string;
}

export interface TaskEvidenceUpdateParams {
  taskId: string;
  evidence: string;
  summary?: string;
  status?: WorkstreamTaskStatus;
  agentId?: string;
}

export interface KnowledgeQueryParams {
  query: string;
  limit?: number;
  minScore?: number;
  category?: string;
}

export interface KnowledgeQueryResult {
  matches: Array<{
    id: string;
    topic: string;
    summary: string;
    category?: string;
    score?: number;
  }>;
  taggedPromptBlock: string;
}

export interface AdapterEnvironmentInfo {
  environment: AgentEnvironment;
  supportLevel: SupportLevel;
  description: string;
  integrationType: "lifecycle_plugin" | "mcp_stdio" | "cli" | "hybrid";
  limitations?: string[];
  notes?: string;
}

export interface AgentHarnessAdapter {
  readonly environment: AgentEnvironment;
  readonly supportLevel: SupportLevel;
  readonly rootDir: string;

  resolveProject(): { projectName: string; rootDir: string };
  onSessionStart(params: SessionStartParams): Promise<SessionStartResult>;
  onSessionCompacting(params: CompactingParams): Promise<CompactingResult>;
  recordKnowledge(
    entry: { topic: string; summary: string; category?: string; items?: any[] },
    agentId?: string,
    sessionId?: string
  ): Promise<any>;
  queryKnowledge(params: KnowledgeQueryParams): Promise<KnowledgeQueryResult>;
  updateTaskProgress(params: TaskEvidenceUpdateParams): Promise<WorkstreamState>;
  sanitizeUntrustedMemory(rawContent: string): UntrustedMemoryWrapper;
  generateHarnessConfig(): Record<string, any>;
}
