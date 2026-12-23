import * as crypto from "crypto";
import {
  CANONICAL_SESSION_CHECKPOINT_VERSION,
  SessionCheckpoint,
  SessionCheckpointReason,
  SessionCheckpointStatus,
  SessionCheckpointAudit,
  WorkstreamState,
  ScopedContextPack,
  ResumeSessionParams,
} from "../types";

/**
 * SessionCheckpointManager
 * Pure domain module for deterministic session checkpoints and pre-compaction verification (G42).
 * Operates without unmanaged I/O side effects; calculates signatures, builds snapshots,
 * and audits checkpoint integrity against canonical WorkstreamState.
 */
export class SessionCheckpointManager {
  /**
   * Deterministically canonicalizes a JavaScript value to stable JSON string
   * by recursively sorting object keys.
   */
  public static canonicalize(val: unknown): string {
    if (val === null || val === undefined) {
      return "null";
    }
    if (typeof val !== "object") {
      return JSON.stringify(val);
    }
    if (Array.isArray(val)) {
      return "[" + val.map(v => SessionCheckpointManager.canonicalize(v)).join(",") + "]";
    }
    const obj = val as Record<string, unknown>;
    const sortedKeys = Object.keys(obj).sort();
    const parts = sortedKeys.map(
      k => JSON.stringify(k) + ":" + SessionCheckpointManager.canonicalize(obj[k])
    );
    return "{" + parts.join(",") + "}";
  }

  /**
   * Calculates deterministic SHA-256 signature over checkpoint payload.
   */
  public static calculateSignature(checkpointData: Omit<SessionCheckpoint, "deterministicSignature">): string {
    // Clone without volatile or circular fields for signature calculation
    const payloadForSigning = {
      checkpointVersion: checkpointData.checkpointVersion,
      checkpointId: checkpointData.checkpointId,
      projectId: checkpointData.projectId,
      sessionId: checkpointData.sessionId,
      agentId: checkpointData.agentId,
      sequence: checkpointData.sequence,
      reason: checkpointData.reason,
      status: checkpointData.status,
      createdAt: checkpointData.createdAt,
      asOfSystemTime: checkpointData.asOfSystemTime,
      workstreamSummary: checkpointData.workstreamSummary,
      contextPack: {
        packVersion: checkpointData.contextPack.packVersion,
        status: checkpointData.contextPack.status,
        deterministicSignature: checkpointData.contextPack.deterministicSignature,
        targetTaskId: checkpointData.contextPack.targetTaskId,
        activeGoal: checkpointData.contextPack.activeGoal,
        consumedWords: checkpointData.contextPack.consumedWords,
        consumedTokensEstimated: checkpointData.contextPack.consumedTokensEstimated,
        withinBudget: checkpointData.contextPack.withinBudget,
        mandatoryExceededBudget: checkpointData.contextPack.mandatoryExceededBudget,
        assembledMarkdown: checkpointData.contextPack.assembledMarkdown,
      },
      warnings: [...(checkpointData.warnings || [])].sort(),
      error: checkpointData.error || null,
      metadata: {
        storageEngineVersion: checkpointData.metadata.storageEngineVersion,
        hashAlgorithm: checkpointData.metadata.hashAlgorithm,
      },
    };

    const canonicalJson = SessionCheckpointManager.canonicalize(payloadForSigning);
    return crypto.createHash("sha256").update(canonicalJson, "utf8").digest("hex");
  }

  /**
   * Verifies the deterministic SHA-256 integrity signature of a persisted checkpoint.
   */
  public static verifySignature(checkpoint: SessionCheckpoint): boolean {
    if (!checkpoint || typeof checkpoint !== "object") return false;
    if (!checkpoint.deterministicSignature || typeof checkpoint.deterministicSignature !== "string") {
      return false;
    }
    const calculated = SessionCheckpointManager.calculateSignature(checkpoint);
    return calculated === checkpoint.deterministicSignature;
  }

  /**
   * Formats stable checkpoint ID.
   */
  public static formatCheckpointId(sessionId: string, sequence: number, timestampIso: string): string {
    const epochMs = Date.parse(timestampIso) || Date.now();
    return `chk-${sessionId}-seq${sequence}-${epochMs}`;
  }

