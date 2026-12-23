import {
  ADRRecord,
  CANONICAL_WORKSTREAM_CONTRACT_VERSION,
  EpistemicStatus,
  getEpistemicStatus,
  KnowledgeItem,
  KnowledgeRelation,
  PersistedWorkstreamData,
  ProjectState,
  ResearchRecord,
  TMSAnalysisResult,
  WorkstreamAcceptanceCriterion,
  WorkstreamBlocker,
  WorkstreamDecisionReferenceInput,
  WorkstreamDiagnosticIssue,
  WorkstreamInitParams,
  WorkstreamIntegrityAudit,
  WorkstreamNextAction,
  WorkstreamOperationalStatus,
  WorkstreamResolvedDecision,
  WorkstreamState,
  WorkstreamTaskItem,
  WorkstreamTaskStatus,
  WorkstreamUpdateParams,
} from "../types";

export class WorkstreamContractManager {
  /**
   * Validate that an evidence reference string is non-empty and verifiable (Invariant 3)
   */
  public hasValidEvidence(evidenceReference?: unknown): evidenceReference is string {
    return (
      typeof evidenceReference === "string" &&
      evidenceReference.trim().length >= 3
    );
  }

  /**
   * Enforce project boundary isolation fail-closed (Invariant 2)
   */
  public validateProjectIsolation(
    canonicalProjectId: string,
    requestedProjectId?: string
  ): void {
    if (
      requestedProjectId !== undefined &&
      requestedProjectId !== null &&
      String(requestedProjectId).trim().length > 0
    ) {
      const reqNorm = String(requestedProjectId).trim().toLowerCase();
      const canNorm = String(canonicalProjectId).trim().toLowerCase();
      if (reqNorm !== canNorm) {
        throw new Error(
          `[Evocara Workstream Security] Project isolation violation: requested projectId '${requestedProjectId}' does not match bound project '${canonicalProjectId}'. Cross-project access is denied fail-closed.`
        );
      }
    }
  }

  /**
   * Detect cycles in WorkstreamTaskItem dependency graph using deterministic DFS
   */
  public detectTaskCycles(tasks: WorkstreamTaskItem[]): {
    hasCycle: boolean;
    cyclePath?: string[];
    cyclicTaskIds: string[];
  } {
    const taskMap = new Map<string, WorkstreamTaskItem>();
    for (const t of tasks) {
      if (t && typeof t.id === "string") {
        taskMap.set(t.id, t);
      }
    }

    const adjacency = new Map<string, string[]>();
    for (const t of tasks) {
      if (!t || typeof t.id !== "string") continue;
      const deps = Array.isArray(t.dependsOn)
        ? t.dependsOn.filter((depId) => taskMap.has(depId))
        : [];
      adjacency.set(t.id, deps);
    }

    const visited = new Map<string, number>();
    for (const id of taskMap.keys()) {
      visited.set(id, 0);
    }

    const stack: string[] = [];
    const cyclicIds = new Set<string>();
    let firstCyclePath: string[] | undefined;

    const dfs = (nodeId: string) => {
      visited.set(nodeId, 1);
      stack.push(nodeId);

      const neighbors = adjacency.get(nodeId) || [];
      for (const depId of neighbors) {
        const st = visited.get(depId) || 0;
        if (st === 1) {
          const idx = stack.indexOf(depId);
          if (idx !== -1) {
            const path = stack.slice(idx).concat(depId);
            if (!firstCyclePath) {
              firstCyclePath = path;
            }
            for (const cId of path) {
              cyclicIds.add(cId);
            }
          }
        } else if (st === 0) {
          dfs(depId);
        }
      }

      stack.pop();
      visited.set(nodeId, 2);
    };

    for (const id of taskMap.keys()) {
      if (visited.get(id) === 0) {
        dfs(id);
      }
    }

    return {
      hasCycle: cyclicIds.size > 0,
      cyclePath: firstCyclePath,
      cyclicTaskIds: Array.from(cyclicIds),
    };
  }

