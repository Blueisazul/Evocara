import {
  SessionRecord,
  SessionStatus,
  ReconcileOptions,
  ReconcileResult,
  AgentTask,
  ADRRecord,
  ResearchRecord,
  ProjectState,
} from "../types";
import { SessionRegistry } from "../domains/session-registry";
import { IStoragePersistenceAdapter } from "../adapters/storage-persistence-adapter.interface";

/**
 * Session Registry Subsystem Dependencies Contract (WO-EVO-06-PREP)
 * Explicit, typed, decoupled contract defining all state, lock, persistence, and event services
 * required by the Session Registry domain.
 */
export interface ISessionSubsystemDependencies {
  /** Retrieves or initializes the current ProjectState */
  getOrInitProjectState: () => ProjectState;

  /** Persists modified ProjectState to storage atomically */
  saveProjectState: (state: ProjectState) => void;

  /** Executes an operation within state transaction lock */
  withStateLock: <T>(operation: () => T, agentId?: string) => T;

  /** Supplies the active persistence adapter (JSON or SQLite) */
  getPersistenceAdapter?: () => IStoragePersistenceAdapter | undefined;

  /** Advisory locking primitives for reconciliation */
  tryAcquireLock: (resourceKey: string, agentId: string, ttlMs?: number) => boolean;
  releaseLock: (resourceKey: string, agentId: string) => boolean;

  /** Structured event logger */
  logEvent: (
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string
  ) => void;

  /** Handoff progress updater for reconciliation */
  internalUpdateHandoff?: (update: { progressSummary?: string[] }) => void;

  /** Suppliers for related session domain records */
  listADRs: () => ADRRecord[];
  listResearches: () => ResearchRecord[];

  /** Domain logic provider for session algorithms */
  sessionRegistry?: SessionRegistry;
}

/**
 * SessionRegistrySubsystem (WO-EVO-06-PREP)
 * Encapsulates the agent session lifecycle, session reconciliation, cross-domain session queries,
 * and dual persistence synchronization with explicit dependency injection.
 */
export class SessionRegistrySubsystem {
  private deps: ISessionSubsystemDependencies;
  private sessionRegistry: SessionRegistry;

  constructor(deps: ISessionSubsystemDependencies) {
    this.deps = deps;
    this.sessionRegistry = deps.sessionRegistry || new SessionRegistry();
  }