  /**
   * Formats standard checkpoint filename.
   */
  public static formatFilename(sessionId: string, sequence: number): string {
    return `checkpoint-${sessionId}-seq${sequence}.json`;
  }

  /**
   * Assembles a fully typed, signed SessionCheckpoint.
   */
  public static assembleCheckpoint(params: {
    projectId: string;
    sessionId: string;
    agentId: string;
    sequence: number;
    reason: SessionCheckpointReason;
    workstream: WorkstreamState;
    contextPack: ScopedContextPack;
    targetTaskId?: string;
    activeGoal?: string;
    warnings?: string[];
    error?: string;
    nowIso?: string;
    storageEngineVersion?: string;
  }): SessionCheckpoint {
    const now = params.nowIso || new Date().toISOString();
    const checkpointId = SessionCheckpointManager.formatCheckpointId(
      params.sessionId,
      params.sequence,
      now
    );

    // Evaluate generation status
    let status: SessionCheckpointStatus = "COMPLETE";
    const warnings: string[] = [...(params.warnings || [])];

    if (params.error) {
      status = "FAILED";
    } else if (
      params.contextPack.status === "PARTIAL_BUDGET_CONSTRAINED" ||
      params.workstream.operationalStatus === "UNINITIALIZED" ||
      params.workstream.operationalStatus === "DEGRADED"
    ) {
      status = "PARTIAL";
      if (params.contextPack.status === "PARTIAL_BUDGET_CONSTRAINED") {
        warnings.push("ContextPack was constrained by budget (PARTIAL_BUDGET_CONSTRAINED).");
      }
      if (params.workstream.operationalStatus === "UNINITIALIZED") {
        warnings.push("WorkstreamState is UNINITIALIZED; operational slice is empty.");
      }
    }

    const checkpointWithoutSig: Omit<SessionCheckpoint, "deterministicSignature"> = {
      checkpointVersion: CANONICAL_SESSION_CHECKPOINT_VERSION,
      checkpointId,
      projectId: params.projectId,
      sessionId: params.sessionId,
      agentId: params.agentId,
      sequence: params.sequence,
      reason: params.reason,
      status,
      createdAt: now,
      asOfSystemTime: now,
      workstreamSummary: {
        workstreamId: params.workstream.workstreamId,
        stateRevision: params.workstream.metadata?.stateRevision || 0,
        operationalStatus: params.workstream.operationalStatus,
        activeGoal: params.workstream.activeGoal,
        targetTaskId: params.targetTaskId || params.workstream.nextAction.targetTaskId || null,
        completedTasksCount: params.workstream.completedTasks.length,
        inProgressTasksCount: params.workstream.inProgressTasks.length,
        pendingTasksCount: params.workstream.pendingTasks.length,
        blockedTasksCount: params.workstream.blockedTasks.length,
        activeDecisionsCount: params.workstream.activeDecisions.length,
        openBlockersCount: params.workstream.blockers.length,
        nextAction: params.workstream.nextAction,
      },
      contextPack: {
        packVersion: params.contextPack.packVersion,
        status: params.contextPack.status,
        deterministicSignature: params.contextPack.metadata.deterministicSignature,
        targetTaskId: params.contextPack.scopeTarget.targetTaskId,
        activeGoal: params.contextPack.scopeTarget.activeGoal,
        consumedWords: params.contextPack.budget.consumedWords,
        consumedTokensEstimated: params.contextPack.budget.consumedTokensEstimated,
        withinBudget: params.contextPack.budget.withinBudget,
        mandatoryExceededBudget: params.contextPack.budget.mandatoryExceededBudget,
        assembledMarkdown: params.contextPack.assembledMarkdown,
      },
      warnings,
      error: params.error,
      metadata: {
        storageEngineVersion: params.storageEngineVersion || "0.4.0",
        hashAlgorithm: "SHA-256",
      },
    };

    const deterministicSignature = SessionCheckpointManager.calculateSignature(checkpointWithoutSig);

    return {
      ...checkpointWithoutSig,
      deterministicSignature,
    };
  }

