/**
 * Context Budget Auto-Tuner (Hito G50)
 *
 * Lightweight, deterministic, explainable, and configurable policy layer to tune
 * context budget for ScopedContextPack based on client context window, task priority,
 * active blockers, decisions, and historical utilization.
 *
 * Principles:
 * - 100% Deterministic: Zero randomness, identical inputs yield identical allocations.
 * - Explainable: Detailed reasoning trace for telemetry, debugging, and auditing.
 * - Fail-Closed: Strictly respects bounds, preserves priority floors during critical tasks.
 * - Local-First: Zero external dependencies or network calls.
 */

import { ContextBudgetMode } from "../types";

export type TuningMode = "CONSERVATIVE" | "BALANCED" | "AGGRESSIVE";

export interface AutoTunerConfig {
  defaultClientContextWindow?: number;
  instructionReserveTokens?: number;
  outputReserveTokens?: number;
  minBudgetWords?: number;
  maxBudgetWords?: number;
  minBudgetTokens?: number;
  maxBudgetTokens?: number;
  priorityFloorWords?: number;
  priorityFloorTokens?: number;
  tuningMode?: TuningMode;
}

export interface TuningSignals {
  clientContextWindow?: number;
  requestedMaxWords?: number;
  requestedMaxTokens?: number;
  taskPriority?: 1 | 2 | 3; // 1 = High, 2 = Medium, 3 = Low
  activeBlockersCount?: number;
  activeDecisionsCount?: number;
  pendingTasksCount?: number;
  historicalUtilizationRatio?: number; // [0.0 .. 1.0]
  agentRole?: string;
  tuningMode?: TuningMode;
}

export interface TunedBudgetResult {
  effectiveWordLimit: number;
  effectiveTokenLimit: number;
  budgetMode: ContextBudgetMode;
  originalBudget: {
    maxWords?: number;
    maxTokens?: number;
  };
  isDegraded: boolean;
  degradationReason?: string;
  tuningMode: TuningMode;
  allocations: {
    clientContextWindow: number;
    instructionReserveTokens: number;
    outputReserveTokens: number;
    availableContextTokens: number;
    allocatedMemoryTokens: number;
    allocatedMemoryWords: number;
    headroomTokens: number;
  };
  signalsSummary: {
    taskPriority: number;
    activeBlockers: number;
    activeDecisions: number;
    pendingTasks: number;
    historicalRatio?: number;
  };
  reasoning: string[];
}

export const DEFAULT_AUTOTUNER_CONFIG: Required<AutoTunerConfig> = {
  defaultClientContextWindow: 8192,
  instructionReserveTokens: 500,
  outputReserveTokens: 1000,
  minBudgetWords: 50,
  maxBudgetWords: 2500,
  minBudgetTokens: 65,
  maxBudgetTokens: 3500,
  priorityFloorWords: 150,
  priorityFloorTokens: 200,
  tuningMode: "BALANCED",
};

export class ContextBudgetAutoTuner {
  private readonly config: Required<AutoTunerConfig>;

  constructor(config?: AutoTunerConfig) {
    this.config = {
      defaultClientContextWindow:
        config?.defaultClientContextWindow ?? DEFAULT_AUTOTUNER_CONFIG.defaultClientContextWindow,
      instructionReserveTokens:
        config?.instructionReserveTokens ?? DEFAULT_AUTOTUNER_CONFIG.instructionReserveTokens,
      outputReserveTokens:
        config?.outputReserveTokens ?? DEFAULT_AUTOTUNER_CONFIG.outputReserveTokens,
      minBudgetWords:
        config?.minBudgetWords ?? DEFAULT_AUTOTUNER_CONFIG.minBudgetWords,
      maxBudgetWords:
        config?.maxBudgetWords ?? DEFAULT_AUTOTUNER_CONFIG.maxBudgetWords,
      minBudgetTokens:
        config?.minBudgetTokens ?? DEFAULT_AUTOTUNER_CONFIG.minBudgetTokens,
      maxBudgetTokens:
        config?.maxBudgetTokens ?? DEFAULT_AUTOTUNER_CONFIG.maxBudgetTokens,
      priorityFloorWords:
        config?.priorityFloorWords ?? DEFAULT_AUTOTUNER_CONFIG.priorityFloorWords,
      priorityFloorTokens:
        config?.priorityFloorTokens ?? DEFAULT_AUTOTUNER_CONFIG.priorityFloorTokens,
      tuningMode:
        config?.tuningMode ?? DEFAULT_AUTOTUNER_CONFIG.tuningMode,
    };
  }

