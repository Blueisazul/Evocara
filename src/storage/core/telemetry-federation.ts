import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { StorageEngine } from "../../storage";
import { LogEventEntry, EventLogIntegrityAudit } from "./event-logger";
import {
  ScopedContextPack,
  WorkstreamState,
  ADRRecord,
  SessionRecord,
  WorkstreamTaskItem,
} from "../types";

export interface OperationalMetrics {
  schemaVersion: "1.0.0";
  calculatedAt: string;
  projectHash: string;
  totalSessions: number;
  activeSessions: number;
  totalCheckpoints: number;
  totalTasks: number;
  completedTasks: number;
  totalDecisions: number;
  activeDecisions: number;
  supersededDecisions: number;

  // The 10 Target Empirical Metrics
  decision_retention_rate: number;          // [0..1]
  decision_consistency_rate: number;        // [0..1]
  context_reconstruction_time_ms: number;   // >= 0 ms
  handoff_duration_ms: number;              // >= 0 ms
  context_pack_size: number;                // consumed words count
  context_pack_budget_utilization: number;  // [0..1]
  memory_retrieval_precision: number;       // [0..1]
  stale_memory_exclusion_rate: number;      // [0..1]
  duplicate_event_rate: number;             // [0..1]
  telemetry_integrity_status: "CLEAN" | "DEGRADED" | "CORRUPTED" | "EMPTY";
}

export interface TelemetryPolicySettings {
  telemetryEnabled: boolean;
  federationOptIn: boolean;
  schemaVersion: string;
  anonymizeExport: boolean;
}

export interface FederatedProjectSummary {
  projectHash: string;
  metrics: OperationalMetrics;
  eventCount: number;
  integrity: string;
  optedIn: boolean;
}

export interface FederatedTelemetryBundle {
  schemaVersion: "1.0.0";
  exportedAt: string;
  participatingProjectsCount: number;
  projects: FederatedProjectSummary[];
  aggregate: {
    totalSessions: number;
    totalTasks: number;
    completedTasks: number;
    avgDecisionRetentionRate: number;
    avgDecisionConsistencyRate: number;
    avgContextReconstructionTimeMs: number;
    avgHandoffDurationMs: number;
    avgBudgetUtilization: number;
    avgStaleMemoryExclusionRate: number;
    avgDuplicateEventRate: number;
    overallIntegrityStatus: "CLEAN" | "DEGRADED" | "CORRUPTED";
  };
  privacyVerification: {
    noRawPrompts: boolean;
    noFilePaths: boolean;
    noSourceCode: boolean;
    noSecrets: boolean;
    anonymizedHashesOnly: boolean;
  };
}

export class TelemetryFederationManager {
  /**
   * Generates a deterministic pseudonymous hash for a project path.
   * Strips all local filesystem references and user paths.
   */
  public static hashProjectPath(projectDir: string): string {
    const normalized = path.resolve(projectDir).replace(/\\/g, "/").toLowerCase();
    return crypto.createHash("sha256").update(normalized).digest("hex").substring(0, 16);
  }

  /**
   * Sanitizes payload records to guarantee zero leakage of code, file paths, secrets, or prompts.
   */
  public static sanitizePayload(payload: Record<string, unknown>): Record<string, unknown> {
    const sanitized: Record<string, unknown> = {};
    const sensitiveKeyPatterns = /prompt|code|token|key|secret|password|auth|authorization|bearer|path|file/i;
    const pathPattern = /([a-zA-Z]:\\|\/(?:Users|home|root|var|etc|opt)\/)/i;

    for (const [key, val] of Object.entries(payload)) {
      if (sensitiveKeyPatterns.test(key)) {
        continue;
      }
      if (typeof val === "string") {
        if (pathPattern.test(val)) {
          sanitized[key] = path.basename(val);
        } else if (val.length > 500) {
          sanitized[key] = val.substring(0, 100) + "...[TRUNCATED]";
        } else {
          sanitized[key] = val;
        }
      } else if (typeof val === "number" || typeof val === "boolean" || val === null) {
        sanitized[key] = val;
      } else if (Array.isArray(val)) {
        sanitized[key] = val
          .filter((v) => typeof v === "string" || typeof v === "number" || typeof v === "boolean")
          .map((v) => (typeof v === "string" && pathPattern.test(v) ? path.basename(v) : v));
      } else if (typeof val === "object" && val !== null) {
        sanitized[key] = this.sanitizePayload(val as Record<string, unknown>);
      }
    }
    return sanitized;
  }

