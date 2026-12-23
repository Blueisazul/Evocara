import * as fs from "fs";
import * as path from "path";
import {
  TaskState,
  AgentTask,
  DelegateCoordinationTaskParams,
  DelegateCoordinationTaskResult,
  TaskGraphSyncParams,
  TaskGraphSyncResult,
  TaskCycleDiagnostic,
  WorkstreamState,
  WorkstreamQueryOptions,
  WorkstreamInitParams,
  WorkstreamUpdateParams,
  WorkstreamIntegrityAudit,
  ProjectState,
  ResearchRecord,
  ADRRecord,
  TMSAnalysisResult,
} from "../types";
import { TaskDAG } from "../domains/task-dag";
import { WorkstreamContractManager } from "../domains/workstream-contract";
import { isProcessDead } from "../core/persistence-engine";
import { IStoragePersistenceAdapter } from "../adapters/storage-persistence-adapter.interface";

/**
 * Workstream Task Subsystem Dependencies Contract (WO-EVO-06-TASKS)
 * Explicit, typed, decoupled contract defining all state, lock, persistence,
 * handoff, cross-domain queries and event services required by the Workstream and Tasks domain.
 */
export interface IWorkstreamTaskSubsystemDependencies {
  /** Retrieves or initializes the current ProjectState */
  getOrInitProjectState: () => ProjectState;

  /** Persists modified ProjectState to storage atomically */
  saveProjectState: (state: ProjectState) => void;

  /** Ensures storage directory structure exists */
  ensureStorageStructure: () => void;

  /** Returns canonical project name derived from root or configuration */
  deriveProjectName: () => string;

  /** Executes an operation within state transaction lock */
  withStateLock: <T>(operation: () => T, agentId?: string) => T;

  /** Executes an async operation within state transaction lock */
  withStateLockAsync: <T>(operation: () => Promise<T>, agentId?: string) => Promise<T>;

  /** Structured event logger (sync) */
  logEvent: (
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string
  ) => void;

  /** Structured event logger (async) */
  logEventAsync?: (
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string
  ) => Promise<void>;

  /** Advisory lock acquire primitive with wait timeout */
  acquireLockWithWait: (
    resourceKey: string,
    agentId: string,
    waitTimeoutMs?: number,
    ttlMs?: number
  ) => { acquired: boolean; reason?: string; lockInfo?: unknown };

  /** Advisory lock release primitive */
  releaseLock: (resourceKey: string, agentId: string) => boolean;

  /** Supplies directory where lock files reside (.openmemory/locks) */
  getLocksDir: () => string;

  /** Physical directory path for .openmemory root */
  openmemoryDir?: string;

  /** Supplies the active persistence adapter (JSON or SQLite) */
  getPersistenceAdapter?: () => IStoragePersistenceAdapter | null | undefined;

  /** Synchronizes handoff projection into handoff.md */
  internalUpdateHandoff: (update: {
    activeGoal?: string;
    activePhase?: string;
    progressSummary?: string[];
    nextSteps?: string[];
  }) => string;

  /** Reads raw handoff.md content in read-only mode */
  readRawHandoffReadOnly: () => string | null;

  /** Reads raw project-state.json content in read-only mode */
  readRawProjectStateReadOnly: () => any;

  /** Read-only cross-domain supplier for research records */
  listResearchesReadOnly: () => ResearchRecord[];

  /** Read-only cross-domain supplier for ADR records */
  listADRsReadOnly: () => ADRRecord[];

  /** Domain analyzer for TMS truth maintenance evaluation */
  analyzeTMS: (researches: ResearchRecord[]) => TMSAnalysisResult;

  /** Domain logic provider for Task DAG algorithms (optional, default provided) */
  taskDAG?: TaskDAG;

  /** Domain logic provider for Workstream Contract algorithms (optional, default provided) */
  workstreamContract?: WorkstreamContractManager;
}

/**
 * WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
 *
 * Encapsulates:
 * 1. Project operational workstream state, lifecycles, and monotonic state revisions (G40).
 * 2. Multi-agent coordination task creation, listing, and filtering (F10 & F12.5).
 * 3. Atomic task claims with advisory locking, session validation, and workstream sync (F12.4-A & G43).
 * 4. Task status transitions with verifiable evidence enforcement (G40 Invariant 3).
 * 5. Multi-session cross-agent task delegation with immutable provenance history (G43).
 * 6. Task DAG dependency graph operations, pre-persistence DFS cycle prevention, and cycle repair (F13.1-A).
 * 7. Bidirectional task graph synchronization and deterministic reconciliation with WorkstreamState (G43).
 * 8. Multi-process crash recovery and stale advisory lock reclamation (G44).
 * 9. Deterministic handoff projection to .openmemory/handoff.md.
 * 10. Workstream integrity auditing and diagnostic reporting.
 */
export class WorkstreamTaskSubsystem {
  private deps: IWorkstreamTaskSubsystemDependencies;
  public readonly taskDAG: TaskDAG;
  public readonly workstreamContract: WorkstreamContractManager;