  /**
   * Deterministic conversion from tokens to words using 1.35 heuristic ratio.
   */
  public static tokensToWords(tokens: number): number {
    return Math.max(1, Math.floor(tokens / 1.35));
  }

  /**
   * Deterministic conversion from words to tokens using 1.35 heuristic ratio.
   */
  public static wordsToTokens(words: number): number {
    return Math.max(1, Math.ceil(words * 1.35));
  }

  /**
   * Tune memory budget based on explicit signals and configuration.
   */
  public tuneBudget(signals?: TuningSignals): TunedBudgetResult {
    const reasoning: string[] = [];
    const mode: TuningMode = signals?.tuningMode || this.config.tuningMode;
    reasoning.push(`Selected tuning mode: ${mode}`);

    const contextWindow =
      signals?.clientContextWindow && signals.clientContextWindow > 0
        ? signals.clientContextWindow
        : this.config.defaultClientContextWindow;
    reasoning.push(`Client context window: ${contextWindow} tokens`);

    const instructionReserve = this.config.instructionReserveTokens;
    const outputReserve = this.config.outputReserveTokens;
    reasoning.push(
      `Deducted reserves: instructions=${instructionReserve} tokens, output=${outputReserve} tokens (total reserves=${
        instructionReserve + outputReserve
      } tokens)`
    );

    const availableTokens = contextWindow - instructionReserve - outputReserve;
    let isDegraded = false;
    let degradationReason: string | undefined;

    if (availableTokens <= 0) {
      isDegraded = true;
      degradationReason = `Context window (${contextWindow}) exhausted by instruction (${instructionReserve}) and output (${outputReserve}) reserves.`;
      reasoning.push(`DEGRADED: ${degradationReason}`);
    }

    // Baseline memory fraction based on tuning mode
    let targetFraction: number;
    switch (mode) {
      case "CONSERVATIVE":
        targetFraction = 0.4;
        break;
      case "AGGRESSIVE":
        targetFraction = 0.85;
        break;
      case "BALANCED":
      default:
        targetFraction = 0.65;
        break;
    }
    reasoning.push(`Base allocation fraction: ${(targetFraction * 100).toFixed(0)}%`);

    // Priority adjustments
    const priority = signals?.taskPriority ?? 2;
    let priorityMultiplier = 1.0;
    if (priority === 1) {
      priorityMultiplier = 1.3;
      reasoning.push("High priority task (P1): +30% budget allocation headroom");
    } else if (priority === 3) {
      priorityMultiplier = 0.85;
      reasoning.push("Low priority task (P3): -15% budget allocation damping");
    }

    // Historical utilization adaptation
    let utilizationMultiplier = 1.0;
    if (
      signals?.historicalUtilizationRatio !== undefined &&
      Number.isFinite(signals.historicalUtilizationRatio) &&
      signals.historicalUtilizationRatio > 0
    ) {
      const hist = Math.min(1.0, Math.max(0.1, signals.historicalUtilizationRatio));
      // Adaptive blend: damp by up to 20% if historically underutilized (<50%), or boost by up to 15% if saturated (>80%)
      if (hist < 0.5) {
        utilizationMultiplier = 0.85;
        reasoning.push(
          `Historical utilization low (${(hist * 100).toFixed(1)}%): damping budget by 15%`
        );
      } else if (hist > 0.8) {
        utilizationMultiplier = 1.15;
        reasoning.push(
          `Historical utilization high (${(hist * 100).toFixed(1)}%): boosting budget by 15%`
        );
      }
    }

    // Compute raw allocated tokens from available window
    let allocatedTokens = isDegraded
      ? this.config.priorityFloorTokens
      : Math.floor(availableTokens * targetFraction * priorityMultiplier * utilizationMultiplier);

    // Enforce priority floor if critical blockers or decisions exist
    const blockers = signals?.activeBlockersCount ?? 0;
    const decisions = signals?.activeDecisionsCount ?? 0;
    const tasks = signals?.pendingTasksCount ?? 0;

    const hasCriticalContext = priority === 1 || blockers > 0 || decisions > 0;
    if (hasCriticalContext) {
      if (allocatedTokens < this.config.priorityFloorTokens) {
        reasoning.push(
          `Critical context protection active (blockers=${blockers}, decisions=${decisions}, priority=${priority}): enforcing floor of ${this.config.priorityFloorTokens} tokens`
        );
        allocatedTokens = this.config.priorityFloorTokens;
      }
    }

    // Clamp by global bounds
    const minTokens = this.config.minBudgetTokens;
    const maxTokens = this.config.maxBudgetTokens;
    allocatedTokens = Math.max(minTokens, Math.min(maxTokens, allocatedTokens));

    // Convert to words
    let allocatedWords = ContextBudgetAutoTuner.tokensToWords(allocatedTokens);
    if (hasCriticalContext && allocatedWords < this.config.priorityFloorWords) {
      allocatedWords = this.config.priorityFloorWords;
      allocatedTokens = ContextBudgetAutoTuner.wordsToTokens(allocatedWords);
    }
    allocatedWords = Math.max(
      this.config.minBudgetWords,
      Math.min(this.config.maxBudgetWords, allocatedWords)
    );

    // Respect explicit client requested limits fail-closed
    let budgetMode: ContextBudgetMode = "WORDS_AND_TOKENS";
    const reqWords = signals?.requestedMaxWords;
    const reqTokens = signals?.requestedMaxTokens;

    if (reqWords !== undefined && reqWords !== null && reqWords > 0) {
      if (reqWords < allocatedWords) {
        reasoning.push(
          `Capped by client requested maxWords (${reqWords} < ${allocatedWords})`
        );
        allocatedWords = reqWords;
        allocatedTokens = Math.min(allocatedTokens, ContextBudgetAutoTuner.wordsToTokens(reqWords));
      }
    }

    if (reqTokens !== undefined && reqTokens !== null && reqTokens > 0) {
      if (reqTokens < allocatedTokens) {
        reasoning.push(
          `Capped by client requested maxTokens (${reqTokens} < ${allocatedTokens})`
        );
        allocatedTokens = reqTokens;
        allocatedWords = Math.min(allocatedWords, ContextBudgetAutoTuner.tokensToWords(reqTokens));
      }
    }

    if (reqWords && !reqTokens) {
      budgetMode = "WORDS";
    } else if (reqTokens && !reqWords) {
      budgetMode = "TOKENS";
    } else {
      budgetMode = "WORDS_AND_TOKENS";
    }

    const headroomTokens = Math.max(0, availableTokens - allocatedTokens);
    reasoning.push(
      `Final tuned budget: ${allocatedWords} words (~${allocatedTokens} tokens), mode=${budgetMode}, headroom=${headroomTokens} tokens`
    );

    return {
      effectiveWordLimit: allocatedWords,
      effectiveTokenLimit: allocatedTokens,
      budgetMode,
      originalBudget: {
        maxWords: reqWords,
        maxTokens: reqTokens,
      },
      isDegraded,
      degradationReason,
      tuningMode: mode,
      allocations: {
        clientContextWindow: contextWindow,
        instructionReserveTokens: instructionReserve,
        outputReserveTokens: outputReserve,
        availableContextTokens: Math.max(0, availableTokens),
        allocatedMemoryTokens: allocatedTokens,
        allocatedMemoryWords: allocatedWords,
        headroomTokens,
      },
      signalsSummary: {
        taskPriority: priority,
        activeBlockers: blockers,
        activeDecisions: decisions,
        pendingTasks: tasks,
        historicalRatio: signals?.historicalUtilizationRatio,
      },
      reasoning,
    };
  }
}