  /**
   * Audits a persisted checkpoint against canonical WorkstreamState.
   */
  public static auditCheckpoint(
    checkpoint: SessionCheckpoint,
    canonicalRevision: number
  ): SessionCheckpointAudit {
    const issues: string[] = [];
    let isValid = true;
    let isCorrupted = false;
    let signatureMatches = false;

    if (!checkpoint || typeof checkpoint !== "object") {
      return {
        checkpointId: "unknown",
        sessionId: "unknown",
        isValid: false,
        signatureMatches: false,
        isCorrupted: true,
        isStale: false,
        canonicalStateRevision: canonicalRevision,
        checkpointStateRevision: 0,
        issues: ["Checkpoint payload is not an object."],
      };
    }

    if (checkpoint.checkpointVersion !== CANONICAL_SESSION_CHECKPOINT_VERSION) {
      issues.push(
        `Unsupported checkpoint version ${checkpoint.checkpointVersion} (canonical: ${CANONICAL_SESSION_CHECKPOINT_VERSION}).`
      );
      isValid = false;
    }

    try {
      signatureMatches = SessionCheckpointManager.verifySignature(checkpoint);
      if (!signatureMatches) {
        issues.push("Deterministic SHA-256 signature mismatch: checkpoint payload has been modified or corrupted.");
        isValid = false;
        isCorrupted = true;
      }
    } catch (err) {
      signatureMatches = false;
      isValid = false;
      isCorrupted = true;
      issues.push(`Error verifying signature: ${(err as Error).message}`);
    }

    const chkRev = checkpoint.workstreamSummary?.stateRevision ?? 0;
    const isStale = canonicalRevision > chkRev;
    if (isStale) {
      issues.push(
        `Checkpoint is stale: canonical state revision (${canonicalRevision}) is newer than checkpoint revision (${chkRev}).`
      );
    }

    return {
      checkpointId: checkpoint.checkpointId,
      sessionId: checkpoint.sessionId,
      isValid,
      signatureMatches,
      isCorrupted,
      isStale,
      canonicalStateRevision: canonicalRevision,
      checkpointStateRevision: chkRev,
      issues,
    };
  }

  /**
   * Resolves authority and discrepancy between canonical WorkstreamState and checkpoint upon session resumption.
   * Policy: Canonical WorkstreamState is ALWAYS the authoritative source of truth for active execution.
   */
  public static resolveResumption(
    canonicalWorkstream: WorkstreamState,
    checkpoint: SessionCheckpoint | null,
    params?: ResumeSessionParams
  ): {
    resolvedBy: "CANONICAL_WORKSTREAM_AUTHORITY" | "CHECKPOINT_MATCH" | "UNINITIALIZED";
    canonicalRevision: number;
    checkpointRevision: number;
    explanation: string;
    shouldRebuildContextPack: boolean;
  } {
    const canonicalRev = canonicalWorkstream.metadata?.stateRevision || 0;

    if (!checkpoint) {
      return {
        resolvedBy: "UNINITIALIZED",
        canonicalRevision: canonicalRev,
        checkpointRevision: 0,
        explanation: "No prior checkpoint found for session. Assembling context directly from canonical WorkstreamState.",
        shouldRebuildContextPack: true,
      };
    }

    const chkRev = checkpoint.workstreamSummary?.stateRevision ?? 0;

    if (canonicalRev > chkRev) {
      return {
        resolvedBy: "CANONICAL_WORKSTREAM_AUTHORITY",
        canonicalRevision: canonicalRev,
        checkpointRevision: chkRev,
        explanation: `Canonical WorkstreamState is authoritative (canonical revision ${canonicalRev} > checkpoint revision ${chkRev}). Workstream state evolved after checkpoint; rebuilding context pack from live canonical state.`,
        shouldRebuildContextPack: true,
      };
    }

    if (params?.rebuildContextPackIfStale) {
      return {
        resolvedBy: "CHECKPOINT_MATCH",
        canonicalRevision: canonicalRev,
        checkpointRevision: chkRev,
        explanation: `Checkpoint matches canonical revision (${canonicalRev}), but client explicitly requested fresh rebuild.`,
        shouldRebuildContextPack: true,
      };
    }

    return {
      resolvedBy: "CHECKPOINT_MATCH",
      canonicalRevision: canonicalRev,
      checkpointRevision: chkRev,
      explanation: `Checkpoint revision matches canonical WorkstreamState (${canonicalRev}). Reusing verified persisted ScopedContextPack.`,
      shouldRebuildContextPack: false,
    };
  }
}