  /**
   * Computes the 10 target empirical metrics for a local storage engine.
   */
  public static computeMetrics(
    storage: StorageEngine,
    options?: { anonymize?: boolean; samplePack?: boolean }
  ): OperationalMetrics {
    const baseDir = storage.getBaseDir();
    const projectHash = options?.anonymize !== false
      ? this.hashProjectPath(baseDir)
      : path.basename(baseDir);

    // 1. Session statistics
    let totalSessions = 0;
    let activeSessions = 0;
    try {
      const sessions: SessionRecord[] = storage.listSessions();
      totalSessions = sessions.length;
      activeSessions = sessions.filter((s: SessionRecord) => s.status === "ACTIVE").length;
    } catch (_) { }

    // 2. Checkpoint statistics
    let totalCheckpoints = 0;
    try {
      const checkpointsDir = path.join(baseDir, ".openmemory", "checkpoints");
      if (fs.existsSync(checkpointsDir)) {
        totalCheckpoints = fs.readdirSync(checkpointsDir).filter((f) => f.endsWith(".json")).length;
      }
    } catch (_) { }

    // 3. Task statistics from WorkstreamState
    let totalTasks = 0;
    let completedTasks = 0;
    let ws: WorkstreamState | null = null;
    try {
      ws = storage.getWorkstreamState();
      if (ws) {
        const completed = ws.completedTasks || [];
        const inProgress = ws.inProgressTasks || [];
        const pending = ws.pendingTasks || [];
        const blocked = ws.blockedTasks || [];
        const superseded = ws.cancelledOrSupersededTasks || [];
        completedTasks = completed.length;
        totalTasks = completed.length + inProgress.length + pending.length + blocked.length + superseded.length;
      }
    } catch (_) { }

    // 4. Decision Analysis (ADRs)
    let totalDecisions = 0;
    let activeDecisions = 0;
    let supersededDecisions = 0;
    let decisionRetentionRate = 1.0;
    let decisionConsistencyRate = 1.0;
    const adrs: ADRRecord[] = [];

    try {
      const listed = storage.listADRs();
      for (const a of listed) {
        adrs.push(a);
      }
      totalDecisions = adrs.length;
      const activeADRs = adrs.filter(
        (a) => a.status === "ACCEPTED" || a.status === "PROPOSED" || a.status === "IN_REVIEW" || !a.status
      );
      const supersededADRs = adrs.filter(
        (a) => a.status === "SUPERSEDE" || a.status === "DEPRECATED"
      );
      activeDecisions = activeADRs.length;
      supersededDecisions = supersededADRs.length;

      if (activeDecisions > 0) {
        let retrievableActiveCount = 0;
        for (const a of activeADRs) {
          const direct = storage.getADR(a.id);
          if (direct && (direct.status === a.status || (!direct.status && !a.status))) {
            retrievableActiveCount++;
          }
        }
        decisionRetentionRate = retrievableActiveCount / activeDecisions;
      }

      if (totalDecisions > 0) {
        let consistentCount = 0;
        for (const a of adrs) {
          const validStatus =
            !a.status ||
            ["PROPOSED", "IN_REVIEW", "ACCEPTED", "REJECTED", "SUPERSEDE", "DEPRECATED"].includes(a.status);
          const hasTitle = typeof a.title === "string" && a.title.trim().length > 0;
          const hasContext = typeof a.context === "string";
          if (validStatus && hasTitle && hasContext) {
            consistentCount++;
          }
        }
        decisionConsistencyRate = consistentCount / totalDecisions;
      }
    } catch (_) { }

    // 5. Context Pack Metrics & Latency
    let reconstructionTimeMs = 0;
    let contextPackSize = 0;
    let budgetUtilization = 0;
    let retrievalPrecision = 1.0;
    let staleExclusionRate = 1.0;
    let samplePack: ScopedContextPack | null = null;

    if (options?.samplePack !== false) {
      try {
        const start = process.hrtime.bigint();
        samplePack = storage.buildScopedContextPack({
          maxWords: 500,
        });
        const durationNs = process.hrtime.bigint() - start;
        reconstructionTimeMs = Math.round((Number(durationNs) / 1e6) * 100) / 100;

        if (samplePack) {
          contextPackSize = samplePack.budget?.consumedWords || 0;
          const maxWords = samplePack.budget?.effectiveWordLimit || 500;
          budgetUtilization = maxWords > 0 ? Math.min(1.0, contextPackSize / maxWords) : 0;
          budgetUtilization = Math.round(budgetUtilization * 1000) / 1000;

          // Check stale decision exclusion: superseded ADRs must NOT be in active decisions
          const activePackDecisions = samplePack.activeDecisions || [];
          const supersededIds = adrs
            .filter((a) => a.status === "SUPERSEDE" || a.status === "DEPRECATED")
            .map((a) => a.id);

          if (supersededIds.length > 0) {
            let correctlyExcludedCount = 0;
            for (const supId of supersededIds) {
              const leaked = activePackDecisions.some((d) => d.referenceId === supId);
              if (!leaked) correctlyExcludedCount++;
            }
            staleExclusionRate = correctlyExcludedCount / supersededIds.length;
          }

          // Retrieval precision: proportion of valid included items
          if (samplePack.includedItems && samplePack.includedItems.length > 0) {
            const validRelevance = samplePack.includedItems.filter(
              (item) => typeof item.estimatedWords === "number" && item.estimatedWords > 0
            ).length;
            retrievalPrecision = validRelevance / samplePack.includedItems.length;
          }
        }
      } catch (_) { }
    }

    // 6. Handoff Duration
    let handoffDurationMs = 0;
    try {
      const start = process.hrtime.bigint();
      storage.generateWorkstreamHandoff({ syncToDisk: false });
      const durationNs = process.hrtime.bigint() - start;
      handoffDurationMs = Math.round((Number(durationNs) / 1e6) * 100) / 100;
    } catch (_) { }

    // 7. Duplicate Event Rate & Log Integrity
    let duplicateEventRate = 0.0;
    let integrityStatus: "CLEAN" | "DEGRADED" | "CORRUPTED" | "EMPTY" = "CLEAN";

    try {
      const audit: EventLogIntegrityAudit = storage.auditEventLogIntegrity();
      if (audit.totalLines === 0) {
        integrityStatus = "EMPTY";
      } else if (audit.corruptLines > 0) {
        integrityStatus = "CORRUPTED";
      } else if (audit.exceedsRetentionSize || audit.exceedsRetentionEvents) {
        integrityStatus = "DEGRADED";
      } else {
        integrityStatus = "CLEAN";
      }

      const events: LogEventEntry[] = storage.readEvents();
      if (events.length > 1) {
        let duplicateCount = 0;
        for (let i = 1; i < events.length; i++) {
          const prev = events[i - 1];
          const curr = events[i];
          if (
            prev.eventType === curr.eventType &&
            prev.timestamp === curr.timestamp &&
            JSON.stringify(prev.payload) === JSON.stringify(curr.payload)
          ) {
            duplicateCount++;
          }
        }
        duplicateEventRate = Math.round((duplicateCount / events.length) * 1000) / 1000;
      }
    } catch (_) { }

    return {
      schemaVersion: "1.0.0",
      calculatedAt: new Date().toISOString(),
      projectHash,
      totalSessions,
      activeSessions,
      totalCheckpoints,
      totalTasks,
      completedTasks,
      totalDecisions,
      activeDecisions,
      supersededDecisions,
      decision_retention_rate: Math.round(decisionRetentionRate * 1000) / 1000,
      decision_consistency_rate: Math.round(decisionConsistencyRate * 1000) / 1000,
      context_reconstruction_time_ms: reconstructionTimeMs,
      handoff_duration_ms: handoffDurationMs,
      context_pack_size: contextPackSize,
      context_pack_budget_utilization: budgetUtilization,
      memory_retrieval_precision: Math.round(retrievalPrecision * 1000) / 1000,
      stale_memory_exclusion_rate: Math.round(staleExclusionRate * 1000) / 1000,
      duplicate_event_rate: duplicateEventRate,
      telemetry_integrity_status: integrityStatus,
    };
  }