  /**
   * Initialize or update PersistedWorkstreamData deterministically and idempotently
   */
  public applyWorkstreamMutation(params: {
    currentState: ProjectState;
    canonicalProjectId: string;
    updates: WorkstreamUpdateParams;
    agentId: string;
    sessionId?: string;
    isInit?: boolean;
  }): PersistedWorkstreamData {
    const { currentState, canonicalProjectId, updates, agentId, sessionId, isInit } = params;

    if (!agentId || typeof agentId !== "string" || agentId.trim().length === 0) {
      throw new Error("Workstream mutation rejected: non-empty agentId is required.");
    }

    this.validateProjectIsolation(canonicalProjectId, updates.projectId);

    const existingRaw: any = currentState.workstream;

    // Invariant 9: Fail-closed if existing persisted workstream has an unknown/unsupported future version
    if (
      existingRaw &&
      typeof existingRaw === "object" &&
      existingRaw.contractVersion !== undefined &&
      existingRaw.contractVersion !== CANONICAL_WORKSTREAM_CONTRACT_VERSION &&
      !isInit
    ) {
      throw new Error(
        `Workstream mutation rejected (Invariant 9): persisted contractVersion '${existingRaw.contractVersion}' is not supported by canonical contractVersion '${CANONICAL_WORKSTREAM_CONTRACT_VERSION}'. Re-initialize explicitly to overwrite.`
      );
    }

    const now = new Date().toISOString();

    const base: PersistedWorkstreamData =
      existingRaw &&
        typeof existingRaw === "object" &&
        existingRaw.contractVersion === CANONICAL_WORKSTREAM_CONTRACT_VERSION &&
        !isInit
        ? JSON.parse(JSON.stringify(existingRaw))
        : {
          contractVersion: CANONICAL_WORKSTREAM_CONTRACT_VERSION,
          workstreamId:
            updates.workstreamId && updates.workstreamId.trim().length > 0
              ? updates.workstreamId.trim()
              : `ws-${canonicalProjectId.toLowerCase().replace(/[^a-z0-9-_]/g, "-")}`,
          projectId: canonicalProjectId,
          activeGoal: null,
          acceptanceCriteria: [],
          tasks: [],
          blockers: [],
          decisionRefs: [],
          explicitNextAction: null,
          createdAt: now,
          updatedAt: now,
          lastUpdatedByAgentId: agentId.trim(),
          lastUpdatedInSessionId: sessionId,
          stateRevision: 0,
        };

    const getSemanticSignature = (data: PersistedWorkstreamData) =>
      JSON.stringify({
        workstreamId: data.workstreamId,
        projectId: data.projectId,
        activeGoal: data.activeGoal,
        acceptanceCriteria: data.acceptanceCriteria.map((c) => ({
          id: c.id,
          description: c.description,
          satisfied: c.satisfied,
          evidenceReference: c.evidenceReference,
        })),
        tasks: data.tasks.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          status: t.status,
          dependsOn: t.dependsOn,
          assignedAgentId: t.assignedAgentId,
          evidenceReference: t.evidenceReference,
          completionSummary: t.completionSummary,
          blockerReason: t.blockerReason,
          supersededByTaskId: t.supersededByTaskId,
          cancellationReason: t.cancellationReason,
        })),
        blockers: data.blockers.map((b) => ({
          id: b.id,
          description: b.description,
          severity: b.severity,
          status: b.status,
          affectedTaskIds: b.affectedTaskIds,
          resolutionSummary: b.resolutionSummary,
          evidenceReference: b.evidenceReference,
        })),
        decisionRefs: data.decisionRefs.map((d) => ({
          referenceId: d.referenceId,
          sourceType: d.sourceType,
          researchId: d.researchId,
          rationaleOverride: d.rationaleOverride,
        })),
        explicitNextAction: data.explicitNextAction || null,
      });

    const hadExistingValid =
      Boolean(existingRaw) &&
      typeof existingRaw === "object" &&
      existingRaw.contractVersion === CANONICAL_WORKSTREAM_CONTRACT_VERSION &&
      !isInit;
    const beforeSignature = hadExistingValid ? getSemanticSignature(base) : "";

    if (updates.workstreamId && updates.workstreamId.trim().length > 0) {
      base.workstreamId = updates.workstreamId.trim();
    }

    if (updates.activeGoal !== undefined) {
      base.activeGoal =
        updates.activeGoal === null || updates.activeGoal.trim().length === 0
          ? null
          : updates.activeGoal.trim();
    }

    // 1. Acceptance Criteria (Idempotent upsert by id or normalized description - Invariant 7)
    if (Array.isArray(updates.acceptanceCriteria)) {
      for (const critInput of updates.acceptanceCriteria) {
        if (!critInput || typeof critInput.description !== "string" || !critInput.description.trim()) {
          throw new Error("Workstream mutation rejected: acceptance criterion description must be a non-empty string.");
        }
        const descTrimmed = critInput.description.trim();
        const isSatisfied = Boolean(critInput.satisfied);

        if (isSatisfied && !this.hasValidEvidence(critInput.evidenceReference)) {
          throw new Error(
            `Workstream Contract Invariant Violation (Invariant 3): Acceptance criterion '${critInput.id || descTrimmed}' cannot be marked satisfied without a verifiable evidenceReference (min 3 characters).`
          );
        }

        const existingCrit = base.acceptanceCriteria.find(
          (c) =>
            (critInput.id && c.id === critInput.id) ||
            c.description.trim().toLowerCase() === descTrimmed.toLowerCase()
        );

        if (existingCrit) {
          existingCrit.description = descTrimmed;
          existingCrit.satisfied = isSatisfied;
          if (critInput.evidenceReference !== undefined) {
            existingCrit.evidenceReference = critInput.evidenceReference.trim();
          }
          if (isSatisfied) {
            existingCrit.verifiedAt = existingCrit.verifiedAt || now;
            existingCrit.verifiedByAgentId = agentId.trim();
            existingCrit.verifiedInSessionId = sessionId;
          }
        } else {
          const newId =
            critInput.id && critInput.id.trim().length > 0
              ? critInput.id.trim()
              : `AC-${String(base.acceptanceCriteria.length + 1).padStart(2, "0")}`;
          base.acceptanceCriteria.push({
            id: newId,
            description: descTrimmed,
            satisfied: isSatisfied,
            evidenceReference: critInput.evidenceReference ? critInput.evidenceReference.trim() : undefined,
            verifiedAt: isSatisfied ? now : undefined,
            verifiedByAgentId: isSatisfied ? agentId.trim() : undefined,
            verifiedInSessionId: isSatisfied ? sessionId : undefined,
          });
        }
      }
    }

    // 2. Tasks (Idempotent upsert by id or normalized title - Invariant 7, plus Invariant 3 completion guard)
    if (Array.isArray(updates.tasks)) {
      for (const taskInput of updates.tasks) {
        if (!taskInput || typeof taskInput.title !== "string" || !taskInput.title.trim()) {
          throw new Error("Workstream mutation rejected: task title must be a non-empty string.");
        }
        const titleTrimmed = taskInput.title.trim();
        const targetStatus: WorkstreamTaskStatus = taskInput.status || "PENDING";
        const validStatuses: WorkstreamTaskStatus[] = [
          "PENDING",
          "IN_PROGRESS",
          "COMPLETED",
          "BLOCKED",
          "CANCELLED",
          "SUPERSEDED",
        ];
        if (!validStatuses.includes(targetStatus)) {
          throw new Error(`Workstream mutation rejected: invalid task status '${targetStatus}'.`);
        }

        const existingTask = base.tasks.find(
          (t) =>
            (taskInput.id && t.id === taskInput.id) ||
            t.title.trim().toLowerCase() === titleTrimmed.toLowerCase()
        );

        // Monotonic state protection: terminal tasks must never regress to non-terminal states
        if (existingTask) {
          const isTerminal = existingTask.status === "COMPLETED" || existingTask.status === "CANCELLED" || existingTask.status === "SUPERSEDED";
          const isNonTerminal = targetStatus === "PENDING" || targetStatus === "IN_PROGRESS" || targetStatus === "BLOCKED";
          if (isTerminal && isNonTerminal) {
            throw new Error(
              `Workstream Contract Invariant Violation: Monotonic state progression violation: Task '${existingTask.id}' is already '${existingTask.status}' and cannot regress to '${targetStatus}'.`
            );
          }
        }

        const effectiveEvidence =
          taskInput.evidenceReference !== undefined
            ? taskInput.evidenceReference
            : existingTask?.evidenceReference;

        if (targetStatus === "COMPLETED" && !this.hasValidEvidence(effectiveEvidence)) {
          throw new Error(
            `Workstream Contract Invariant Violation (Invariant 3): Task '${taskInput.id || titleTrimmed}' cannot be marked COMPLETED without a verifiable evidenceReference (min 3 characters).`
          );
        }

        if (existingTask) {
          existingTask.title = titleTrimmed;
          if (taskInput.description !== undefined) {
            existingTask.description = taskInput.description;
          }
          existingTask.status = targetStatus;
          if (Array.isArray(taskInput.dependsOn)) {
            existingTask.dependsOn = Array.from(new Set(taskInput.dependsOn));
          }
          if (taskInput.assignedAgentId !== undefined) {
            existingTask.assignedAgentId = taskInput.assignedAgentId;
          }
          if (taskInput.evidenceReference !== undefined) {
            existingTask.evidenceReference = taskInput.evidenceReference.trim();
          }
          if (taskInput.completionSummary !== undefined) {
            existingTask.completionSummary = taskInput.completionSummary.trim();
          }
          if (taskInput.blockerReason !== undefined) {
            existingTask.blockerReason = taskInput.blockerReason.trim();
          }
          if (targetStatus === "COMPLETED") {
            existingTask.completedAt = existingTask.completedAt || now;
            existingTask.verifiedAt = now;
            existingTask.completedByAgentId = agentId.trim();
            existingTask.completedInSessionId = sessionId;
          }
          existingTask.updatedAt = now;
        } else {
          const newId =
            taskInput.id && taskInput.id.trim().length > 0
              ? taskInput.id.trim()
              : `WS-TASK-${String(base.tasks.length + 1).padStart(2, "0")}`;
          base.tasks.push({
            id: newId,
            title: titleTrimmed,
            description: taskInput.description,
            status: targetStatus,
            dependsOn: Array.isArray(taskInput.dependsOn)
              ? Array.from(new Set(taskInput.dependsOn))
              : undefined,
            assignedAgentId: taskInput.assignedAgentId,
            createdByAgentId: agentId.trim(),
            createdInSessionId: sessionId,
            createdAt: now,
            updatedAt: now,
            completedAt: targetStatus === "COMPLETED" ? now : undefined,
            completedByAgentId: targetStatus === "COMPLETED" ? agentId.trim() : undefined,
            completedInSessionId: targetStatus === "COMPLETED" ? sessionId : undefined,
            evidenceReference: taskInput.evidenceReference ? taskInput.evidenceReference.trim() : undefined,
            completionSummary: taskInput.completionSummary ? taskInput.completionSummary.trim() : undefined,
            verifiedAt: targetStatus === "COMPLETED" ? now : undefined,
            blockerReason: taskInput.blockerReason ? taskInput.blockerReason.trim() : undefined,
          });
        }
      }
    }

    // 3. Explicit Task Completions (Invariant 3)
    if (Array.isArray(updates.completeTasks)) {
      for (const comp of updates.completeTasks) {
        if (!comp || !comp.taskId) {
          throw new Error("Workstream task completion rejected: taskId is required.");
        }
        if (!this.hasValidEvidence(comp.evidenceReference)) {
          throw new Error(
            `Workstream Contract Invariant Violation (Invariant 3): Task '${comp.taskId}' cannot be completed without a verifiable evidenceReference (min 3 characters).`
          );
        }
        const target = base.tasks.find((t) => t.id === comp.taskId);
        if (!target) {
          throw new Error(`Workstream task completion rejected: task '${comp.taskId}' not found in workstream.`);
        }
        if (target.status === "CANCELLED" || target.status === "SUPERSEDED") {
          throw new Error(
            `Workstream task completion rejected: task '${comp.taskId}' is '${target.status}' and cannot be completed.`
          );
        }
        // Check task dependencies before completing
        if (Array.isArray(target.dependsOn) && target.dependsOn.length > 0) {
          for (const depId of target.dependsOn) {
            const depTask = base.tasks.find((t) => t.id === depId);
            if (!depTask) {
              throw new Error(
                `Workstream task completion rejected: dependency '${depId}' of task '${comp.taskId}' does not exist.`
              );
            }
            if (depTask.status !== "COMPLETED") {
              throw new Error(
                `Workstream task completion rejected: dependency '${depId}' of task '${comp.taskId}' is '${depTask.status}' (must be COMPLETED first).`
              );
            }
          }
        }
        target.status = "COMPLETED";
        target.evidenceReference = comp.evidenceReference.trim();
        if (comp.completionSummary) {
          target.completionSummary = comp.completionSummary.trim();
        }
        target.completedAt = now;
        target.verifiedAt = now;
        target.completedByAgentId = agentId.trim();
        target.completedInSessionId = sessionId;
        target.updatedAt = now;
      }
    }

    // 4. Supersede Tasks
    if (Array.isArray(updates.supersedeTasks)) {
      for (const sup of updates.supersedeTasks) {
        const oldTask = base.tasks.find((t) => t.id === sup.taskId);
        if (!oldTask) {
          throw new Error(`Workstream task supersession rejected: task '${sup.taskId}' not found.`);
        }
        let replacementId = sup.supersededByTaskId;
        if (sup.newTask) {
          if (!sup.newTask.title || !sup.newTask.title.trim()) {
            throw new Error("Workstream task supersession rejected: newTask.title must be non-empty.");
          }
          const newTitle = sup.newTask.title.trim();
          let existingReplacement = base.tasks.find(
            (t) =>
              (sup.newTask?.id && t.id === sup.newTask.id) ||
              t.title.trim().toLowerCase() === newTitle.toLowerCase()
          );
          if (!existingReplacement) {
            const createdId =
              sup.newTask.id && sup.newTask.id.trim().length > 0
                ? sup.newTask.id.trim()
                : `WS-TASK-${String(base.tasks.length + 1).padStart(2, "0")}`;
            existingReplacement = {
              id: createdId,
              title: newTitle,
              description: sup.newTask.description,
              status: "PENDING",
              dependsOn: sup.newTask.dependsOn,
              createdByAgentId: agentId.trim(),
              createdInSessionId: sessionId,
              createdAt: now,
              updatedAt: now,
            };
            base.tasks.push(existingReplacement);
          }
          replacementId = existingReplacement.id;
        }
        if (!replacementId) {
          throw new Error(
            `Workstream task supersession rejected: either supersededByTaskId or newTask must be provided for task '${sup.taskId}'.`
          );
        }
        oldTask.status = "SUPERSEDED";
        oldTask.supersededByTaskId = replacementId;
        if (sup.reason) {
          oldTask.cancellationReason = sup.reason.trim();
        }
        oldTask.updatedAt = now;
      }
    }

    // 5. Cancel Tasks
    if (Array.isArray(updates.cancelTasks)) {
      for (const can of updates.cancelTasks) {
        const target = base.tasks.find((t) => t.id === can.taskId);
        if (!target) {
          throw new Error(`Workstream task cancellation rejected: task '${can.taskId}' not found.`);
        }
        target.status = "CANCELLED";
        target.cancellationReason = can.reason ? can.reason.trim() : "Cancelled by operator/agent";
        target.updatedAt = now;
      }
    }

    // Validate no dependency cycles were introduced on write
    const cycleCheck = this.detectTaskCycles(base.tasks);
    if (cycleCheck.hasCycle) {
      throw new Error(
        `Workstream mutation rejected: cyclic task dependency detected (${cycleCheck.cyclePath?.join(" -> ")}).`
      );
    }

    // 6. Blockers (Idempotent upsert by id or normalized description - Invariant 7)
    if (Array.isArray(updates.blockers)) {
      for (const bInput of updates.blockers) {
        if (!bInput || typeof bInput.description !== "string" || !bInput.description.trim()) {
          throw new Error("Workstream mutation rejected: blocker description must be a non-empty string.");
        }
        const descTrimmed = bInput.description.trim();
        const existingBlocker = base.blockers.find(
          (b) =>
            (bInput.id && b.id === bInput.id) ||
            b.description.trim().toLowerCase() === descTrimmed.toLowerCase()
        );
        const status = bInput.status || "OPEN";
        const severity = bInput.severity || "HIGH";

        if (existingBlocker) {
          existingBlocker.description = descTrimmed;
          existingBlocker.severity = severity;
          existingBlocker.status = status;
          if (Array.isArray(bInput.affectedTaskIds)) {
            existingBlocker.affectedTaskIds = Array.from(new Set(bInput.affectedTaskIds));
          }
          if (bInput.resolutionSummary !== undefined) {
            existingBlocker.resolutionSummary = bInput.resolutionSummary;
          }
          if (bInput.evidenceReference !== undefined) {
            existingBlocker.evidenceReference = bInput.evidenceReference;
          }
          if (status === "RESOLVED") {
            existingBlocker.resolvedAt = existingBlocker.resolvedAt || now;
          }
        } else {
          const newBId =
            bInput.id && bInput.id.trim().length > 0
              ? bInput.id.trim()
              : `BLK-${String(base.blockers.length + 1).padStart(2, "0")}`;
          base.blockers.push({
            id: newBId,
            description: descTrimmed,
            severity,
            status,
            affectedTaskIds: Array.isArray(bInput.affectedTaskIds)
              ? Array.from(new Set(bInput.affectedTaskIds))
              : undefined,
            resolutionSummary: bInput.resolutionSummary,
            evidenceReference: bInput.evidenceReference,
            createdAt: now,
            resolvedAt: status === "RESOLVED" ? now : undefined,
            reportedByAgentId: agentId.trim(),
            reportedInSessionId: sessionId,
          });
        }
      }
    }

    // 7. Resolve Blockers
    if (Array.isArray(updates.resolveBlockers)) {
      for (const resB of updates.resolveBlockers) {
        const blk = base.blockers.find((b) => b.id === resB.blockerId);
        if (!blk) {
          throw new Error(`Workstream blocker resolution rejected: blocker '${resB.blockerId}' not found.`);
        }
        blk.status = "RESOLVED";
        blk.resolutionSummary = resB.resolutionSummary;
        if (resB.evidenceReference) {
          blk.evidenceReference = resB.evidenceReference;
        }
        blk.resolvedAt = now;
      }
    }

    // 8. Decision References (Idempotent upsert by referenceId - Invariant 7)
    if (Array.isArray(updates.removeDecisionRefs) && updates.removeDecisionRefs.length > 0) {
      const removeSet = new Set(updates.removeDecisionRefs.map((r) => String(r).trim()));
      base.decisionRefs = base.decisionRefs.filter((d) => !removeSet.has(d.referenceId));
    }

    if (Array.isArray(updates.decisionRefs)) {
      for (const rawRef of updates.decisionRefs) {
        const refObj: WorkstreamDecisionReferenceInput =
          typeof rawRef === "string"
            ? { referenceId: rawRef.trim() }
            : {
              referenceId: String(rawRef.referenceId || "").trim(),
              sourceType: rawRef.sourceType,
              researchId: rawRef.researchId,
              rationaleOverride: rawRef.rationaleOverride,
            };

        if (!refObj.referenceId) {
          throw new Error("Workstream mutation rejected: decisionRef.referenceId must be non-empty.");
        }

        const existingRef = base.decisionRefs.find((d) => d.referenceId === refObj.referenceId);
        if (existingRef) {
          if (refObj.sourceType) existingRef.sourceType = refObj.sourceType;
          if (refObj.researchId) existingRef.researchId = refObj.researchId;
          if (refObj.rationaleOverride !== undefined) {
            existingRef.rationaleOverride = refObj.rationaleOverride;
          }
        } else {
          base.decisionRefs.push({
            referenceId: refObj.referenceId,
            sourceType:
              refObj.sourceType ||
              (refObj.referenceId.toUpperCase().startsWith("ADR-") ? "ADR" : "KNOWLEDGE_ITEM"),
            researchId: refObj.researchId,
            rationaleOverride: refObj.rationaleOverride,
            addedAt: now,
            addedByAgentId: agentId.trim(),
            addedInSessionId: sessionId,
          });
        }
      }
    }

    // 9. Explicit Next Action override
    if (updates.explicitNextAction !== undefined) {
      if (updates.explicitNextAction === null) {
        base.explicitNextAction = null;
      } else {
        if (
          !updates.explicitNextAction.action ||
          !updates.explicitNextAction.action.trim() ||
          !updates.explicitNextAction.rationale ||
          !updates.explicitNextAction.rationale.trim()
        ) {
          throw new Error(
            "Workstream mutation rejected: explicitNextAction requires non-empty action and rationale."
          );
        }
        base.explicitNextAction = {
          action: updates.explicitNextAction.action.trim(),
          rationale: updates.explicitNextAction.rationale.trim(),
          targetTaskId: updates.explicitNextAction.targetTaskId,
        };
      }
    }

    const afterSignature = getSemanticSignature(base);
    if (!hadExistingValid || beforeSignature !== afterSignature) {
      base.updatedAt = now;
      base.lastUpdatedByAgentId = agentId.trim();
      base.lastUpdatedInSessionId = sessionId;
      base.stateRevision = (base.stateRevision || 0) + 1;
    }

    return base;
  }

  /**
   * Deterministically reconstruct WorkstreamState from persisted storage (Invariants 1..10)
   */
  public reconstructWorkstreamState(params: {
    rawProjectState: any;
    canonicalProjectId: string;
    requestedProjectId?: string;
    researches: ResearchRecord[];
    adrs: ADRRecord[];
    tmsAnalysis: TMSAnalysisResult;
    rawHandoff?: string | null;
    asOfValidTime?: string;
    asOfSystemTime?: string;
  }): WorkstreamState {
    const {
      rawProjectState,
      canonicalProjectId,
      requestedProjectId,
      researches,
      adrs,
      tmsAnalysis,
      rawHandoff,
      asOfValidTime,
      asOfSystemTime,
    } = params;

    // Enforce project isolation fail-closed on requested projectId (Invariant 2)
    this.validateProjectIsolation(canonicalProjectId, requestedProjectId);

    const reconstructedAt = new Date().toISOString();
    const issues: WorkstreamDiagnosticIssue[] = [];
    const explicitMissingFields: string[] = [];

    if (rawProjectState && typeof rawProjectState.__corruptJsonError === "string") {
      issues.push({
        severity: "ERROR",
        code: "MALFORMED_WORKSTREAM_STATE",
        message: `Persisted project-state.json is corrupted or unparseable: ${rawProjectState.__corruptJsonError}`,
        remediation: "Restore from backup or run diagnostics repair.",
      });
      return {
        contractVersion: -1,
        projectId: canonicalProjectId,
        workstreamId: `ws-${canonicalProjectId.toLowerCase().replace(/[^a-z0-9-_]/g, "-")}`,
        operationalStatus: "DEGRADED",
        activeGoal: null,
        acceptanceCriteria: [],
        activeDecisions: [],
        supersededOrStaleDecisions: [],
        completedTasks: [],
        inProgressTasks: [],
        pendingTasks: [],
        blockedTasks: [],
        cancelledOrSupersededTasks: [],
        blockers: [],
        nextAction: {
          action: null,
          rationale: "Cannot reconstruct workstream state: project-state.json is corrupted on disk (Invariant 9).",
          readiness: "BLOCKED",
          blockingReasons: [issues[0].message],
          supportingDecisionIds: [],
        },
        metadata: {
          createdAt: null,
          updatedAt: null,
          reconstructedAt,
          lastUpdatedByAgentId: null,
          lastUpdatedInSessionId: null,
          stateRevision: 0,
          asOfValidTime,
          asOfSystemTime,
        },
        validation: {
          valid: false,
          contractVersionSupported: false,
          schemaValid: false,
          isolationVerified: true,
          evidenceRuleSatisfied: false,
          activeDecisionsClean: false,
          explicitMissingFields: ["projectStateJson"],
          issues,
        },
      };
    }

    const rawWs = rawProjectState?.workstream;

    // Case A: Workstream contract not yet initialized on disk
    if (rawWs === undefined || rawWs === null) {
      explicitMissingFields.push("workstream", "activeGoal", "acceptanceCriteria", "tasks", "activeDecisions");
      issues.push({
        severity: "INFO",
        code: "EXPLICIT_MISSING_CONTEXT",
        message: "Workstream state contract has not been initialized yet. Representing missing operational context explicitly (Invariant 5).",
        remediation: "Initialize workstream state via 'evocara workstream init' or 'openmemory_update_workstream'.",
      });

      return {
        contractVersion: CANONICAL_WORKSTREAM_CONTRACT_VERSION,
        projectId: canonicalProjectId,
        workstreamId: `ws-${canonicalProjectId.toLowerCase().replace(/[^a-z0-9-_]/g, "-")}`,
        operationalStatus: "UNINITIALIZED",
        currentStage: rawProjectState?.currentStage,
        activePhaseId: rawProjectState?.roadmap?.activePhaseId,
        activeGoal: null,
        acceptanceCriteria: [],
        activeDecisions: [],
        supersededOrStaleDecisions: [],
        completedTasks: [],
        inProgressTasks: [],
        pendingTasks: [],
        blockedTasks: [],
        cancelledOrSupersededTasks: [],
        blockers: [],
        nextAction: {
          action: null,
          rationale: "Insufficient operational context: workstream contract is uninitialized (no activeGoal or tasks recorded).",
          readiness: "INSUFFICIENT_CONTEXT",
          blockingReasons: [],
          supportingDecisionIds: [],
        },
        metadata: {
          createdAt: null,
          updatedAt: null,
          reconstructedAt,
          lastUpdatedByAgentId: null,
          lastUpdatedInSessionId: null,
          stateRevision: 0,
          asOfValidTime,
          asOfSystemTime,
        },
        validation: {
          valid: true,
          contractVersionSupported: true,
          schemaValid: true,
          isolationVerified: true,
          evidenceRuleSatisfied: true,
          activeDecisionsClean: true,
          explicitMissingFields,
          issues,
        },
      };
    }

    // Case B: Malformed workstream object or unsupported contractVersion (Invariant 9)
    let contractVersionSupported = true;
    let schemaValid = true;
    let isolationVerified = true;

    if (typeof rawWs !== "object" || Array.isArray(rawWs)) {
      schemaValid = false;
      issues.push({
        severity: "ERROR",
        code: "MALFORMED_WORKSTREAM_STATE",
        message: "Persisted 'workstream' attribute in project-state.json is not a valid object.",
        remediation: "Repair or re-initialize the workstream state contract.",
      });
    } else {
      const ver = rawWs.contractVersion;
      if (
        typeof ver !== "number" ||
        !Number.isInteger(ver) ||
        ver < 1 ||
        ver > CANONICAL_WORKSTREAM_CONTRACT_VERSION
      ) {
        contractVersionSupported = false;
        issues.push({
          severity: "ERROR",
          code: "UNSUPPORTED_CONTRACT_VERSION",
          message: `Persisted workstream contractVersion '${String(ver)}' is not supported by canonical contractVersion '${CANONICAL_WORKSTREAM_CONTRACT_VERSION}'.`,
          remediation:
            ver > CANONICAL_WORKSTREAM_CONTRACT_VERSION
              ? "Upgrade Evocara engine to support newer workstream contractVersion or re-initialize explicitly."
              : "Repair invalid contractVersion in project-state.json.",
        });
      }

      if (
        rawWs.projectId &&
        typeof rawWs.projectId === "string" &&
        rawWs.projectId.trim().toLowerCase() !== canonicalProjectId.trim().toLowerCase()
      ) {
        isolationVerified = false;
        issues.push({
          severity: "ERROR",
          code: "MALFORMED_WORKSTREAM_STATE",
          message: `Project identity mismatch inside persisted workstream: expected '${canonicalProjectId}', found '${rawWs.projectId}'.`,
          remediation: "Verify workspace directory isolation and project-state.json provenance.",
        });
      }

      if (
        (rawWs.acceptanceCriteria !== undefined && !Array.isArray(rawWs.acceptanceCriteria)) ||
        (rawWs.tasks !== undefined && !Array.isArray(rawWs.tasks)) ||
        (rawWs.blockers !== undefined && !Array.isArray(rawWs.blockers)) ||
        (rawWs.decisionRefs !== undefined && !Array.isArray(rawWs.decisionRefs))
      ) {
        schemaValid = false;
        issues.push({
          severity: "ERROR",
          code: "MALFORMED_WORKSTREAM_STATE",
          message: "Persisted workstream state has corrupted non-array collections (tasks, acceptanceCriteria, blockers, or decisionRefs).",
          remediation: "Run workstream audit/repair or re-initialize workstream state.",
        });
      }
    }

    if (!contractVersionSupported || !schemaValid || !isolationVerified) {
      return {
        contractVersion:
          typeof rawWs?.contractVersion === "number" ? rawWs.contractVersion : -1,
        projectId: canonicalProjectId,
        workstreamId:
          typeof rawWs?.workstreamId === "string"
            ? rawWs.workstreamId
            : `ws-${canonicalProjectId.toLowerCase()}`,
        operationalStatus: "DEGRADED",
        currentStage: rawProjectState?.currentStage,
        activePhaseId: rawProjectState?.roadmap?.activePhaseId,
        activeGoal: typeof rawWs?.activeGoal === "string" ? rawWs.activeGoal : null,
        acceptanceCriteria: [],
        activeDecisions: [],
        supersededOrStaleDecisions: [],
        completedTasks: [],
        inProgressTasks: [],
        pendingTasks: [],
        blockedTasks: [],
        cancelledOrSupersededTasks: [],
        blockers: [],
        nextAction: {
          action: null,
          rationale: "Workstream state contract failed structural or version validation (Invariant 9). Remediation required before continuing.",
          readiness: "BLOCKED",
          blockingReasons: issues.map((i) => i.message),
          supportingDecisionIds: [],
        },
        metadata: {
          createdAt: typeof rawWs?.createdAt === "string" ? rawWs.createdAt : null,
          updatedAt: typeof rawWs?.updatedAt === "string" ? rawWs.updatedAt : null,
          reconstructedAt,
          lastUpdatedByAgentId:
            typeof rawWs?.lastUpdatedByAgentId === "string" ? rawWs.lastUpdatedByAgentId : null,
          lastUpdatedInSessionId:
            typeof rawWs?.lastUpdatedInSessionId === "string" ? rawWs.lastUpdatedInSessionId : null,
          stateRevision: typeof rawWs?.stateRevision === "number" ? rawWs.stateRevision : 0,
          asOfValidTime,
          asOfSystemTime,
        },
        validation: {
          valid: false,
          contractVersionSupported,
          schemaValid,
          isolationVerified,
          evidenceRuleSatisfied: false,
          activeDecisionsClean: false,
          explicitMissingFields: ["validWorkstreamSchema"],
          issues,
        },
      };
    }

    // Valid structure — proceed with deterministic reconstruction
    const activeGoal: string | null =
      typeof rawWs.activeGoal === "string" && rawWs.activeGoal.trim().length > 0
        ? rawWs.activeGoal.trim()
        : null;

    if (!activeGoal) {
      explicitMissingFields.push("activeGoal");
    }

    let evidenceRuleSatisfied = true;

    // Reconstruct Acceptance Criteria (enforcing Invariant 3 on satisfied criteria)
    const rawCriteria: WorkstreamAcceptanceCriterion[] = Array.isArray(rawWs.acceptanceCriteria)
      ? rawWs.acceptanceCriteria
      : [];
    if (rawCriteria.length === 0) {
      explicitMissingFields.push("acceptanceCriteria");
    }

    const acceptanceCriteria: WorkstreamAcceptanceCriterion[] = rawCriteria
      .filter((c) => c && typeof c.description === "string")
      .map((c, idx) => {
        const hasEv = this.hasValidEvidence(c.evidenceReference);
        let satisfied = Boolean(c.satisfied);
        if (satisfied && !hasEv) {
          satisfied = false;
          evidenceRuleSatisfied = false;
          issues.push({
            severity: "ERROR",
            code: "COMPLETED_TASK_WITHOUT_EVIDENCE",
            targetId: c.id || `AC-${idx + 1}`,
            message: `Acceptance criterion '${c.id || c.description}' was marked satisfied without verifiable evidenceReference (Invariant 3). Demoted to unsatisfied.`,
            remediation: "Provide a valid evidenceReference when marking acceptance criteria satisfied.",
          });
        }
        return {
          id: c.id || `AC-${String(idx + 1).padStart(2, "0")}`,
          description: c.description.trim(),
          satisfied,
          evidenceReference: hasEv ? c.evidenceReference!.trim() : undefined,
          verifiedAt: satisfied ? c.verifiedAt : undefined,
          verifiedByAgentId: satisfied ? c.verifiedByAgentId : undefined,
          verifiedInSessionId: satisfied ? c.verifiedInSessionId : undefined,
        };
      });

    // Reconstruct Tasks (enforcing Invariant 3, dependency integrity, and cycle detection)
    const rawTasks: WorkstreamTaskItem[] = Array.isArray(rawWs.tasks) ? rawWs.tasks : [];
    if (rawTasks.length === 0) {
      explicitMissingFields.push("tasks");
    }

    const normalizedTasks: WorkstreamTaskItem[] = [];
    for (let i = 0; i < rawTasks.length; i++) {
      const t = rawTasks[i];
      if (!t || typeof t.title !== "string" || !t.title.trim()) {
        schemaValid = false;
        issues.push({
          severity: "ERROR",
          code: "MALFORMED_WORKSTREAM_STATE",
          message: `Task at index ${i} is missing a valid title.`,
        });
        continue;
      }
      const copy: WorkstreamTaskItem = JSON.parse(JSON.stringify(t));
      copy.id = copy.id || `WS-TASK-${String(i + 1).padStart(2, "0")}`;
      copy.title = copy.title.trim();

      if (copy.status === "COMPLETED" && !this.hasValidEvidence(copy.evidenceReference)) {
        evidenceRuleSatisfied = false;
        copy.status = "IN_PROGRESS";
        issues.push({
          severity: "ERROR",
          code: "COMPLETED_TASK_WITHOUT_EVIDENCE",
          targetId: copy.id,
          message: `Task '${copy.id}' (${copy.title}) is marked COMPLETED in persisted state but lacks verifiable evidenceReference (Invariant 3). Demoted to IN_PROGRESS.`,
          remediation: "Call completeWorkstreamTask with a verifiable evidenceReference.",
        });
      }
      normalizedTasks.push(copy);
    }

    // Check task dependency existence and cycles
    const taskById = new Map<string, WorkstreamTaskItem>();
    for (const t of normalizedTasks) {
      taskById.set(t.id, t);
    }

    const cycleDiagnostic = this.detectTaskCycles(normalizedTasks);
    if (cycleDiagnostic.hasCycle) {
      issues.push({
        severity: "ERROR",
        code: "TASK_DEPENDENCY_CYCLE",
        message: `Task dependency cycle detected: ${cycleDiagnostic.cyclePath?.join(" -> ")}`,
        remediation: "Break the dependency cycle in workstream tasks.",
      });
    }

    for (const t of normalizedTasks) {
      if (Array.isArray(t.dependsOn)) {
        for (const depId of t.dependsOn) {
          const dep = taskById.get(depId);
          if (!dep) {
            issues.push({
              severity: "ERROR",
              code: "MISSING_TASK_DEPENDENCY",
              targetId: t.id,
              message: `Task '${t.id}' depends on non-existent task '${depId}'.`,
              remediation: `Add missing task '${depId}' or remove it from '${t.id}.dependsOn'.`,
            });
          } else if (t.status === "COMPLETED" && dep.status !== "COMPLETED") {
            issues.push({
              severity: "WARNING",
              code: "UNSATISFIED_TASK_DEPENDENCY",
              targetId: t.id,
              message: `Task '${t.id}' is marked COMPLETED while dependency '${depId}' is in status '${dep.status}'.`,
            });
          }
        }
      }
    }

    // Reconstruct Blockers
    const rawBlockers: WorkstreamBlocker[] = Array.isArray(rawWs.blockers) ? rawWs.blockers : [];
    const blockers: WorkstreamBlocker[] = rawBlockers
      .filter((b) => b && typeof b.description === "string")
      .map((b) => ({ ...b }));
    const openBlockers = blockers.filter((b) => b.status === "OPEN");
    const blockedTaskIdsFromBlockers = new Set<string>();
    for (const b of openBlockers) {
      if (Array.isArray(b.affectedTaskIds)) {
        for (const tid of b.affectedTaskIds) {
          blockedTaskIdsFromBlockers.add(tid);
        }
      }
    }

    // Partition Tasks
    const completedTasks: WorkstreamTaskItem[] = [];
    const inProgressTasks: WorkstreamTaskItem[] = [];
    const pendingTasks: WorkstreamTaskItem[] = [];
    const blockedTasks: WorkstreamTaskItem[] = [];
    const cancelledOrSupersededTasks: WorkstreamTaskItem[] = [];

    for (const t of normalizedTasks) {
      if (t.status === "COMPLETED") {
        completedTasks.push(t);
      } else if (t.status === "CANCELLED" || t.status === "SUPERSEDED") {
        cancelledOrSupersededTasks.push(t);
      } else if (t.status === "BLOCKED" || blockedTaskIdsFromBlockers.has(t.id)) {
        blockedTasks.push(t);
      } else if (t.status === "IN_PROGRESS") {
        inProgressTasks.push(t);
      } else {
        pendingTasks.push(t);
      }
    }

    // Resolve Decision References (Invariants 4, 6, 8)
    const rawDecisionRefs: WorkstreamDecisionReferenceInput[] = Array.isArray(rawWs.decisionRefs)
      ? rawWs.decisionRefs
      : [];
    if (rawDecisionRefs.length === 0) {
      explicitMissingFields.push("activeDecisions");
    }

    const { activeDecisions, supersededOrStaleDecisions, activeDecisionsClean } =
      this.resolveDecisions({
        decisionRefs: rawDecisionRefs,
        researches,
        adrs,
        tmsAnalysis,
        asOfValidTime,
        asOfSystemTime,
        issues,
      });

    // Check stale active sessions in projectState (Invariant 6)
    const sessions = Array.isArray(rawProjectState?.sessions) ? rawProjectState.sessions : [];
    const nowMs = Date.now();
    for (const s of sessions) {
      if (s && s.status === "ACTIVE" && s.lastActiveAt) {
        const lastMs = Date.parse(s.lastActiveAt);
        if (!isNaN(lastMs) && nowMs - lastMs > 24 * 3600 * 1000) {
          issues.push({
            severity: "WARNING",
            code: "STALE_ACTIVE_SESSION",
            targetId: s.id,
            message: `Session '${s.id}' (agent '${s.agentId}') is marked ACTIVE but has been inactive since ${s.lastActiveAt} (>24h).`,
            remediation: "Run 'evocara reconcile --confirm' to reconcile stale active sessions.",
          });
        }
      }
    }

    // Compute Operational Status deterministically
    let operationalStatus: WorkstreamOperationalStatus = "ACTIVE";
    const hasFatalError = issues.some((i) => i.severity === "ERROR");
    if (hasFatalError) {
      operationalStatus = "DEGRADED";
    } else if (
      openBlockers.length > 0 &&
      inProgressTasks.length === 0 &&
      pendingTasks.every((pt) => this.isTaskBlockedByDependencies(pt, taskById) || blockedTaskIdsFromBlockers.has(pt.id) || openBlockers.some((b) => !b.affectedTaskIds || b.affectedTaskIds.length === 0))
    ) {
      operationalStatus = "BLOCKED";
    } else if (
      normalizedTasks.length > 0 &&
      completedTasks.length > 0 &&
      inProgressTasks.length === 0 &&
      pendingTasks.length === 0 &&
      blockedTasks.length === 0 &&
      openBlockers.length === 0 &&
      acceptanceCriteria.every((ac) => ac.satisfied)
    ) {
      operationalStatus = "COMPLETED";
    } else if (
      inProgressTasks.length > 0 ||
      completedTasks.length > 0 ||
      pendingTasks.length > 0
    ) {
      operationalStatus = openBlockers.length > 0 && blockedTasks.length > 0 && inProgressTasks.length === 0 && pendingTasks.length === 0
        ? "BLOCKED"
        : "IN_PROGRESS";
    } else if (!activeGoal && normalizedTasks.length === 0) {
      operationalStatus = "UNINITIALIZED";
    }

    // Compute deterministic Next Action (Section 3 & Invariant 1, 5)
    const nextAction = this.computeNextAction({
      activeGoal,
      operationalStatus,
      inProgressTasks,
      pendingTasks,
      blockedTasks,
      completedTasks,
      openBlockers,
      acceptanceCriteria,
      activeDecisions,
      taskById,
      explicitNextAction: rawWs.explicitNextAction,
    });

    // Check handoff drift if rawHandoff was provided (Invariant 6)
    if (typeof rawHandoff === "string" && rawHandoff.trim().length > 0 && activeGoal) {
      if (!rawHandoff.includes(activeGoal)) {
        issues.push({
          severity: "WARNING",
          code: "HANDOFF_DRIFT_DETECTED",
          message: `Derived projection '.openmemory/handoff.md' is out of sync with canonical WorkstreamState activeGoal ('${activeGoal}').`,
          remediation: "Regenerate handoff projection via 'evocara workstream handoff --sync'.",
        });
      }
    }

    const valid =
      contractVersionSupported &&
      schemaValid &&
      isolationVerified &&
      evidenceRuleSatisfied &&
      !issues.some((i) => i.severity === "ERROR");

    return {
      contractVersion: CANONICAL_WORKSTREAM_CONTRACT_VERSION,
      projectId: canonicalProjectId,
      workstreamId:
        typeof rawWs.workstreamId === "string" && rawWs.workstreamId.trim().length > 0
          ? rawWs.workstreamId.trim()
          : `ws-${canonicalProjectId.toLowerCase()}`,
      operationalStatus,
      currentStage: rawProjectState?.currentStage,
      activePhaseId: rawProjectState?.roadmap?.activePhaseId,
      activeGoal,
      acceptanceCriteria,
      activeDecisions,
      supersededOrStaleDecisions,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      blockedTasks,
      cancelledOrSupersededTasks,
      blockers,
      nextAction,
      metadata: {
        createdAt: typeof rawWs.createdAt === "string" ? rawWs.createdAt : null,
        updatedAt: typeof rawWs.updatedAt === "string" ? rawWs.updatedAt : null,
        reconstructedAt,
        lastUpdatedByAgentId:
          typeof rawWs.lastUpdatedByAgentId === "string" ? rawWs.lastUpdatedByAgentId : null,
        lastUpdatedInSessionId:
          typeof rawWs.lastUpdatedInSessionId === "string" ? rawWs.lastUpdatedInSessionId : null,
        stateRevision: typeof rawWs.stateRevision === "number" ? rawWs.stateRevision : 1,
        asOfValidTime,
        asOfSystemTime,
      },
      validation: {
        valid,
        contractVersionSupported,
        schemaValid,
        isolationVerified,
        evidenceRuleSatisfied,
        activeDecisionsClean,
        explicitMissingFields,
        issues,
      },
    };
  }

  private isTaskBlockedByDependencies(
    task: WorkstreamTaskItem,
    taskById: Map<string, WorkstreamTaskItem>
  ): boolean {
    if (!Array.isArray(task.dependsOn) || task.dependsOn.length === 0) {
      return false;
    }
    for (const depId of task.dependsOn) {
      const dep = taskById.get(depId);
      if (!dep || dep.status !== "COMPLETED") {
        return true;
      }
    }
    return false;
  }

  /**
   * Resolve decision references against KnowledgeTMS and ADRs (Invariants 4, 6, 8)
   */
  private resolveDecisions(params: {
    decisionRefs: WorkstreamDecisionReferenceInput[];
    researches: ResearchRecord[];
    adrs: ADRRecord[];
    tmsAnalysis: TMSAnalysisResult;
    asOfValidTime?: string;
    asOfSystemTime?: string;
    issues: WorkstreamDiagnosticIssue[];
  }): {
    activeDecisions: WorkstreamResolvedDecision[];
    supersededOrStaleDecisions: WorkstreamResolvedDecision[];
    activeDecisionsClean: boolean;
  } {
    const { decisionRefs, researches, adrs, tmsAnalysis, asOfValidTime, asOfSystemTime, issues } =
      params;

    const activeDecisions: WorkstreamResolvedDecision[] = [];
    const supersededOrStaleDecisions: WorkstreamResolvedDecision[] = [];
    const seenActiveIds = new Set<string>();
    const seenSupersededIds = new Set<string>();
    let activeDecisionsClean = true;

    // Index all KnowledgeItems and SUPERSEDES / CONTRADICTS relations
    const itemMap = new Map<string, { item: KnowledgeItem; research: ResearchRecord }>();
    const relationsByTarget = new Map<string, KnowledgeRelation[]>();
    const relationsBySource = new Map<string, KnowledgeRelation[]>();

    for (const r of researches) {
      if (!r || !Array.isArray(r.items)) continue;
      for (const item of r.items) {
        if (item && item.id) {
          itemMap.set(item.id, { item, research: r });
        }
      }
      if (Array.isArray(r.relations)) {
        for (const rel of r.relations) {
          if (!rel) continue;
          const byT = relationsByTarget.get(rel.targetItemId) || [];
          byT.push(rel);
          relationsByTarget.set(rel.targetItemId, byT);

          const byS = relationsBySource.get(rel.sourceItemId) || [];
          byS.push(rel);
          relationsBySource.set(rel.sourceItemId, byS);
        }
      }
    }

    const adrMap = new Map<string, ADRRecord>();
    for (const adr of adrs) {
      if (adr && adr.id) {
        adrMap.set(adr.id.toUpperCase(), adr);
      }
    }

    const targetValidMs = asOfValidTime ? Date.parse(asOfValidTime) : Date.now();
    const targetSysMs = asOfSystemTime ? Date.parse(asOfSystemTime) : undefined;

    const isItemTemporallyActive = (item: KnowledgeItem): { active: boolean; reason?: string } => {
      if (targetSysMs !== undefined && !isNaN(targetSysMs) && item.recordedAt) {
        const recMs = Date.parse(item.recordedAt);
        if (!isNaN(recMs) && recMs > targetSysMs) {
          return {
            active: false,
            reason: `Recorded at '${item.recordedAt}', which is after target system time '${asOfSystemTime}'.`,
          };
        }
      }
      if (!isNaN(targetValidMs)) {
        if (item.validFrom) {
          const vfMs = Date.parse(item.validFrom);
          if (!isNaN(vfMs) && targetValidMs < vfMs) {
            return {
              active: false,
              reason: `Validity window starts at '${item.validFrom}', after target valid time '${asOfValidTime || new Date(targetValidMs).toISOString()}'.`,
            };
          }
        }
        if (item.validUntil) {
          const vuMs = Date.parse(item.validUntil);
          if (!isNaN(vuMs) && targetValidMs >= vuMs) {
            return {
              active: false,
              reason: `Validity window expired at '${item.validUntil}' (before '${asOfValidTime || new Date(targetValidMs).toISOString()}').`,
            };
          }
        }
      }
      return { active: true };
    };

    // Helper to trace the active superseding successor of a KnowledgeItem
    const findActiveSuccessor = (startId: string): { item: KnowledgeItem; research: ResearchRecord } | null => {
      const visited = new Set<string>([startId]);
      let currId = startId;
      let latestValid: { item: KnowledgeItem; research: ResearchRecord } | null = null;

      while (true) {
        const incomingRels = relationsByTarget.get(currId) || [];
        const supRel = incomingRels.find((r) => r.relationType === "SUPERSEDES" && !visited.has(r.sourceItemId));
        if (!supRel) break;
        const candidate = itemMap.get(supRel.sourceItemId);
        if (!candidate) break;
        visited.add(candidate.item.id);
        currId = candidate.item.id;

        const tCheck = isItemTemporallyActive(candidate.item);
        const state = candidate.item.lifecycleState || "LEGACY_UNEVALUATED";
        if (tCheck.active && state !== "SUPERSEDED" && state !== "DEPRECATED") {
          latestValid = candidate;
        }
      }
      return latestValid;
    };

    for (const ref of decisionRefs) {
      if (!ref || !ref.referenceId) continue;
      const refId = ref.referenceId.trim();

      // Check ADR match first if ADR prefix or sourceType === 'ADR'
      const adrCandidate = adrMap.get(refId.toUpperCase());
      if (adrCandidate && (ref.sourceType === "ADR" || !itemMap.has(refId))) {
        const status = adrCandidate.status || "PROPOSED";
        const isObsolete =
          status === "SUPERSEDE" || status === "DEPRECATED" || status === "REJECTED";

        const resolvedAdr: WorkstreamResolvedDecision = {
          referenceId: adrCandidate.id,
          sourceType: "ADR",
          title: adrCandidate.title,
          summary: adrCandidate.decision,
          rationale: ref.rationaleOverride || adrCandidate.context || adrCandidate.decision,
          lifecycleState: status,
          epistemicStatus: "ADR_GOVERNED",
          isActive: !isObsolete,
          provenance: {
            agentId: adrCandidate.proposedByAgentId,
            sessionId: adrCandidate.sessionId,
            timestamp: adrCandidate.date,
          },
          statusNote: isObsolete
            ? `ADR '${adrCandidate.id}' is in status '${status}' and excluded from active decisions (Invariant 4).`
            : undefined,
        };

        if (isObsolete) {
          activeDecisionsClean = false;
          if (!seenSupersededIds.has(resolvedAdr.referenceId)) {
            seenSupersededIds.add(resolvedAdr.referenceId);
            supersededOrStaleDecisions.push(resolvedAdr);
          }
          issues.push({
            severity: "WARNING",
            code: "SUPERSEDED_DECISION_REFERENCED",
            targetId: adrCandidate.id,
            message: `Referenced ADR '${adrCandidate.id}' (${adrCandidate.title}) has obsolete status '${status}'. Excluded from activeDecisions (Invariant 4).`,
            remediation: "Update workstream decisionRefs to reference the superseding ADR.",
          });
        } else {
          if (!seenActiveIds.has(resolvedAdr.referenceId)) {
            seenActiveIds.add(resolvedAdr.referenceId);
            activeDecisions.push(resolvedAdr);
          }
        }
        continue;
      }

      // Check KnowledgeItem match
      const found = itemMap.get(refId);
      if (!found) {
        activeDecisionsClean = false;
        issues.push({
          severity: "ERROR",
          code: "BROKEN_DECISION_REFERENCE",
          targetId: refId,
          message: `Referenced decision '${refId}' was not found in any ResearchRecord or ADR (Invariant 6).`,
          remediation: `Remove broken decision reference '${refId}' or restore its backing record.`,
        });
        continue;
      }

      const { item, research } = found;
      const tmsView = tmsAnalysis.items[item.id];
      const lifecycle = item.lifecycleState || "LEGACY_UNEVALUATED";
      const epistemic: EpistemicStatus = getEpistemicStatus(item);

      // Check if superseded in lifecycle, TMS lineage, or incoming SUPERSEDES relation (taking point-in-time into account)
      const incomingSupersedes = (relationsByTarget.get(item.id) || []).filter(
        (r) => r.relationType === "SUPERSEDES"
      );
      let activeSupersedingRel: KnowledgeRelation | undefined;
      for (const rel of incomingSupersedes) {
        const supEntry = itemMap.get(rel.sourceItemId);
        if (supEntry && isItemTemporallyActive(supEntry.item).active) {
          activeSupersedingRel = rel;
          break;
        }
      }

      const isSupersededAtTargetTime =
        Boolean(activeSupersedingRel) ||
        (!asOfValidTime &&
          !asOfSystemTime &&
          (lifecycle === "SUPERSEDED" ||
            lifecycle === "DEPRECATED" ||
            tmsView?.derivedLineageStatus === "SUPERSEDED_BY_ACCEPTED_SOURCE"));

      const temporalCheck = isItemTemporallyActive(item);

      if (isSupersededAtTargetTime || !temporalCheck.active) {
        activeDecisionsClean = false;
        const successor = findActiveSuccessor(item.id);
        const supersededEntry: WorkstreamResolvedDecision = {
          referenceId: item.id,
          sourceType: "KNOWLEDGE_ITEM",
          researchId: research.id,
          title: item.title,
          summary: item.content,
          rationale:
            ref.rationaleOverride ||
            item.evaluation?.evaluationRationale ||
            research.summary ||
            item.content,
          lifecycleState: lifecycle,
          epistemicStatus: epistemic,
          isActive: false,
          supersededById: successor?.item.id || activeSupersedingRel?.sourceItemId,
          validFrom: item.validFrom,
          validUntil: item.validUntil,
          provenance: item.provenance || {
            agentId: research.agentId,
            sessionId: research.sessionId,
            timestamp: research.createdAt,
          },
          evidenceReference: item.evaluation?.evidenceReference,
          statusNote: isSupersededAtTargetTime
            ? `Superseded by '${successor?.item.id || activeSupersedingRel?.sourceItemId || "newer decision"}' (Invariant 4).`
            : temporalCheck.reason,
        };

        if (!seenSupersededIds.has(supersededEntry.referenceId)) {
          seenSupersededIds.add(supersededEntry.referenceId);
          supersededOrStaleDecisions.push(supersededEntry);
        }

        issues.push({
          severity: "WARNING",
          code: isSupersededAtTargetTime
            ? "SUPERSEDED_DECISION_REFERENCED"
            : "TEMPORALLY_EXPIRED_DECISION",
          targetId: item.id,
          message: isSupersededAtTargetTime
            ? `Referenced decision '${item.id}' (${item.title}) is superseded${supersededEntry.supersededById ? ` by '${supersededEntry.supersededById}'` : ""
            } and was excluded from activeDecisions (Invariant 4).`
            : `Referenced decision '${item.id}' (${item.title}) is not valid at target time: ${temporalCheck.reason}`,
          remediation: supersededEntry.supersededById
            ? `Update workstream decision reference from '${item.id}' to '${supersededEntry.supersededById}'.`
            : `Review temporal validity window of '${item.id}'.`,
        });

        // If a valid active successor exists in the lineage chain, surface the active replacement in activeDecisions
        if (successor && !seenActiveIds.has(successor.item.id)) {
          seenActiveIds.add(successor.item.id);
          activeDecisions.push({
            referenceId: successor.item.id,
            sourceType: "KNOWLEDGE_ITEM",
            researchId: successor.research.id,
            title: successor.item.title,
            summary: successor.item.content,
            rationale:
              successor.item.evaluation?.evaluationRationale ||
              successor.research.summary ||
              successor.item.content,
            lifecycleState: successor.item.lifecycleState || "ACCEPTED",
            epistemicStatus: getEpistemicStatus(successor.item),
            isActive: true,
            validFrom: successor.item.validFrom,
            validUntil: successor.item.validUntil,
            provenance: successor.item.provenance || {
              agentId: successor.research.agentId,
              sessionId: successor.research.sessionId,
              timestamp: successor.research.createdAt,
            },
            evidenceReference: successor.item.evaluation?.evidenceReference,
            statusNote: `Active successor automatically resolved from superseded reference '${item.id}'.`,
          });
        }
        continue;
      }

      // Check for active contradictions in TMS (Invariant 6)
      if (
        tmsView &&
        (tmsView.derivedConflictState === "CONFLICTED" ||
          tmsView.derivedConflictState === "UNRESOLVED")
      ) {
        activeDecisionsClean = false;
        issues.push({
          severity: "ERROR",
          code: "CONTRADICTORY_DECISION",
          targetId: item.id,
          message: `Active decision '${item.id}' (${item.title}) has unresolved TMS contradiction state '${tmsView.derivedConflictState}' (Invariant 6).`,
          remediation: "Inspect decision lineage and resolve the contradicting KnowledgeItems.",
        });
      }

      const effectiveLifecycle =
        !isSupersededAtTargetTime &&
          (asOfValidTime || asOfSystemTime) &&
          (lifecycle === "SUPERSEDED" || lifecycle === "DEPRECATED")
          ? "ACCEPTED"
          : lifecycle;
      const effectiveEpistemic: EpistemicStatus = getEpistemicStatus({
        ...item,
        lifecycleState: effectiveLifecycle as any,
      });

      // Check epistemic status (Invariant 8)
      if (effectiveEpistemic === "UNVALIDATED_OBSERVATION" || effectiveLifecycle === "CREATED") {
        issues.push({
          severity: "WARNING",
          code: "UNVALIDATED_DECISION_REFERENCED",
          targetId: item.id,
          message: `Referenced decision '${item.id}' (${item.title}) has epistemic status '${effectiveEpistemic}' (lifecycle '${effectiveLifecycle}').`,
          remediation: "Validate or accept the knowledge item with verifiable evidence.",
        });
      }

      if (!seenActiveIds.has(item.id)) {
        seenActiveIds.add(item.id);
        activeDecisions.push({
          referenceId: item.id,
          sourceType: "KNOWLEDGE_ITEM",
          researchId: research.id,
          title: item.title,
          summary: item.content,
          rationale:
            ref.rationaleOverride ||
            item.evaluation?.evaluationRationale ||
            research.summary ||
            item.content,
          lifecycleState: effectiveLifecycle,
          epistemicStatus: effectiveEpistemic,
          isActive: true,
          validFrom: item.validFrom,
          validUntil: item.validUntil,
          provenance: item.provenance || {
            agentId: research.agentId,
            sessionId: research.sessionId,
            timestamp: research.createdAt,
          },
          evidenceReference: item.evaluation?.evidenceReference,
        });
      }
    }

    return { activeDecisions, supersededOrStaleDecisions, activeDecisionsClean };
  }

  /**
   * Deterministically derive the concrete next action and its justification
   */
  private computeNextAction(params: {
    activeGoal: string | null;
    operationalStatus: WorkstreamOperationalStatus;
    inProgressTasks: WorkstreamTaskItem[];
    pendingTasks: WorkstreamTaskItem[];
    blockedTasks: WorkstreamTaskItem[];
    completedTasks: WorkstreamTaskItem[];
    openBlockers: WorkstreamBlocker[];
    acceptanceCriteria: WorkstreamAcceptanceCriterion[];
    activeDecisions: WorkstreamResolvedDecision[];
    taskById: Map<string, WorkstreamTaskItem>;
    explicitNextAction?: { action: string; rationale: string; targetTaskId?: string } | null;
  }): WorkstreamNextAction {
    const {
      activeGoal,
      operationalStatus,
      inProgressTasks,
      pendingTasks,
      blockedTasks,
      completedTasks,
      openBlockers,
      acceptanceCriteria,
      activeDecisions,
      taskById,
      explicitNextAction,
    } = params;

    const supportingDecisionIds = activeDecisions.map((d) => d.referenceId);
    const blockingReasons = openBlockers.map((b) => `[${b.id}] ${b.description}`);

    if (operationalStatus === "UNINITIALIZED" || (!activeGoal && inProgressTasks.length === 0 && pendingTasks.length === 0 && blockedTasks.length === 0 && completedTasks.length === 0)) {
      return {
        action: null,
        rationale: "Insufficient operational context: activeGoal and workstream tasks are not defined (Invariant 5).",
        readiness: "INSUFFICIENT_CONTEXT",
        blockingReasons,
        supportingDecisionIds,
      };
    }

    if (operationalStatus === "COMPLETED") {
      return {
        action: "All workstream tasks and acceptance criteria are completed with verified evidence.",
        rationale: `Completed ${completedTasks.length} task(s) and satisfied ${acceptanceCriteria.length} acceptance criterion/criteria for goal '${activeGoal}'.`,
        readiness: "ALL_COMPLETED",
        blockingReasons: [],
        supportingDecisionIds,
      };
    }

    // Check if an explicitNextAction override was provided and its target task is not already COMPLETED/CANCELLED/SUPERSEDED
    if (explicitNextAction && explicitNextAction.action) {
      const targetTask = explicitNextAction.targetTaskId
        ? taskById.get(explicitNextAction.targetTaskId)
        : undefined;
      if (
        !targetTask ||
        (targetTask.status !== "COMPLETED" &&
          targetTask.status !== "CANCELLED" &&
          targetTask.status !== "SUPERSEDED")
      ) {
        const isTargetBlocked =
          (targetTask &&
            (targetTask.status === "BLOCKED" ||
              this.isTaskBlockedByDependencies(targetTask, taskById) ||
              openBlockers.some((b) => b.affectedTaskIds?.includes(targetTask.id)))) ||
          operationalStatus === "BLOCKED";

        return {
          action: explicitNextAction.action,
          rationale: explicitNextAction.rationale,
          readiness: isTargetBlocked ? "BLOCKED" : "READY",
          targetTaskId: explicitNextAction.targetTaskId,
          blockingReasons,
          supportingDecisionIds,
        };
      }
    }

    // 1. Prioritize active IN_PROGRESS task that is not blocked by dependencies
    const readyInProgress = inProgressTasks.find(
      (t) => !this.isTaskBlockedByDependencies(t, taskById)
    );
    if (readyInProgress) {
      return {
        action: `Continue and complete in-progress task '${readyInProgress.id}': ${readyInProgress.title}`,
        rationale: `Task '${readyInProgress.id}' is currently IN_PROGRESS with all dependencies satisfied under active goal '${activeGoal || "unspecified"}'.`,
        readiness: "READY",
        targetTaskId: readyInProgress.id,
        blockingReasons,
        supportingDecisionIds,
      };
    }

    // 2. Otherwise pick the first PENDING task whose dependencies are all COMPLETED
    const readyPending = pendingTasks.find(
      (t) => !this.isTaskBlockedByDependencies(t, taskById)
    );
    if (readyPending) {
      return {
        action: `Start pending task '${readyPending.id}': ${readyPending.title}`,
        rationale: `Task '${readyPending.id}' is the next unblocked pending task in queue${readyPending.dependsOn?.length
          ? ` (dependencies completed: ${readyPending.dependsOn.join(", ")})`
          : ""
          }.`,
        readiness: "READY",
        targetTaskId: readyPending.id,
        blockingReasons,
        supportingDecisionIds,
      };
    }

    // 3. If open blockers exist and no unblocked tasks are ready, recommend resolving the primary open blocker
    if (openBlockers.length > 0) {
      const primaryBlocker = openBlockers[0];
      return {
        action: `Resolve open blocker '${primaryBlocker.id}': ${primaryBlocker.description}`,
        rationale: `Workstream execution is blocked by ${openBlockers.length} open blocker(s)${primaryBlocker.affectedTaskIds?.length
          ? ` affecting task(s): ${primaryBlocker.affectedTaskIds.join(", ")}`
          : ""
          }.`,
        readiness: "BLOCKED",
        targetTaskId: primaryBlocker.affectedTaskIds?.[0],
        blockingReasons,
        supportingDecisionIds,
      };
    }

    // 4. If tasks are blocked by uncompleted dependencies
    if (blockedTasks.length > 0 || pendingTasks.length > 0) {
      const candidate = blockedTasks[0] || pendingTasks[0];
      const unmetDeps = (candidate.dependsOn || []).filter((dId) => {
        const dt = taskById.get(dId);
        return !dt || dt.status !== "COMPLETED";
      });
      return {
        action: `Resolve unmet dependencies (${unmetDeps.join(", ") || "blocker"}) for task '${candidate.id}': ${candidate.title}`,
        rationale: `Task '${candidate.id}' cannot proceed until its prerequisite dependencies (${unmetDeps.join(", ") || candidate.blockerReason || "unspecified"}) are completed.`,
        readiness: "BLOCKED",
        targetTaskId: candidate.id,
        blockingReasons:
          unmetDeps.length > 0
            ? unmetDeps.map((d) => `Uncompleted dependency '${d}'`)
            : [candidate.blockerReason || "Task marked BLOCKED"],
        supportingDecisionIds,
      };
    }

    // 5. If all tasks are done but acceptance criteria remain unsatisfied
    const unmetCriterion = acceptanceCriteria.find((ac) => !ac.satisfied);
    if (unmetCriterion) {
      return {
        action: `Verify and record evidence for acceptance criterion '${unmetCriterion.id}': ${unmetCriterion.description}`,
        rationale: `All registered tasks are completed, but acceptance criterion '${unmetCriterion.id}' still requires verification evidence.`,
        readiness: "READY",
        blockingReasons,
        supportingDecisionIds,
      };
    }

    return {
      action: null,
      rationale: `Active goal '${activeGoal}' has no pending tasks or acceptance criteria registered.`,
      readiness: "INSUFFICIENT_CONTEXT",
      blockingReasons,
      supportingDecisionIds,
    };
  }

  /**
   * Perform a comprehensive integrity audit of the WorkstreamState and its derived projections
   */
  public auditWorkstreamIntegrity(params: {
    workstreamState: WorkstreamState;
    rawHandoff?: string | null;
  }): WorkstreamIntegrityAudit {
    const { workstreamState, rawHandoff } = params;
    const issues = [...workstreamState.validation.issues];

    let handoffInSync = true;
    if (workstreamState.operationalStatus !== "UNINITIALIZED") {
      if (!rawHandoff || rawHandoff.trim().length === 0) {
        handoffInSync = false;
        if (!issues.some((i) => i.code === "HANDOFF_DRIFT_DETECTED")) {
          issues.push({
            severity: "WARNING",
            code: "HANDOFF_DRIFT_DETECTED",
            message: "Derived handoff file '.openmemory/handoff.md' is missing while workstream state is initialized.",
            remediation: "Run 'evocara workstream handoff --sync' to project canonical state to handoff.md.",
          });
        }
      } else if (
        workstreamState.activeGoal &&
        !rawHandoff.includes(workstreamState.activeGoal)
      ) {
        handoffInSync = false;
        if (!issues.some((i) => i.code === "HANDOFF_DRIFT_DETECTED")) {
          issues.push({
            severity: "WARNING",
            code: "HANDOFF_DRIFT_DETECTED",
            message: "Derived handoff.md does not reflect current workstream activeGoal.",
            remediation: "Run 'evocara workstream handoff --sync' to synchronize handoff.md.",
          });
        }
      }
    }

    const brokenDecisionReferencesCount = issues.filter(
      (i) => i.code === "BROKEN_DECISION_REFERENCE"
    ).length;
    const supersededDecisionsReferencedCount = issues.filter(
      (i) =>
        i.code === "SUPERSEDED_DECISION_REFERENCED" ||
        i.code === "TEMPORALLY_EXPIRED_DECISION"
    ).length;
    const tasksMissingEvidenceCount = issues.filter(
      (i) => i.code === "COMPLETED_TASK_WITHOUT_EVIDENCE"
    ).length;
    const contradictionsCount = issues.filter(
      (i) => i.code === "CONTRADICTORY_DECISION"
    ).length;
    const dependencyCyclesCount = issues.filter(
      (i) =>
        i.code === "TASK_DEPENDENCY_CYCLE" ||
        i.code === "MISSING_TASK_DEPENDENCY"
    ).length;
    const staleSessionsCount = issues.filter(
      (i) => i.code === "STALE_ACTIVE_SESSION"
    ).length;

    const hasError = issues.some((i) => i.severity === "ERROR");

    return {
      valid: !hasError && workstreamState.validation.valid,
      projectId: workstreamState.projectId,
      workstreamId: workstreamState.workstreamId,
      contractVersion: workstreamState.contractVersion,
      operationalStatus: workstreamState.operationalStatus,
      handoffInSync,
      brokenDecisionReferencesCount,
      supersededDecisionsReferencedCount,
      tasksMissingEvidenceCount,
      contradictionsCount,
      dependencyCyclesCount,
      staleSessionsCount,
      issues,
      auditedAt: new Date().toISOString(),
    };
  }

  /**
   * Build deterministic progressSummary and nextSteps arrays from canonical WorkstreamState
   * for HandoffContinuity projection into .openmemory/handoff.md
   */
  public buildHandoffProjectionInputs(ws: WorkstreamState): {
    activeGoal: string;
    activePhase: string;
    progressSummary: string[];
    nextSteps: string[];
    workstreamMarkdownReport: string;
  } {
    const activeGoal = ws.activeGoal || "UNSPECIFIED (Workstream Goal Not Set)";
    const activePhase = ws.currentStage
      ? `${ws.currentStage} (${ws.operationalStatus})`
      : ws.operationalStatus;

    const progressSummary: string[] = [];
    progressSummary.push(
      `Workstream Contract v${ws.contractVersion} [${ws.workstreamId}] — Status: ${ws.operationalStatus} (Revision ${ws.metadata.stateRevision})`
    );

    if (ws.completedTasks.length > 0) {
      for (const ct of ws.completedTasks) {
        progressSummary.push(
          `[COMPLETED] ${ct.id}: ${ct.title} (Evidence: ${ct.evidenceReference})`
        );
      }
    } else {
      progressSummary.push("Completed Tasks: None recorded yet.");
    }

    if (ws.activeDecisions.length > 0) {
      for (const dec of ws.activeDecisions) {
        progressSummary.push(
          `[ACTIVE DECISION] ${dec.referenceId} (${dec.title}): ${dec.rationale}`
        );
      }
    }

    if (ws.supersededOrStaleDecisions.length > 0) {
      for (const sdec of ws.supersededOrStaleDecisions) {
        progressSummary.push(
          `[SUPERSEDED/EXCLUDED DECISION] ${sdec.referenceId} (${sdec.title}) -> ${sdec.supersededById ? `Replaced by ${sdec.supersededById}` : sdec.lifecycleState
          }`
        );
      }
    }

    const nextSteps: string[] = [];
    if (ws.nextAction.action) {
      nextSteps.push(
        `[NEXT RECOMMENDED ACTION - ${ws.nextAction.readiness}] ${ws.nextAction.action} — Rationale: ${ws.nextAction.rationale}`
      );
    } else {
      nextSteps.push(
        `[NEXT ACTION - ${ws.nextAction.readiness}] ${ws.nextAction.rationale}`
      );
    }

    for (const ip of ws.inProgressTasks) {
      nextSteps.push(`[IN_PROGRESS] ${ip.id}: ${ip.title}`);
    }

    for (const pt of ws.pendingTasks) {
      const deps = pt.dependsOn?.length ? ` (dependsOn: ${pt.dependsOn.join(", ")})` : "";
      nextSteps.push(`[PENDING] ${pt.id}: ${pt.title}${deps}`);
    }

    for (const bt of ws.blockedTasks) {
      nextSteps.push(
        `[BLOCKED TASK] ${bt.id}: ${bt.title} (${bt.blockerReason || "blocked"})`
      );
    }

    const openBlockers = ws.blockers.filter((b) => b.status === "OPEN");
    for (const blk of openBlockers) {
      nextSteps.push(
        `[OPEN BLOCKER - ${blk.severity}] ${blk.id}: ${blk.description}`
      );
    }

    const lines: string[] = [
      `# Evocara Workstream Continuity Handoff — ${ws.projectId}`,
      "",
      `**Workstream ID:** \`${ws.workstreamId}\` | **Contract Version:** \`v${ws.contractVersion}\` | **Revision:** \`${ws.metadata.stateRevision}\``,
      `**Operational Status:** \`${ws.operationalStatus}\` | **Workflow Stage:** \`${ws.currentStage || "N/A"}\``,
      `**Active Goal:** ${activeGoal}`,
      `**Last Updated:** ${ws.metadata.updatedAt || "Never"} (by \`${ws.metadata.lastUpdatedByAgentId || "N/A"}\`)`,
      "",
      `## Recommended Next Action`,
      `* **Readiness:** \`${ws.nextAction.readiness}\``,
      `* **Action:** ${ws.nextAction.action || "None (Insufficient Context)"}`,
      `* **Rationale:** ${ws.nextAction.rationale}`,
      ...(ws.nextAction.targetTaskId ? [`* **Target Task:** \`${ws.nextAction.targetTaskId}\``] : []),
      ...(ws.nextAction.supportingDecisionIds.length > 0
        ? [`* **Governing Decisions:** ${ws.nextAction.supportingDecisionIds.map((id) => `\`${id}\``).join(", ")}`]
        : []),
      "",
      `## Acceptance Criteria (${ws.acceptanceCriteria.filter((c) => c.satisfied).length}/${ws.acceptanceCriteria.length})`,
      ...(ws.acceptanceCriteria.length > 0
        ? ws.acceptanceCriteria.map(
          (ac) =>
            `* [${ac.satisfied ? "x" : " "}] **${ac.id}**: ${ac.description}${ac.evidenceReference ? ` *(Evidence: \`${ac.evidenceReference}\`)*` : ""
            }`
        )
        : ["* *(No acceptance criteria registered)*"]),
      "",
      `## Active Decisions (${ws.activeDecisions.length})`,
      ...(ws.activeDecisions.length > 0
        ? ws.activeDecisions.map(
          (d) =>
            `* **\`${d.referenceId}\` — ${d.title}** [\`${d.lifecycleState}\` / \`${d.epistemicStatus}\`]: ${d.summary} *(Rationale: ${d.rationale})*`
        )
        : ["* *(No active decisions linked)*"]),
      ...(ws.supersededOrStaleDecisions.length > 0
        ? [
          "",
          `## Superseded or Excluded Decisions (${ws.supersededOrStaleDecisions.length})`,
          ...ws.supersededOrStaleDecisions.map(
            (d) =>
              `* ~~**\`${d.referenceId}\` — ${d.title}**~~ [\`${d.lifecycleState}\`]: ${d.statusNote || "Superseded"
              }`
          ),
        ]
        : []),
      "",
      `## Completed Work with Verifiable Evidence (${ws.completedTasks.length})`,
      ...(ws.completedTasks.length > 0
        ? ws.completedTasks.map(
          (t) =>
            `* **\`${t.id}\` — ${t.title}**: ${t.completionSummary || "Completed"} *(Evidence: \`${t.evidenceReference}\`, Verified: ${t.verifiedAt})*`
        )
        : ["* *(No completed tasks yet)*"]),
      "",
      `## In-Progress & Pending Work (${ws.inProgressTasks.length + ws.pendingTasks.length + ws.blockedTasks.length})`,
      ...[...ws.inProgressTasks, ...ws.pendingTasks, ...ws.blockedTasks].map(
        (t) =>
          `* [\`${t.status}\`] **\`${t.id}\` — ${t.title}**${t.dependsOn?.length ? ` *(dependsOn: ${t.dependsOn.join(", ")})*` : ""
          }${t.blockerReason ? ` *(Blocker: ${t.blockerReason})*` : ""}`
      ),
      ...(ws.inProgressTasks.length + ws.pendingTasks.length + ws.blockedTasks.length === 0
        ? ["* *(No pending or in-progress tasks)*"]
        : []),
      "",
      `## Blockers (${openBlockers.length} Open)`,
      ...(openBlockers.length > 0
        ? openBlockers.map(
          (b) =>
            `* [\`${b.severity}\`] **\`${b.id}\`**: ${b.description}${b.affectedTaskIds?.length ? ` *(Affects: ${b.affectedTaskIds.join(", ")})*` : ""
            }`
        )
        : ["* *(No open blockers)*"]),
      ...(ws.validation.issues.length > 0
        ? [
          "",
          `## Diagnostic Signals & Alerts (${ws.validation.issues.length})`,
          ...ws.validation.issues.map(
            (iss) => `* [\`${iss.severity}\` / \`${iss.code}\`] ${iss.message}`
          ),
        ]
        : []),
    ];

    return {
      activeGoal,
      activePhase,
      progressSummary,
      nextSteps,
      workstreamMarkdownReport: lines.join("\n") + "\n",
    };
  }
}