  /**
   * Session Registry: Registers a new active or historical agent session (F10 & F12.2)
   */
  public registerSession(sessionData: Partial<SessionRecord> & { agentId: string }): SessionRecord {
    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      const record = this.sessionRegistry.registerSession(
        state,
        sessionData,
        (type, payload, agentId, sessionId) => this.deps.logEvent(type, payload, agentId, sessionId)
      );
      this.deps.saveProjectState(state);

      const adapter = this.deps.getPersistenceAdapter?.();
      if (adapter && adapter.backendName === "sqlite") {
        try {
          adapter.saveSession(record);
        } catch (err) {
          console.warn("[OpenMemory Storage] Failed to persist session to SQLite adapter:", err);
        }
      }
      return record;
    }, sessionData.agentId);
  }

  /**
   * Session Registry: Registers a session asynchronously with SQLite synchronization
   */
  public async registerSessionAsync(
    sessionData: Partial<SessionRecord> & { agentId: string }
  ): Promise<SessionRecord> {
    const record = this.registerSession(sessionData);
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter?.saveSessionAsync && adapter.backendName === "sqlite") {
      await adapter.saveSessionAsync(record);
    }
    return record;
  }

  /**
   * Session Registry: Update existing session status/metadata (F10 & F12.2)
   */
  public updateSessionStatus(
    id: string,
    status: SessionStatus | "COMPACTED",
    metadata?: Record<string, unknown>
  ): SessionRecord | null {
    return this.deps.withStateLock(() => {
      const state = this.deps.getOrInitProjectState();
      const record = this.sessionRegistry.updateSessionStatus(
        state,
        id,
        status,
        metadata,
        (type, payload, agentId, sessionId) => this.deps.logEvent(type, payload, agentId, sessionId)
      );
      if (record) {
        this.deps.saveProjectState(state);
        const adapter = this.deps.getPersistenceAdapter?.();
        if (adapter && adapter.backendName === "sqlite") {
          try {
            adapter.saveSession(record);
          } catch (err) {
            console.warn("[OpenMemory Storage] Failed to update session in SQLite adapter:", err);
          }
        }
      }
      return record;
    }, "system");
  }

  /**
   * Session Registry: Updates existing session status/metadata asynchronously
   */
  public async updateSessionStatusAsync(
    id: string,
    status: SessionStatus | "COMPACTED",
    metadata?: Record<string, unknown>
  ): Promise<SessionRecord | null> {
    const record = this.updateSessionStatus(id, status, metadata);
    const adapter = this.deps.getPersistenceAdapter?.();
    if (record && adapter?.saveSessionAsync && adapter.backendName === "sqlite") {
      await adapter.saveSessionAsync(record);
    }
    return record;
  }

  /**
   * Session Reconciliation: Explicitly identify and reconcile stale active sessions (F12.3-A)
   */
  public reconcileSessions(options: ReconcileOptions): ReconcileResult {
    const thresholdMs = options.thresholdMs;
    const logEvidence: string[] = [];

    // Input validation of thresholdMs
    if (typeof thresholdMs !== "number" || !Number.isFinite(thresholdMs) || thresholdMs <= 0) {
      throw new Error(`Invalid thresholdMs: must be a positive finite number (received ${thresholdMs}).`);
    }

    const minThresholdMs = 3600000; // 1 hour minimum threshold SLA
    if (thresholdMs < minThresholdMs) {
      throw new Error(
        `thresholdMs (${thresholdMs}ms) is below the minimum allowed threshold of ${minThresholdMs}ms (1 hour).`
      );
    }

    const dryRun = options.dryRun !== false;
    const confirm = options.confirm === true;
    const isMutation = !dryRun && confirm;
    const agentId = options.agentId || "system-reconciler";

    let lockAcquired = false;
    const lockKey = "session-reconciliation";

    if (isMutation) {
      lockAcquired = this.deps.tryAcquireLock(lockKey, agentId, 10000);
      if (!lockAcquired) {
        logEvidence.push(`Lock contention: Could not acquire lock '${lockKey}' for session reconciliation.`);
        return {
          dryRun,
          thresholdMs,
          candidatesFound: 0,
          reconciledCount: 0,
          candidates: [],
          logEvidence,
        };
      }
    }

    try {
      return this.deps.withStateLock(() => {
        const state = this.deps.getOrInitProjectState();
        const result = this.sessionRegistry.reconcileSessions(
          state,
          options,
          (type, payload, aId, sId) => this.deps.logEvent(type, payload, aId, sId),
          (update) => this.deps.internalUpdateHandoff?.(update)
        );
        if (isMutation && result.reconciledCount > 0) {
          this.deps.saveProjectState(state);
        }
        return result;
      }, agentId);
    } finally {
      if (lockAcquired) {
        this.deps.releaseLock(lockKey, agentId);
      }
    }
  }

  /**
   * Derived query: Find all tasks assigned to a specific session (F12.2)
   */
  public getTasksForSession(sessionId: string): AgentTask[] {
    const state = this.deps.getOrInitProjectState();
    return this.sessionRegistry.getTasksForSession(state, sessionId);
  }

  /**
   * Derived query: Find all ADRs created during a specific session (F12.2)
   */
  public getADRsForSession(sessionId: string): ADRRecord[] {
    return this.sessionRegistry.getADRsForSession(this.deps.listADRs(), sessionId);
  }

  /**
   * Derived query: Find all research records created during a specific session (F12.2)
   */
  public getResearchesForSession(sessionId: string): ResearchRecord[] {
    return this.sessionRegistry.getResearchesForSession(this.deps.listResearches(), sessionId);
  }

  /**
   * Session Registry: List sessions with optional filters (F10 - Capability 1)
   */
  public listSessions(filters?: { agentId?: string; status?: string }): SessionRecord[] {
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter && adapter.backendName === "sqlite") {
      let sessions = adapter.listSessions();
      if (filters) {
        if (filters.agentId) sessions = sessions.filter((s) => s.agentId === filters.agentId);
        if (filters.status) sessions = sessions.filter((s) => s.status === filters.status);
      }
      if (sessions && sessions.length > 0) return sessions;
    }
    const state = this.deps.getOrInitProjectState();
    return this.sessionRegistry.listSessions(state, filters);
  }

  /**
   * Session Registry: Lists sessions asynchronously
   */
  public async listSessionsAsync(filters?: { agentId?: string; status?: string }): Promise<SessionRecord[]> {
    return this.listSessions(filters);
  }

  /**
   * Session Registry: Get session by ID (F10 - Capability 1)
   */
  public getSession(id: string): SessionRecord | null {
    const adapter = this.deps.getPersistenceAdapter?.();
    if (adapter && adapter.backendName === "sqlite") {
      const sqliteSession = adapter.getSession(id);
      if (sqliteSession) return sqliteSession;
    }
    const state = this.deps.getOrInitProjectState();
    return this.sessionRegistry.getSession(state, id);
  }

  /**
   * Session Registry: Gets session by ID asynchronously
   */
  public async getSessionAsync(id: string): Promise<SessionRecord | null> {
    return this.getSession(id);
  }
}