  constructor(deps: IWorkstreamTaskSubsystemDependencies) {
    this.deps = deps;
    this.taskDAG = deps.taskDAG || new TaskDAG();
    this.workstreamContract = deps.workstreamContract || new WorkstreamContractManager();
  }

  // =========================================================================
  // LEGACY ACTIVE TASKS (ProjectState.activeTasks)
  // =========================================================================

  /**
   * Add active task to project state (F3.4-004)
   */
  public addTask(
    description: string,
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED" = "PENDING"
  ): TaskState {
    const state = this.deps.getOrInitProjectState();
    const nextNum = state.activeTasks.length + 1;
    const id = `TASK-${String(nextNum).padStart(3, "0")}`;
    const newTask: TaskState = { id, description, status };
    state.activeTasks.push(newTask);
    this.deps.saveProjectState(state);
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter && adapter.backendName === "sqlite") {
      try {
        adapter.saveTask({
          id: newTask.id,
          title: newTask.description,
          description: newTask.description,
          status: newTask.status,
          createdAgentId: "system",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (_) {}
    }
    return newTask;
  }

  /**
   * Update active task status in project state (F3.4-004)
   */
  public updateTaskStatus(
    id: string,
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED"
  ): TaskState {
    const state = this.deps.getOrInitProjectState();
    const task = state.activeTasks.find((t) => t.id === id);
    if (!task) {
      throw new Error(`Task with id '${id}' not found`);
    }
    task.status = status;
    this.deps.saveProjectState(state);
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter && adapter.backendName === "sqlite") {
      try {
        const existing = adapter.getTask(id);
        adapter.saveTask({
          id: task.id,
          title: task.description,
          description: task.description,
          status: task.status,
          createdAgentId: existing?.createdAgentId || "system",
          assignedAgentId: existing?.assignedAgentId,
          assignedSessionId: existing?.assignedSessionId,
          createdAt: existing?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (_) {}
    }
    return task;
  }

  // =========================================================================
  // COORDINATION TASKS & DAG (F10, F12.4, F12.5, G43, G44)
  // =========================================================================

  /**
   * Coordination Tasks: Create a new multi-agent task (F10 & F12.5)
   */
  public createCoordinationTask(taskData: {
    title: string;
    description: string;
    createdAgentId: string;
    assignedAgentId?: string;
    dependsOn?: string[];
  }): AgentTask {
    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      const record = this.taskDAG.createTask(
        state,
        taskData,
        (type, payload, agentId, sessionId) => this.deps.logEvent(type, payload, agentId, sessionId)
      );
      this.deps.saveProjectState(state);
      const adapter = this.deps.getPersistenceAdapter?.();
      if (adapter && adapter.backendName === "sqlite") {
        try {
          adapter.saveTask(record);
        } catch (err) {
          console.warn("[OpenMemory Storage] Failed to persist task to SQLite adapter:", err);
        }
      }
      return record;
    }, taskData.createdAgentId);
  }

  public async createCoordinationTaskAsync(taskData: {
    title: string;
    description: string;
    createdAgentId: string;
    assignedAgentId?: string;
    dependsOn?: string[];
  }): Promise<AgentTask> {
    const record = this.createCoordinationTask(taskData);
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter?.saveTaskAsync && adapter.backendName === "sqlite") {
      await adapter.saveTaskAsync(record);
    }
    return record;
  }

  /**
   * Coordination Tasks: List tasks with filters (F10 - Capability 3)
   */
  public listCoordinationTasks(filters?: {
    status?: string;
    assignedAgentId?: string;
    createdAgentId?: string;
  }): AgentTask[] {
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter && adapter.backendName === "sqlite") {
      let tasks = adapter.listTasks();
      if (filters) {
        if (filters.status) tasks = tasks.filter((t) => t.status === filters.status);
        if (filters.assignedAgentId) tasks = tasks.filter((t) => t.assignedAgentId === filters.assignedAgentId);
        if (filters.createdAgentId) tasks = tasks.filter((t) => t.createdAgentId === filters.createdAgentId);
      }
      if (tasks && tasks.length > 0) return tasks;
    }
    const state = this.deps.getOrInitProjectState();
    return this.taskDAG.listTasks(state, filters);
  }

  public async listCoordinationTasksAsync(filters?: {
    status?: string;
    assignedAgentId?: string;
    createdAgentId?: string;
  }): Promise<AgentTask[]> {
    return this.listCoordinationTasks(filters);
  }