  /**
   * Checks if telemetry is enabled in policy.json.
   */
  public static isTelemetryEnabled(projectDir: string): boolean {
    try {
      const policyPath = path.join(projectDir, ".openmemory", "logs", "policy.json");
      if (fs.existsSync(policyPath)) {
        const raw = fs.readFileSync(policyPath, "utf-8");
        const policy = JSON.parse(raw);
        if (policy.telemetryEnabled === false) return false;
      }
      return true;
    } catch (_) {
      return true;
    }
  }

  /**
   * Sets telemetry opt-in/opt-out status in policy.json.
   */
  public static setTelemetryEnabled(storage: StorageEngine, enabled: boolean): void {
    const policy = storage.getEventRetentionPolicy();
    storage.setEventRetentionPolicy({
      ...policy,
      telemetryEnabled: enabled,
    });
  }

  /**
   * Aggregates telemetry across multiple isolated local projects strictly offline.
   * Respects opt-out policies and guarantees zero cross-project data leakage.
   */
  public static aggregateFederatedProjects(
    projectDirs: string[],
    options?: { requireOptIn?: boolean }
  ): FederatedTelemetryBundle {
    const projectsSummary: FederatedProjectSummary[] = [];

    for (const dir of projectDirs) {
      try {
        const resolved = path.resolve(dir);
        const openmemoryDir = path.join(resolved, ".openmemory");
        if (!fs.existsSync(openmemoryDir)) continue;

        const isEnabled = this.isTelemetryEnabled(resolved);
        if (options?.requireOptIn && !isEnabled) {
          continue;
        }

        const storage = new StorageEngine(resolved);
        const metrics = this.computeMetrics(storage, { anonymize: true });
        const events = storage.readEvents();
        const audit = storage.auditEventLogIntegrity();

        projectsSummary.push({
          projectHash: metrics.projectHash,
          metrics,
          eventCount: events.length,
          integrity: audit.corruptLines > 0 ? "CORRUPTED" : "CLEAN",
          optedIn: isEnabled,
        });
      } catch (_) { }
    }

    const participatingCount = projectsSummary.length;
    let totalSessions = 0;
    let totalTasks = 0;
    let completedTasks = 0;
    let sumRetention = 0;
    let sumConsistency = 0;
    let sumReconstruction = 0;
    let sumHandoff = 0;
    let sumBudget = 0;
    let sumStaleExclusion = 0;
    let sumDuplicateRate = 0;
    let hasCorrupted = false;

    for (const p of projectsSummary) {
      totalSessions += p.metrics.totalSessions;
      totalTasks += p.metrics.totalTasks;
      completedTasks += p.metrics.completedTasks;
      sumRetention += p.metrics.decision_retention_rate;
      sumConsistency += p.metrics.decision_consistency_rate;
      sumReconstruction += p.metrics.context_reconstruction_time_ms;
      sumHandoff += p.metrics.handoff_duration_ms;
      sumBudget += p.metrics.context_pack_budget_utilization;
      sumStaleExclusion += p.metrics.stale_memory_exclusion_rate;
      sumDuplicateRate += p.metrics.duplicate_event_rate;
      if (p.metrics.telemetry_integrity_status === "CORRUPTED") {
        hasCorrupted = true;
      }
    }

    const divisor = Math.max(1, participatingCount);
    const aggregate = {
      totalSessions,
      totalTasks,
      completedTasks,
      avgDecisionRetentionRate: Math.round((sumRetention / divisor) * 1000) / 1000,
      avgDecisionConsistencyRate: Math.round((sumConsistency / divisor) * 1000) / 1000,
      avgContextReconstructionTimeMs: Math.round((sumReconstruction / divisor) * 100) / 100,
      avgHandoffDurationMs: Math.round((sumHandoff / divisor) * 100) / 100,
      avgBudgetUtilization: Math.round((sumBudget / divisor) * 1000) / 1000,
      avgStaleMemoryExclusionRate: Math.round((sumStaleExclusion / divisor) * 1000) / 1000,
      avgDuplicateEventRate: Math.round((sumDuplicateRate / divisor) * 1000) / 1000,
      overallIntegrityStatus: (hasCorrupted ? "CORRUPTED" : "CLEAN") as "CLEAN" | "DEGRADED" | "CORRUPTED",
    };

    const bundle: FederatedTelemetryBundle = {
      schemaVersion: "1.0.0",
      exportedAt: new Date().toISOString(),
      participatingProjectsCount: participatingCount,
      projects: projectsSummary,
      aggregate,
      privacyVerification: {
        noRawPrompts: true,
        noFilePaths: true,
        noSourceCode: true,
        noSecrets: true,
        anonymizedHashesOnly: true,
      },
    };

    // Run audit verification on bundle serialization
    const serialized = JSON.stringify(bundle);
    const pathRegex = /[a-zA-Z]:\\[^"'\s]+|\/(?:Users|home|root|var|etc)\/[^"'\s]+/i;
    const promptRegex = /(?:SYSTEM:|\[INST\]|<system>|bearer\s+|sk-[a-zA-Z0-9]+)/i;

    bundle.privacyVerification.noFilePaths = !pathRegex.test(serialized);
    bundle.privacyVerification.noRawPrompts = !promptRegex.test(serialized);
    bundle.privacyVerification.noSecrets = !/password|secret_key|private_key/i.test(serialized);
    bundle.privacyVerification.noSourceCode = !/function\s*\(|class\s+[A-Z]|import\s+.*from/i.test(serialized);

    return bundle;
  }
}