  /**
   * Coordination Tasks: Claim a pending task atomically using advisory locks and session ownership authorization (F10, F12.4-A & F12.5)
   */
  public claimCoordinationTask(
    taskId: string,
    agentId: string,
    sessionId: string
  ): { success: boolean; task?: AgentTask; reason?: string } {
    if (!sessionId || typeof sessionId !== "string" || sessionId.trim().length === 0) {
      return {
        success: false,
        reason: "Missing required sessionId for claimCoordinationTask: sessionId must be provided as a non-empty string",
      };
    }

    const lockName = `task_${taskId}`;
    const lockRes = this.deps.acquireLockWithWait(lockName, agentId, 5000, 3000);

    if (!lockRes.acquired) {
      return {
        success: false,
        reason: `Lock '${lockName}' could not be acquired by agent '${agentId}' (task is locked by another process)`,
      };
    }

    try {
      return this.deps.withStateLock(() => {
        const state = this.deps.getOrInitProjectState();
        const result = this.taskDAG.claimTask(
          state,
          taskId,
          agentId,
          sessionId,
          (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
        );
        if (result.success) {
          // G43: Synchronize claim to workstream if initialized
          if (state.workstream && Array.isArray(state.workstream.tasks)) {
            const wsTask = state.workstream.tasks.find((w) => w.id === taskId);
            if (wsTask) {
              wsTask.status = "IN_PROGRESS";
              wsTask.assignedAgentId = agentId;
              wsTask.updatedAt = result.task?.updatedAt || new Date().toISOString();
              state.workstream.updatedAt = wsTask.updatedAt;
              state.workstream.stateRevision = (state.workstream.stateRevision || 0) + 1;
            }
          }
          this.deps.saveProjectState(state);
          const adapter = this.deps.getPersistenceAdapter?.();
          if (adapter && adapter.backendName === "sqlite" && result.task) {
            try {
              adapter.saveTask(result.task);
            } catch (_) {}
          }
        }
        return result;
      }, agentId);
    } finally {
      this.deps.releaseLock(lockName, agentId);
    }
  }

  public async claimCoordinationTaskAsync(
    taskId: string,
    agentId: string,
    sessionId: string
  ): Promise<{ success: boolean; task?: AgentTask; reason?: string }> {
    if (!sessionId || typeof sessionId !== "string" || sessionId.trim().length === 0) {
      return {
        success: false,
        reason: "Missing required sessionId for claimCoordinationTask: sessionId must be provided as a non-empty string",
      };
    }

    const lockName = `task_${taskId}`;
    const lockRes = this.deps.acquireLockWithWait(lockName, agentId, 5000, 3000);

    if (!lockRes.acquired) {
      return {
        success: false,
        reason: `Lock '${lockName}' could not be acquired by agent '${agentId}' (task is locked by another process)`,
      };
    }

    try {
      return await this.deps.withStateLockAsync(async () => {
        const state = this.deps.getOrInitProjectState();
        const result = this.taskDAG.claimTask(
          state,
          taskId,
          agentId,
          sessionId,
          (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
        );
        if (result.success) {
          if (state.workstream && Array.isArray(state.workstream.tasks)) {
            const wsTask = state.workstream.tasks.find((w) => w.id === taskId);
            if (wsTask) {
              wsTask.status = "IN_PROGRESS";
              wsTask.assignedAgentId = agentId;
              wsTask.updatedAt = result.task?.updatedAt || new Date().toISOString();
              state.workstream.updatedAt = wsTask.updatedAt;
              state.workstream.stateRevision = (state.workstream.stateRevision || 0) + 1;
            }
          }
          this.deps.saveProjectState(state);
          const adapter = this.deps.getPersistenceAdapter?.();
          if (adapter && adapter.backendName === "sqlite" && result.task) {
            try {
              if (adapter.saveTaskAsync) {
                await adapter.saveTaskAsync(result.task);
              } else {
                adapter.saveTask(result.task);
              }
            } catch (_) {}
          }
        }
        return result;
      }, agentId);
    } finally {
      this.deps.releaseLock(lockName, agentId);
    }
  }

  /**
   * Coordination Tasks: Update coordination task status and result summary with mandatory ownership verification (F12.4-A)
   */
  public updateCoordinationTaskStatus(
    taskId: string,
    status: "IN_PROGRESS" | "COMPLETED" | "FAILED" | "CANCELLED",
    agentId: string,
    sessionId: string,
    resultSummary?: string,
    evidenceReference?: string
  ): AgentTask {
    const lockName = `task_${taskId}`;
    const lockRes = this.deps.acquireLockWithWait(lockName, agentId, 5000, 3000);
    try {
      return this.deps.withStateLock(() => {
        const state = this.deps.getOrInitProjectState();
        const task = this.taskDAG.updateStatus(
          state,
          taskId,
          status,
          agentId,
          sessionId,
          resultSummary,
          (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
        );
        if (evidenceReference && evidenceReference.trim().length > 0) {
          task.evidenceReference = evidenceReference.trim();
        }
        // G43: Synchronize update to workstream if initialized
        if (state.workstream && Array.isArray(state.workstream.tasks)) {
          const wsTask = state.workstream.tasks.find((w) => w.id === taskId);
          if (wsTask) {
            wsTask.status = status === "FAILED" ? "BLOCKED" : status;
            if (status === "COMPLETED") {
              wsTask.completedAt = task.completedAt || new Date().toISOString();
              wsTask.completedByAgentId = agentId;
              wsTask.completedInSessionId = sessionId;
              wsTask.completionSummary = resultSummary;
              wsTask.evidenceReference = task.evidenceReference || resultSummary || `Verified by session ${sessionId}`;
              wsTask.verifiedAt = wsTask.completedAt;
            }
            wsTask.updatedAt = task.updatedAt;
            state.workstream.updatedAt = task.updatedAt;
            state.workstream.stateRevision = (state.workstream.stateRevision || 0) + 1;
          }
        }
        this.deps.saveProjectState(state);
        const adapter = this.deps.getPersistenceAdapter?.();
        if (adapter && adapter.backendName === "sqlite") {
          try {
            adapter.saveTask(task);
          } catch (_) {}
        }
        return task;
      }, agentId);
    } finally {
      if (lockRes.acquired) {
        this.deps.releaseLock(lockName, agentId);
      }
    }
  }

  public async updateCoordinationTaskStatusAsync(
    taskId: string,
    status: "IN_PROGRESS" | "COMPLETED" | "FAILED" | "CANCELLED",
    agentId: string,
    sessionId: string,
    resultSummary?: string,
    evidenceReference?: string
  ): Promise<AgentTask> {
    const lockName = `task_${taskId}`;
    const lockRes = this.deps.acquireLockWithWait(lockName, agentId, 5000, 3000);
    try {
      return await this.deps.withStateLockAsync(async () => {
        const state = this.deps.getOrInitProjectState();
        const task = this.taskDAG.updateStatus(
          state,
          taskId,
          status,
          agentId,
          sessionId,
          resultSummary,
          (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
        );
        if (evidenceReference && evidenceReference.trim().length > 0) {
          task.evidenceReference = evidenceReference.trim();
        }
        if (state.workstream && Array.isArray(state.workstream.tasks)) {
          const wsTask = state.workstream.tasks.find((w) => w.id === taskId);
          if (wsTask) {
            wsTask.status = status === "FAILED" ? "BLOCKED" : status;
            if (status === "COMPLETED") {
              wsTask.completedAt = task.completedAt || new Date().toISOString();
              wsTask.completedByAgentId = agentId;
              wsTask.completedInSessionId = sessionId;
              wsTask.completionSummary = resultSummary;
              wsTask.evidenceReference = task.evidenceReference || resultSummary || `Verified by session ${sessionId}`;
              wsTask.verifiedAt = wsTask.completedAt;
            }
            wsTask.updatedAt = task.updatedAt;
            state.workstream.updatedAt = task.updatedAt;
            state.workstream.stateRevision = (state.workstream.stateRevision || 0) + 1;
          }
        }
        this.deps.saveProjectState(state);
        const adapter = this.deps.getPersistenceAdapter?.();
        if (adapter && adapter.backendName === "sqlite") {
          try {
            if (adapter.saveTaskAsync) {
              await adapter.saveTaskAsync(task);
            } else {
              adapter.saveTask(task);
            }
          } catch (_) {}
        }
        return task;
      }, agentId);
    } finally {
      if (lockRes.acquired) {
        this.deps.releaseLock(lockName, agentId);
      }
    }
  }

  /**
   * Coordination Tasks: Delegate task across agents/sessions (G43).
   * Atomically transfers task assignment using advisory lock, enforces session validity,
   * captures delegation history, and synchronizes with WorkstreamState if present.
   */
  public delegateCoordinationTask(
    params: DelegateCoordinationTaskParams
  ): DelegateCoordinationTaskResult {
    const { taskId, callerAgentId, fromAgentId, projectId } = params;
    const actor = callerAgentId || fromAgentId || "SYSTEM";

    // Enforce project isolation fail-closed
    this.workstreamContract.validateProjectIsolation(this.deps.deriveProjectName(), projectId);

    const lockName = `task_${taskId}`;
    const lockRes = this.deps.acquireLockWithWait(lockName, actor, 5000, 3000);
    if (!lockRes.acquired) {
      return {
        success: false,
        reason: `Lock '${lockName}' could not be acquired by agent '${actor}' (task is locked by another process)`,
      };
    }

    try {
      return this.deps.withStateLock(() => {
        const state = this.deps.getOrInitProjectState();
        const result = this.taskDAG.delegateTask(
          state,
          params,
          (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
        );

        if (result.success && result.task) {
          // G43: Synchronize to workstream if initialized
          if (state.workstream && Array.isArray(state.workstream.tasks)) {
            const wsTask = state.workstream.tasks.find((w) => w.id === taskId);
            if (wsTask) {
              wsTask.assignedAgentId = result.task.assignedAgentId;
              wsTask.status = result.task.status === "FAILED" ? "BLOCKED" : result.task.status;
              wsTask.updatedAt = result.task.updatedAt;
              state.workstream.updatedAt = result.task.updatedAt;
              state.workstream.stateRevision = (state.workstream.stateRevision || 0) + 1;
            }
          }
          this.deps.saveProjectState(state);
        }
        return result;
      }, actor);
    } finally {
      this.deps.releaseLock(lockName, actor);
    }
  }

  /**
   * Task Graph DAG: Synchronize task graph with WorkstreamState (G43).
   * Reconciles coordination tasks and workstream tasks, preserves DAG dependencies,
   * prevents cycle injection, and guarantees deterministic idempotency.
   */
  public syncTaskGraphWithWorkstream(
    params?: TaskGraphSyncParams
  ): TaskGraphSyncResult {
    const actor = params?.agentId || "SYSTEM";
    // Project boundary isolation
    this.workstreamContract.validateProjectIsolation(this.deps.deriveProjectName(), params?.projectId);

    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      const result = this.taskDAG.syncWithWorkstream(
        state,
        this.deps.deriveProjectName(),
        params,
        (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
      );

      if (result.success && !params?.dryRun) {
        this.deps.saveProjectState(state);
      }
      return result;
    }, actor);
  }

  /**
   * Task Graph DAG: Analyze active coordination tasks for cyclic dependencies.
   * Returns diagnostic status without mutating state on disk. (F13.1-A)
   */
  public getTaskGraphStatus(): TaskCycleDiagnostic {
    const state = this.deps.getOrInitProjectState();
    return this.taskDAG.getGraphStatus(state);
  }

  /**
   * Coordination Tasks: Proactively recover stale advisory coordination locks (G44).
   * Identifies orphaned lock files whose owning process has terminated (ESRCH) or whose TTL has expired.
   */
  public recoverStaleCoordinationLocks(olderThanMs: number = 0): {
    recoveredCount: number;
    staleLocks: Array<{ file: string; pid?: number; owner?: string; reason: string }>;
  } {
    this.deps.ensureStorageStructure();
    const locksDir = this.deps.getLocksDir();
    if (!fs.existsSync(locksDir)) {
      return { recoveredCount: 0, staleLocks: [] };
    }

    const files = fs.readdirSync(locksDir);
    const now = Date.now();
    const staleList: Array<{ file: string; pid?: number; owner?: string; reason: string }> = [];
    let recoveredCount = 0;

    for (const file of files) {
      if (!file.endsWith(".lock")) continue;
      const filePath = path.join(locksDir, file);
      try {
        const fileContent = fs.readFileSync(filePath, "utf-8");
        const data = JSON.parse(fileContent);
        const pid = data.pid;
        const owner = data.owner;
        const deadProcess = isProcessDead(pid);
        let exp = typeof data.expiresAt === "number" ? data.expiresAt : undefined;
        let isStale = false;
        let reason = "";

        if (deadProcess) {
          isStale = true;
          reason = `Process with PID ${pid} is dead (ESRCH)`;
        } else if (exp !== undefined && exp <= now) {
          isStale = true;
          reason = `TTL expired (expiresAt: ${new Date(exp).toISOString()})`;
        } else if (olderThanMs > 0) {
          const stat = fs.statSync(filePath);
          if (now - stat.mtimeMs >= olderThanMs) {
            isStale = true;
            reason = `Exceeded max age threshold (${olderThanMs}ms)`;
          }
        }

        if (isStale) {
          staleList.push({ file, pid, owner, reason });
          try {
            fs.unlinkSync(filePath);
            recoveredCount++;
          } catch (_) {}
        }
      } catch (_) {
        try {
          fs.unlinkSync(filePath);
          recoveredCount++;
          staleList.push({ file, reason: "Unparseable or corrupt lock file" });
        } catch (_) {}
      }
    }

    return { recoveredCount, staleLocks: staleList };
  }

  /**
   * Task Graph DAG: Explicitly repair an invalid task graph by removing a dependency edge (F13.1-A).
   * Authority restricted to HUMAN_OPERATOR, LEAD_AGENT, or Task Owner.
   * Runs DFS validation post-repair and before persistence.
   */
  public removeTaskDependency(
    taskId: string,
    dependencyTaskId: string,
    actorId: string,
    sessionId: string,
    repairRationale: string,
    actorRole?: "HUMAN_OPERATOR" | "LEAD_AGENT" | "WORKER_AGENT"
  ): { success: boolean; task?: AgentTask; reason?: string } {
    if (!repairRationale || typeof repairRationale !== "string" || repairRationale.trim().length === 0) {
      return { success: false, reason: "Repair rejected: repairRationale is mandatory and cannot be empty." };
    }

    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      const result = this.taskDAG.removeDependency(
        state,
        taskId,
        dependencyTaskId,
        actorId,
        sessionId,
        repairRationale,
        actorRole,
        (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
      );
      if (result.success) {
        this.deps.saveProjectState(state);
      }
      return result;
    }, actorId);
  }

  /**
   * Task Graph DAG: Add a dependency edge to an existing coordination task (F13.1-A).
   * Validates target existence and runs pre-persistence DFS cycle prevention.
   */
  public addTaskDependency(
    taskId: string,
    dependencyTaskId: string,
    actorId: string,
    sessionId: string
  ): { success: boolean; task?: AgentTask; reason?: string } {
    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      const result = this.taskDAG.addDependency(
        state,
        taskId,
        dependencyTaskId,
        actorId,
        sessionId,
        (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId)
      );
      if (result.success) {
        this.deps.saveProjectState(state);
      }
      return result;
    }, actorId);
  }

  // =========================================================================
  // WORKSTREAM STATE CONTRACT (G40)
  // =========================================================================

  /**
   * Retrieve and deterministically reconstruct the active WorkstreamState for this project (G40).
   * Pure read-only operation: guaranteed zero disk mutations.
   */
  public getWorkstreamState(options?: WorkstreamQueryOptions): WorkstreamState {
    const canonicalProjectId = this.deps.deriveProjectName();
    this.workstreamContract.validateProjectIsolation(canonicalProjectId, options?.projectId);

    const rawProjectState = this.deps.readRawProjectStateReadOnly();
    const researches = this.deps.listResearchesReadOnly();
    const adrs = this.deps.listADRsReadOnly();
    const tmsAnalysis = this.deps.analyzeTMS(researches);
    const rawHandoff = this.deps.readRawHandoffReadOnly();

    return this.workstreamContract.reconstructWorkstreamState({
      rawProjectState,
      canonicalProjectId,
      requestedProjectId: options?.projectId,
      researches,
      adrs,
      tmsAnalysis,
      rawHandoff,
      asOfValidTime: options?.asOfValidTime,
      asOfSystemTime: options?.asOfSystemTime,
    });
  }

  /**
   * Synchronize derived .openmemory/handoff.md projection from canonical WorkstreamState
   * while preserving human-owned sections verbatim.
   */
  public syncHandoffFromWorkstream(
    ws: WorkstreamState,
    agentId?: string,
    sessionId?: string
  ): string {
    const projection = this.workstreamContract.buildHandoffProjectionInputs(ws);
    const updatedMarkdown = this.deps.internalUpdateHandoff({
      activeGoal: projection.activeGoal,
      activePhase: projection.activePhase,
      progressSummary: projection.progressSummary,
      nextSteps: projection.nextSteps,
    });
    this.deps.logEvent(
      "workstream.handoff_projected",
      {
        workstreamId: ws.workstreamId,
        projectId: ws.projectId,
        stateRevision: ws.metadata.stateRevision,
      },
      agentId || "system",
      sessionId
    );
    return updatedMarkdown;
  }

  /**
   * Validate session authorization when sessionId is registered in ProjectState
   */
  private validateWorkstreamActor(
    state: ProjectState,
    agentId: string,
    sessionId: string | undefined,
    operationName: string
  ): void {
    if (!agentId || typeof agentId !== "string" || agentId.trim().length === 0) {
      throw new Error(`Missing required agentId for ${operationName}.`);
    }
    if (sessionId && Array.isArray(state.sessions) && state.sessions.length > 0) {
      const existingSession = state.sessions.find((s) => s.id === sessionId);
      if (existingSession) {
        if (existingSession.agentId !== agentId) {
          throw new Error(
            `Authorization failed for ${operationName}: caller agent '${agentId}' does not match session assigned agent '${existingSession.agentId}'.`
          );
        }
        if (existingSession.status !== "ACTIVE" && existingSession.status !== "IDLE") {
          throw new Error(
            `Authorization failed for ${operationName}: session '${sessionId}' is in terminal/unauthorized status '${existingSession.status}' (must be ACTIVE or IDLE).`
          );
        }
      }
    }
  }

  /**
   * Initialize or re-initialize the canonical WorkstreamState contract (G40).
   */
  public initWorkstreamState(
    params: WorkstreamInitParams,
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    this.deps.ensureStorageStructure();
    const canonicalProjectId = this.deps.deriveProjectName();
    this.workstreamContract.validateProjectIsolation(canonicalProjectId, params?.projectId);

    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      this.validateWorkstreamActor(state, agentId, sessionId, "initWorkstreamState");

      const persistedWs = this.workstreamContract.applyWorkstreamMutation({
        currentState: state,
        canonicalProjectId,
        updates: params || {},
        agentId,
        sessionId,
        isInit: true,
      });

      state.workstream = persistedWs;
      if (persistedWs.activeGoal) {
        state.activeGoal = persistedWs.activeGoal;
      }
      this.deps.saveProjectState(state);

      this.deps.logEvent(
        "workstream.initialized",
        {
          workstreamId: persistedWs.workstreamId,
          projectId: canonicalProjectId,
          activeGoal: persistedWs.activeGoal,
          tasksCount: persistedWs.tasks.length,
          decisionRefsCount: persistedWs.decisionRefs.length,
          stateRevision: persistedWs.stateRevision,
        },
        agentId,
        sessionId
      );

      let ws = this.getWorkstreamState({ projectId: canonicalProjectId });
      if (params?.syncHandoff !== false) {
        this.syncHandoffFromWorkstream(ws, agentId, sessionId);
        ws = this.getWorkstreamState({ projectId: canonicalProjectId });
      }
      return ws;
    }, agentId);
  }

  /**
   * Update the canonical WorkstreamState contract atomically and idempotently (G40).
   */
  public updateWorkstreamState(
    updates: WorkstreamUpdateParams,
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    this.deps.ensureStorageStructure();
    const canonicalProjectId = this.deps.deriveProjectName();
    this.workstreamContract.validateProjectIsolation(canonicalProjectId, updates?.projectId);

    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      this.validateWorkstreamActor(state, agentId, sessionId, "updateWorkstreamState");

      const prevRevision = state.workstream?.stateRevision || 0;
      const persistedWs = this.workstreamContract.applyWorkstreamMutation({
        currentState: state,
        canonicalProjectId,
        updates: updates || {},
        agentId,
        sessionId,
        isInit: false,
      });

      state.workstream = persistedWs;
      if (persistedWs.activeGoal) {
        state.activeGoal = persistedWs.activeGoal;
      }
      this.deps.saveProjectState(state);

      if (Array.isArray(updates.completeTasks) && updates.completeTasks.length > 0) {
        for (const ct of updates.completeTasks) {
          this.deps.logEvent(
            "workstream.task_completed",
            {
              workstreamId: persistedWs.workstreamId,
              taskId: ct.taskId,
              evidenceReference: ct.evidenceReference,
            },
            agentId,
            sessionId
          );
        }
      }

      if (Array.isArray(updates.supersedeTasks) && updates.supersedeTasks.length > 0) {
        for (const st of updates.supersedeTasks) {
          this.deps.logEvent(
            "workstream.task_superseded",
            {
              workstreamId: persistedWs.workstreamId,
              taskId: st.taskId,
              supersededByTaskId: st.supersededByTaskId || st.newTask?.id,
            },
            agentId,
            sessionId
          );
        }
      }

      this.deps.logEvent(
        "workstream.updated",
        {
          workstreamId: persistedWs.workstreamId,
          projectId: canonicalProjectId,
          stateRevision: persistedWs.stateRevision,
          idempotentNoOp: persistedWs.stateRevision === prevRevision,
        },
        agentId,
        sessionId
      );

      let ws = this.getWorkstreamState({ projectId: canonicalProjectId });
      if (updates?.syncHandoff !== false) {
        this.syncHandoffFromWorkstream(ws, agentId, sessionId);
        ws = this.getWorkstreamState({ projectId: canonicalProjectId });
      }
      return ws;
    }, agentId);
  }

  public async updateWorkstreamStateAsync(
    updates: WorkstreamUpdateParams,
    agentId: string,
    sessionId?: string
  ): Promise<WorkstreamState> {
    this.deps.ensureStorageStructure();
    const canonicalProjectId = this.deps.deriveProjectName();
    this.workstreamContract.validateProjectIsolation(canonicalProjectId, updates?.projectId);

    return this.deps.withStateLockAsync(async () => {
      const state = this.deps.getOrInitProjectState();
      this.validateWorkstreamActor(state, agentId, sessionId, "updateWorkstreamState");

      const prevRevision = state.workstream?.stateRevision || 0;
      const persistedWs = this.workstreamContract.applyWorkstreamMutation({
        currentState: state,
        canonicalProjectId,
        updates: updates || {},
        agentId,
        sessionId,
        isInit: false,
      });

      state.workstream = persistedWs;
      if (persistedWs.activeGoal) {
        state.activeGoal = persistedWs.activeGoal;
      }
      this.deps.saveProjectState(state);

      const adapter = this.deps.getPersistenceAdapter?.();
      if (Array.isArray(updates.completeTasks) && updates.completeTasks.length > 0) {
        for (const ct of updates.completeTasks) {
          if (adapter?.logEventAsync && adapter.backendName === "sqlite" && this.deps.logEventAsync) {
            await this.deps.logEventAsync(
              "workstream.task_completed",
              {
                workstreamId: persistedWs.workstreamId,
                taskId: ct.taskId,
                evidenceReference: ct.evidenceReference,
              },
              agentId,
              sessionId
            );
          } else {
            this.deps.logEvent(
              "workstream.task_completed",
              {
                workstreamId: persistedWs.workstreamId,
                taskId: ct.taskId,
                evidenceReference: ct.evidenceReference,
              },
              agentId,
              sessionId
            );
          }
        }
      }

      if (Array.isArray(updates.supersedeTasks) && updates.supersedeTasks.length > 0) {
        for (const st of updates.supersedeTasks) {
          if (adapter?.logEventAsync && adapter.backendName === "sqlite" && this.deps.logEventAsync) {
            await this.deps.logEventAsync(
              "workstream.task_superseded",
              {
                workstreamId: persistedWs.workstreamId,
                taskId: st.taskId,
                supersededByTaskId: st.supersededByTaskId || st.newTask?.id,
              },
              agentId,
              sessionId
            );
          } else {
            this.deps.logEvent(
              "workstream.task_superseded",
              {
                workstreamId: persistedWs.workstreamId,
                taskId: st.taskId,
                supersededByTaskId: st.supersededByTaskId || st.newTask?.id,
              },
              agentId,
              sessionId
            );
          }
        }
      }

      if (adapter?.logEventAsync && adapter.backendName === "sqlite" && this.deps.logEventAsync) {
        await this.deps.logEventAsync(
          "workstream.updated",
          {
            workstreamId: persistedWs.workstreamId,
            projectId: canonicalProjectId,
            stateRevision: persistedWs.stateRevision,
            idempotentNoOp: persistedWs.stateRevision === prevRevision,
          },
          agentId,
          sessionId
        );
      } else {
        this.deps.logEvent(
          "workstream.updated",
          {
            workstreamId: persistedWs.workstreamId,
            projectId: canonicalProjectId,
            stateRevision: persistedWs.stateRevision,
            idempotentNoOp: persistedWs.stateRevision === prevRevision,
          },
          agentId,
          sessionId
        );
      }

      let ws = this.getWorkstreamState({ projectId: canonicalProjectId });
      if (updates?.syncHandoff !== false) {
        this.syncHandoffFromWorkstream(ws, agentId, sessionId);
        ws = this.getWorkstreamState({ projectId: canonicalProjectId });
      }
      return ws;
    }, agentId);
  }

  /**
   * Record verifiable completion evidence for a workstream task (G40 Invariant 3).
   */
  public completeWorkstreamTask(
    params: {
      taskId: string;
      evidenceReference: string;
      completionSummary?: string;
      projectId?: string;
      syncHandoff?: boolean;
    },
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    return this.updateWorkstreamState(
      {
        projectId: params.projectId,
        completeTasks: [
          {
            taskId: params.taskId,
            evidenceReference: params.evidenceReference,
            completionSummary: params.completionSummary,
          },
        ],
        syncHandoff: params.syncHandoff,
      },
      agentId,
      sessionId
    );
  }

  /**
   * Mark a workstream task as SUPERSEDED by a replacement task (G40).
   */
  public supersedeWorkstreamTask(
    params: {
      taskId: string;
      supersededByTaskId?: string;
      newTask?: {
        id?: string;
        title: string;
        description?: string;
        dependsOn?: string[];
      };
      reason?: string;
      projectId?: string;
      syncHandoff?: boolean;
    },
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    return this.updateWorkstreamState(
      {
        projectId: params.projectId,
        supersedeTasks: [params],
        syncHandoff: params.syncHandoff,
      },
      agentId,
      sessionId
    );
  }

  /**
   * Cancel a workstream task with an explicit justification (G40).
   */
  public cancelWorkstreamTask(
    params: {
      taskId: string;
      reason: string;
      projectId?: string;
      syncHandoff?: boolean;
    },
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    return this.updateWorkstreamState(
      {
        projectId: params.projectId,
        cancelTasks: [
          {
            taskId: params.taskId,
            reason: params.reason,
          },
        ],
        syncHandoff: params.syncHandoff,
      },
      agentId,
      sessionId
    );
  }

  /**
   * Generate a reproducible handoff projection from the canonical WorkstreamState (G40).
   * Read-only by default unless syncToDisk === true.
   */
  public generateWorkstreamHandoff(options?: {
    projectId?: string;
    syncToDisk?: boolean;
    agentId?: string;
    sessionId?: string;
  }): {
    markdown: string;
    workstream: WorkstreamState;
    syncedToDisk: boolean;
  } {
    let ws = this.getWorkstreamState({ projectId: options?.projectId });
    const projection = this.workstreamContract.buildHandoffProjectionInputs(ws);

    if (options?.syncToDisk) {
      this.deps.ensureStorageStructure();
      const agent = options.agentId || "system";
      this.deps.withStateLock(() => {
        this.syncHandoffFromWorkstream(ws, agent, options.sessionId);
      }, agent);
      ws = this.getWorkstreamState({ projectId: options?.projectId });
      return {
        markdown: projection.workstreamMarkdownReport,
        workstream: ws,
        syncedToDisk: true,
      };
    }

    return {
      markdown: projection.workstreamMarkdownReport,
      workstream: ws,
      syncedToDisk: false,
    };
  }

  /**
   * Validate the integrity of the WorkstreamState contract and detect broken references,
   * superseded decisions, missing completion evidence, or handoff drift (G40).
   * Pure read-only operation.
   */
  public auditWorkstreamState(options?: { projectId?: string }): WorkstreamIntegrityAudit {
    const ws = this.getWorkstreamState({ projectId: options?.projectId });
    const rawHandoff = this.deps.readRawHandoffReadOnly();
    const audit = this.workstreamContract.auditWorkstreamIntegrity({
      workstreamState: ws,
      rawHandoff,
    });

    // Also inspect for orphaned .tmp staging files in .openmemory/ (interrupted writes)
    const openmemoryDir = this.deps.openmemoryDir;
    if (openmemoryDir && fs.existsSync(openmemoryDir)) {
      try {
        const tmpFiles = fs
          .readdirSync(openmemoryDir)
          .filter((f) => f.includes(".tmp"));
        if (tmpFiles.length > 0) {
          audit.issues.push({
            severity: "WARNING",
            code: "MALFORMED_WORKSTREAM_STATE",
            message: `Detected ${tmpFiles.length} orphaned temporary staging file(s) in .openmemory/ (${tmpFiles.join(", ")}), indicating a previously interrupted atomic write.`,
            remediation: "Run 'evocara diagnostics --repair' to clean up orphaned staging files.",
          });
        }
      } catch (_) {}
    }

    return audit;
  }
}
