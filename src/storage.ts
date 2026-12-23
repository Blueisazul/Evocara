import { BM25Engine, BM25_STOPWORDS } from "./storage/retrieval/bm25";
export { BM25Engine, BM25_STOPWORDS };
import { MiniSearchRetrievalAdapter, MiniSearchRetrievalOptions } from "./storage/retrieval/minisearch-adapter";
export { MiniSearchRetrievalAdapter, MiniSearchRetrievalOptions };
import {
  SemanticRetrievalAdapter,
  NullSemanticAdapter,
  DeterministicConceptVectorAdapter,
  SemanticEmbeddingVector,
  SemanticSimilarityExplanation,
} from "./storage/retrieval/semantic-adapter";
export {
  SemanticRetrievalAdapter,
  NullSemanticAdapter,
  DeterministicConceptVectorAdapter,
  SemanticEmbeddingVector,
  SemanticSimilarityExplanation,
};

import {
  HybridRetrievalEngine,
  HybridRetrievalConfig,
  HybridFusionMethod,
  HybridScoreExplanation,
} from "./storage/retrieval/hybrid-engine";
export {
  HybridRetrievalEngine,
  HybridRetrievalConfig,
  HybridFusionMethod,
  HybridScoreExplanation,
};

import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import { MasterPhaseId, MASTER_PHASE_ORDER } from "./master-prompt";
import { PersistenceEngine, isProcessDead } from "./storage/core/persistence-engine";
import {
  EventLogger,
  EventRetentionPolicy,
  EventCompactionResult,
  EventRotationResult,
  EventCompactionOptions,
  DEFAULT_EVENT_RETENTION_POLICY,
  DEFAULT_ESSENTIAL_EVENT_TYPES,
  LogEventEntry,
  EventLogIntegrityAudit,
  EventLogRepairResult,
} from "./storage/core/event-logger";

export {
  EventRetentionPolicy,
  EventCompactionResult,
  EventRotationResult,
  EventCompactionOptions,
  DEFAULT_EVENT_RETENTION_POLICY,
  DEFAULT_ESSENTIAL_EVENT_TYPES,
  LogEventEntry,
  EventLogIntegrityAudit,
  EventLogRepairResult,
};
import { SessionRegistry } from "./storage/domains/session-registry";
import { TaskDAG } from "./storage/domains/task-dag";
import { ADRGovernance } from "./storage/domains/adr-governance";
import { ADRGovernanceSubsystem, IADRSubsystemDependencies } from "./storage/subsystems/adr-governance-subsystem";
export { ADRGovernanceSubsystem, IADRSubsystemDependencies };
import { SessionRegistrySubsystem, ISessionSubsystemDependencies } from "./storage/subsystems/session-registry-subsystem";
export { SessionRegistrySubsystem, ISessionSubsystemDependencies };
import { KnowledgeTMSSubsystem, IKnowledgeSubsystemDependencies } from "./storage/subsystems/knowledge-tms-subsystem";
export { KnowledgeTMSSubsystem, IKnowledgeSubsystemDependencies };
import { WorkstreamTaskSubsystem, IWorkstreamTaskSubsystemDependencies } from "./storage/subsystems/workstream-task-subsystem";
export { WorkstreamTaskSubsystem, IWorkstreamTaskSubsystemDependencies };
import { BackupManager, RestoreRecoveryManifest, RestoreResult } from "./storage/domains/backup-manager";
import { HandoffContinuity } from "./storage/domains/handoff-continuity";
import { KnowledgeTMS } from "./storage/domains/knowledge-tms";
import { WorkstreamContractManager } from "./storage/domains/workstream-contract";
export { WorkstreamContractManager };
import { ScopedContextPackBuilder } from "./storage/domains/scoped-context-pack";
export { ScopedContextPackBuilder };
import { ContextBudgetAutoTuner } from "./storage/domains/context-budget-autotuner";
export { ContextBudgetAutoTuner };
import { SessionCheckpointManager } from "./storage/domains/session-checkpoint";
export { SessionCheckpointManager };
import {
  SQLiteLifecycleManager,
  SQLiteCheckpointOptions,
  SQLiteCheckpointResult,
  SQLiteBatchMaintenanceReport,
} from "./storage/core/sqlite-lifecycle";
import {
  DiagnosticHealthCoordinator,
  HealthCoordinatorConfig,
  HealthCoordinatorStatus,
} from "./storage/core/health-coordinator";

export * from "./storage/core/sqlite-lifecycle";
export * from "./storage/core/health-coordinator";
export { PersistenceEngine, isProcessDead, LockStateInfo } from "./storage/core/persistence-engine";
export * from "./storage/adapters";

import {
  IStoragePersistenceAdapter,
  NodeSqliteStorageAdapter,
  JsonFileStorageAdapter,
} from "./storage/adapters";

export interface StorageEngineOptions {
  baseDir?: string;
  projectName?: string;
  backend?: "json" | "sqlite";
  sqliteDbPath?: string;
  busyTimeoutMs?: number;
  useWorker?: boolean;
  maxQueueSize?: number;
}

export * from "./storage/types";
import {
  DelegateCoordinationTaskParams,
  DelegateCoordinationTaskResult,
  TaskGraphSyncParams,
  TaskGraphSyncResult,
  SupersedeKnowledgeParams,
  SupersedeKnowledgeResult,
  getEpistemicStatus,
  PointInTimeQueryParams,
  PointInTimeItemResult,
  PointInTimeQueryResult,
  RetroactiveCorrectionParams,
  RetroactiveCorrectionResult,
  DecisionLineageResult,
  DecisionLineageParams,
  LineageContradiction,
  BM25ScoreExplanation,
  QuerySuppressedItem,
  QueryExplainReport,
  KnowledgeIntegrityIssue,
  KnowledgeIntegrityAudit,
  DoctorReport,
  DoctorFixOptions,
  DoctorFixReport,
  DoctorFixPlanItem,
  DoctorFixDetail,
  TuningMode,
  EffectivePolicy,
  EvocaraPolicyDocument,
  EvocaraPolicyRules,
  WorkspaceRecord,
  FederationRelationship,
  FederationTrustScope,
  SharedDecisionPublication,
  FederatedDecisionRecord,
  FederatedDecisionStatus,
  ArchitecturalSubscription,
  SubscriptionStatus,
  FederationEvent,
  FederationEventType,
  ArchitecturalAlert,
  MemoryTopologyReport,
  TechnicalContract,
  ContractType,
  ChangeSeverity,
  ContractChange,
  ContractComparisonResult,
  ContractImpactReport,
  ConsensusProposal,
  ConsensusVote,
  ConsensusVotingPolicy,
  ConsensusResolution,
  ProposalStatus,
  VotePosition,
  GitHookCheckResult,
  CrossRepoMigrationPlan,
  CrossRepoMigrationStep,
  FederatedContinuitySynthesis,
  SynthesizedDecisionSummary,
  SynthesizedContractEvent,
  FederatedSemanticDocument,
  FederatedSemanticQueryResult,
  MigrationExecutionRecord,
  MigrationStepExecution,
  MigrationExecutionStatus,
  CANONICAL_CONTINUITY_SCHEMA_VERSION,
  AgentRole,
  AgentRecord,
  WorkflowTask,
  WorkflowTaskStatus,
  WorkflowDefinition,
  WorkflowExecutionPlan,
  WorkflowExecutionState,
  WorkflowExecutionMetrics,
  ConflictRecord,
  ConflictCriticality,
  ResilienceEvent,
  WorkflowInvariantDefinition,
  WorkflowInvariantEvaluation,
  InvariantEvaluationResult,
  InvariantScope,
  PolicyProposalRecord,
  PolicyProposalScope,
  PolicyProposalGovernanceStatus,
  BottleneckAnalysisReport,
  BottleneckEntityRisk,
  AdaptiveWorkflowMode,
  WorkflowAdaptationRecord,
  TaskReallocationProposal,
  BudgetAdjustmentProposal,
  CANONICAL_CONTRACT_SCHEMA_VERSION,
  CANONICAL_WORKSTREAM_CONTRACT_VERSION,
  WorkstreamOperationalStatus,
  WorkstreamTaskStatus,
  WorkstreamAcceptanceCriterion,
  WorkstreamTaskItem,
  WorkstreamBlocker,
  WorkstreamDecisionSourceType,
  WorkstreamDecisionReferenceInput,
  WorkstreamResolvedDecision,
  WorkstreamNextAction,
  WorkstreamDiagnosticCode,
  WorkstreamDiagnosticIssue,
  WorkstreamValidationResult,
  PersistedWorkstreamData,
  WorkstreamState,
  WorkstreamInitParams,
  WorkstreamUpdateParams,
  WorkstreamQueryOptions,
  WorkstreamIntegrityAudit,
  CANONICAL_CONTEXT_PACK_VERSION,
  ScopedContextPackParams,
  ScopedContextPack,
  CANONICAL_SESSION_CHECKPOINT_VERSION,
  SessionCheckpointReason,
  SessionCheckpointStatus,
  SessionCheckpointWorkstreamSummary,
  SessionCheckpointContextPackSummary,
  SessionCheckpoint,
  CompactSessionParams,
  CompactSessionResult,
  ResumeSessionParams,
  ResumeSessionResult,
  SessionCheckpointAudit,
  PolicyScope,
  TrustStoreEntry,
  CANONICAL_POLICY_PROMOTION_SCHEMA_VERSION,
  CANONICAL_THRESHOLD_CONSENSUS_SCHEMA_VERSION,
  CANONICAL_POLICY_LINEAGE_SCHEMA_VERSION,
  CANONICAL_POLICY_DRIFT_SCHEMA_VERSION,
  PromotionDossierStatus,
  ConsensusParticipant,
  ConsensusQuorumPolicy,
  IndividualParticipantVote,
  CompositeConsensusCertificate,
  PolicyPromotionDossier,
  PolicyLedgerBlock,
  LineageVerificationResult,
  DriftSeverity,
  DriftComplianceStatus,
  DriftFinding,
  PolicyDriftAuditReport,
} from "./storage/types";
export {
  CANONICAL_SESSION_CHECKPOINT_VERSION,
  SessionCheckpointReason,
  SessionCheckpointStatus,
  SessionCheckpointWorkstreamSummary,
  SessionCheckpointContextPackSummary,
  SessionCheckpoint,
  CompactSessionParams,
  CompactSessionResult,
  ResumeSessionParams,
  ResumeSessionResult,
  SessionCheckpointAudit,
};
export * from "./storage/core/path-security";
import {
  validateDomainId,
  resolveSecurePath,
  assertSecureFileName,
  PathSecurityError,
} from "./storage/core/path-security";
import {
  OpenMemoryManifest,
  TaskState,
  SessionStatus,
  SessionProvenanceSnapshot,
  SessionRecord,
  SessionRecordV2,
  ReconcileOptions,
  ReconcileCandidate,
  ReconcileResult,
  AgentTask,
  CrossAgentContextSummary,
  ProjectState,
  HandoffSection,
  ADRVote,
  ADRRecord,
  BackupMetadata,
  DiagnosticCheck,
  DiagnosticReport,
  HealthSeverity,
  ConsolidatedHealthReport,
  KnowledgeItemType,
  KnowledgeClassification,
  ProvenanceMetadata,
  KnowledgeLifecycleState,
  AcceptanceBasis,
  ActorRole,
  KnowledgeEvaluation,
  KnowledgeItem,
  KnowledgeRelationType,
  KnowledgeRelation,
  DerivedConflictState,
  DerivedLineageStatus,
  KnowledgeItemTMSView,
  TMSAnalysisResult,
  ResearchRecord,
  ResearchFilter,
  ResearchSchemaMigrationOptions,
  ResearchSchemaMigrationResult,
  ResearchRollbackResult,
  RecordMigrationDetail,
  IncompatibleSchemaRecord,
  CANONICAL_RESEARCH_SCHEMA_VERSION,
  OSSAlternative,
  OSSEvaluationRecord,
  RoadmapPhase,
  RoadmapState,
  MigrationClassification,
  MigrationNormalizationResult,
  LockResult,
  TaskCycleDiagnostic,
  normalizeKnowledgeItem,
  normalizeResearchRecord,
  normalizeProjectState,
  sanitizeSecrets,
  detectTaskGraphCycles,
} from "./storage/types";


export class StorageEngine {
  private baseDir: string;
  private openmemoryDir: string;
  private manifestPath: string;
  private projectStatePath: string;
  private handoffPath: string;
  private adrsDir: string;
  private backupsDir: string;
  private logsDir: string;
  private knowledgeDir: string;
  private researchesDir: string;
  private ossEvaluationsDir: string;
  private locksDir: string;
  private checkpointsDir: string;
  private researchCache: Map<string, { mtimeMs: number; record: ResearchRecord }> = new Map();
  private persistenceEngine: PersistenceEngine;
  private eventLogger: EventLogger;
  private sessionRegistry: SessionRegistry;
  private sessionRegistrySubsystem: SessionRegistrySubsystem;
  private taskDAG: TaskDAG;
  private adrGovernance: ADRGovernance;
  private adrGovernanceSubsystem: ADRGovernanceSubsystem;
  private handoffContinuity: HandoffContinuity;
  public readonly knowledgeTMS: KnowledgeTMS;
  public readonly knowledgeTMSSubsystem: KnowledgeTMSSubsystem;
  public readonly workstreamTaskSubsystem: WorkstreamTaskSubsystem;
  public readonly workstreamContract: WorkstreamContractManager = new WorkstreamContractManager();
  public readonly contextPackBuilder: ScopedContextPackBuilder = new ScopedContextPackBuilder();
  public isFederationActive(): boolean {
    return false;
  }
  public readonly persistenceAdapter: IStoragePersistenceAdapter;
  private backupManager: BackupManager;
  private sqliteLifecycle: SQLiteLifecycleManager;
  private healthCoordinator?: DiagnosticHealthCoordinator;
  private bm25Engine: BM25Engine = new BM25Engine();
  private miniSearchAdapter: MiniSearchRetrievalAdapter = new MiniSearchRetrievalAdapter();
  private semanticAdapter: SemanticRetrievalAdapter = new NullSemanticAdapter();
  private hybridEngine: HybridRetrievalEngine = new HybridRetrievalEngine({ bm25Engine: this.bm25Engine });
  private isRecoveringMigration: boolean = false;

  constructor(
    baseDirOrOptions?: string | StorageEngineOptions,
    maybeOptions?: StorageEngineOptions
  ) {
    let resolvedBaseDir: string;
    let options: StorageEngineOptions | undefined;

    if (typeof baseDirOrOptions === "object" && baseDirOrOptions !== null) {
      options = baseDirOrOptions;
      resolvedBaseDir = options.baseDir || process.cwd();
    } else if (typeof baseDirOrOptions === "string") {
      resolvedBaseDir = baseDirOrOptions;
      options = maybeOptions;
    } else {
      options = maybeOptions;
      resolvedBaseDir = options?.baseDir || process.cwd();
    }

    this.baseDir = resolvedBaseDir;
    if (options?.projectName && typeof options.projectName === "string") {
      this.configuredProjectName = options.projectName.trim();
    }
    this.openmemoryDir = path.join(this.baseDir, ".openmemory");
    this.manifestPath = path.join(this.openmemoryDir, "openmemory.json");
    this.projectStatePath = path.join(this.openmemoryDir, "project-state.json");
    this.handoffPath = path.join(this.openmemoryDir, "handoff.md");
    this.adrsDir = path.join(this.openmemoryDir, "adrs");
    this.backupsDir = path.join(this.openmemoryDir, "backups");
    this.logsDir = path.join(this.openmemoryDir, "logs");
    this.knowledgeDir = path.join(this.openmemoryDir, "knowledge");
    this.researchesDir = path.join(this.knowledgeDir, "researches");
    this.ossEvaluationsDir = path.join(this.knowledgeDir, "oss_evaluations");
    this.locksDir = path.join(this.openmemoryDir, "locks");
    this.checkpointsDir = path.join(this.openmemoryDir, "checkpoints");

    const backendType = options?.backend || (process.env.OPENMEMORY_STORAGE_BACKEND === "sqlite" ? "sqlite" : "json");
    if (backendType === "sqlite") {
      const dbPath = options?.sqliteDbPath || path.join(this.openmemoryDir, "openmemory.db");
      this.persistenceAdapter = new NodeSqliteStorageAdapter({
        dbPath,
        busyTimeoutMs: options?.busyTimeoutMs || 5000,
        useWorker: options?.useWorker ?? true,
        maxQueueSize: options?.maxQueueSize ?? 250,
      });
      this.persistenceAdapter.initialize();
    } else {
      this.persistenceAdapter = new JsonFileStorageAdapter({
        openmemoryDir: this.openmemoryDir,
        researchesDir: this.researchesDir,
        knowledgeDir: this.knowledgeDir,
        adrsDir: this.adrsDir,
        sessionsDir: path.join(this.openmemoryDir, "sessions"),
        tasksDir: path.join(this.openmemoryDir, "tasks"),
        logsDir: this.logsDir,
      });
      this.persistenceAdapter.initialize();
    }

    // GAP-RET-01: Universal MiniSearch hydration for both JSON and SQLite backends
    this.hydrateMiniSearchIndex();

    this.eventLogger = new EventLogger(this.logsDir);
    this.persistenceEngine = new PersistenceEngine(
      {
        openmemoryDir: this.openmemoryDir,
        adrsDir: this.adrsDir,
        backupsDir: this.backupsDir,
        logsDir: this.logsDir,
        knowledgeDir: this.knowledgeDir,
        researchesDir: this.researchesDir,
        ossEvaluationsDir: this.ossEvaluationsDir,
        locksDir: this.locksDir,
      },
      this.eventLogger
    );
    this.sessionRegistry = new SessionRegistry();
    this.sessionRegistrySubsystem = new SessionRegistrySubsystem({
      getOrInitProjectState: () => this.getOrInitProjectState(),
      saveProjectState: (state) => this.saveProjectState(state),
      withStateLock: (op, agentId) => this.withStateLock(op, agentId),
      getPersistenceAdapter: () => this.persistenceAdapter,
      tryAcquireLock: (key, agentId, ttlMs) => this.tryAcquireLock(key, agentId, ttlMs),
      releaseLock: (key, agentId) => this.releaseLock(key, agentId),
      logEvent: (type, payload, agentId, sessionId) => this.logEvent(type, payload, agentId, sessionId),
      internalUpdateHandoff: (update) => this.internalUpdateHandoff(update),
      listADRs: () => this.listADRs(),
      listResearches: () => this.listResearches(),
      sessionRegistry: this.sessionRegistry,
    });
    this.taskDAG = new TaskDAG();
    this.adrGovernance = new ADRGovernance();
    this.adrGovernanceSubsystem = new ADRGovernanceSubsystem({
      adrsDir: this.adrsDir,
      validateSessionOwnership: (agentId, sessionId, op) => this.validateSessionOwnership(agentId, sessionId, op),
      ensureStorageStructure: () => this.ensureStorageStructure(),
      withStateLock: (op, agentId) => this.withStateLock(op, agentId),
      tryAcquireLock: (key, agentId, ttlMs) => this.tryAcquireLock(key, agentId, ttlMs),
      releaseLock: (key, agentId) => this.releaseLock(key, agentId),
      atomicWriteFileSync: (targetPath, content) => this.atomicWriteFileSync(targetPath, content),
      logEvent: (type, payload, agentId, sessionId) => this.logEvent(type, payload, agentId, sessionId),
      adrGovernance: this.adrGovernance,
    });
    this.handoffContinuity = new HandoffContinuity();
    this.knowledgeTMS = new KnowledgeTMS();
    this.knowledgeTMSSubsystem = new KnowledgeTMSSubsystem({
      researchesDir: this.researchesDir,
      knowledgeDir: this.knowledgeDir,
      ensureStorageStructure: () => this.ensureStorageStructure(),
      validateSessionOwnership: (agentId, sessionId, op) => this.validateSessionOwnership(agentId, sessionId, op),
      withStateLock: (op, agentId) => this.withStateLock(op, agentId),
      withStateLockAsync: (op, agentId) => this.withStateLockAsync(op, agentId),
      getPersistenceAdapter: () => this.persistenceAdapter,
      logEvent: (type, payload, agentId, sessionId) => this.logEvent(type, payload, agentId, sessionId),
      logEventAsync: (type, payload, agentId, sessionId) => this.logEventAsync(type, payload, agentId, sessionId),
      atomicWriteFileSync: (targetPath, content) => this.atomicWriteFileSync(targetPath, content),
      onResearchMutation: (action, record) => {
        // GAP-RET-01: Keep in-memory MiniSearch index immediately consistent
        if (action === "save") {
          if (record && record.items && Array.isArray(record.items)) {
            for (const it of record.items) {
              this.miniSearchAdapter.addOrUpdateItem(it, record.id, record.topic);
            }
          }
        } else if (action === "delete") {
          if (record && record.items && Array.isArray(record.items)) {
            for (const it of record.items) {
              this.miniSearchAdapter.removeItem(it.id);
            }
          }
        }
        if (this.persistenceAdapter?.backendName === "sqlite") {
          try {
            const exportedBlob = this.miniSearchAdapter.exportIndexBlob();
            this.persistenceAdapter.setMetadata("minisearch:index_blob", exportedBlob);
          } catch (_) {}
        }
      },
      deriveProjectName: () => this.deriveProjectName(),
      knowledgeTMS: this.knowledgeTMS,
      queryKnowledgeItems: (filter) => this.queryKnowledgeItems(filter),
    });
    this.workstreamTaskSubsystem = new WorkstreamTaskSubsystem({
      getOrInitProjectState: () => this.getOrInitProjectState(),
      saveProjectState: (state) => this.saveProjectState(state),
      ensureStorageStructure: () => this.ensureStorageStructure(),
      deriveProjectName: () => this.deriveProjectName(),
      withStateLock: (op, agentId) => this.withStateLock(op, agentId),
      withStateLockAsync: (op, agentId) => this.withStateLockAsync(op, agentId),
      logEvent: (type, payload, agentId, sessionId) => this.logEvent(type, payload, agentId, sessionId),
      logEventAsync: (type, payload, agentId, sessionId) => this.logEventAsync(type, payload, agentId, sessionId),
      acquireLockWithWait: (resourceKey, agentId, waitTimeoutMs, ttlMs) =>
        this.persistenceEngine.acquireLockWithWait(resourceKey, agentId, waitTimeoutMs, ttlMs),
      releaseLock: (resourceKey, agentId) => this.releaseLock(resourceKey, agentId),
      getLocksDir: () => this.persistenceEngine.getLocksDir(),
      openmemoryDir: this.openmemoryDir,
      getPersistenceAdapter: () => this.persistenceAdapter,
      internalUpdateHandoff: (update) => this.internalUpdateHandoff(update),
      readRawHandoffReadOnly: () => this.readRawHandoffReadOnly(),
      readRawProjectStateReadOnly: () => this.readRawProjectStateReadOnly(),
      listResearchesReadOnly: () => this.listResearchesReadOnly(),
      listADRsReadOnly: () => this.listADRsReadOnly(),
      analyzeTMS: (researches) => this.knowledgeTMS.analyzeTMS(researches),
      taskDAG: this.taskDAG,
      workstreamContract: this.workstreamContract,
    });
    this.backupManager = new BackupManager(
      {
        backupsDir: this.backupsDir,
        openmemoryDir: this.openmemoryDir,
        adrsDir: this.adrsDir,
        researchesDir: this.researchesDir,
        manifestPath: this.manifestPath,
        projectStatePath: this.projectStatePath,
        handoffPath: this.handoffPath,
      },
      this.persistenceEngine,
      this.eventLogger
    );
    this.sqliteLifecycle = new SQLiteLifecycleManager(
      this.baseDir,
      this.persistenceEngine,
      this.eventLogger
    );
  }

  /**
   * Returns active storage persistence adapter (JSON or SQLite)
   */
  public getPersistenceAdapter(): IStoragePersistenceAdapter {
    return this.persistenceAdapter;
  }

  /**
   * Hydrates in-memory MiniSearch index from persistence (SQLite index blob or full scan of researches)
   */
  public hydrateMiniSearchIndex(): void {
    if (this.persistenceAdapter?.backendName === "sqlite") {
      try {
        const blob = this.persistenceAdapter.getMetadata("minisearch:index_blob");
        if (blob) {
          const success = this.miniSearchAdapter.importIndexBlob(blob);
          if (success) return;
        }
      } catch (err) {
        console.warn("[OpenMemory Storage] Corrupted MiniSearch blob detected, rebuilding index...", err);
      }
    }
    try {
      const researches = this.persistenceAdapter ? this.persistenceAdapter.listResearches() : [];
      const allItems: any[] = [];
      for (const r of researches) {
        if (r.items && Array.isArray(r.items)) {
          for (const it of r.items) {
            allItems.push({ ...it, researchId: r.id, topic: r.topic });
          }
        }
      }
      this.miniSearchAdapter.indexItems(allItems);
      if (this.persistenceAdapter?.backendName === "sqlite") {
        try {
          const exportedBlob = this.miniSearchAdapter.exportIndexBlob();
          this.persistenceAdapter.setMetadata("minisearch:index_blob", exportedBlob);
        } catch (_) {}
      }
    } catch (rebuildErr) {
      console.warn("[OpenMemory Storage] Failed to rebuild MiniSearch index:", rebuildErr);
    }
  }

  public getMiniSearchAdapter(): MiniSearchRetrievalAdapter {
    return this.miniSearchAdapter;
  }

  public rebuildMiniSearchIndex(): number {
    this.hydrateMiniSearchIndex();
    return this.miniSearchAdapter.documentCount;
  }

  /**
   * Safe directory initialization (F3.1 - Missing storage recovery)
   */
  public ensureStorageStructure(): void {
    this.persistenceEngine.ensureStorageStructure();
    if (fs.existsSync(this.openmemoryDir) && !fs.existsSync(this.checkpointsDir)) {
      try { fs.mkdirSync(this.checkpointsDir, { recursive: true }); } catch (_) { }
    }
    try {
      this.recoverInterruptedMigration();
    } catch (_) { }
  }

  /**
   * Structured Event Stream Logger (F9.3 & F12.5)
   * Appends JSONL events to .openmemory/logs/events.jsonl with passive size-based auto-rotation.
   * Provides FULL TRACEABILITY OF RECORDED EVENTS WITHIN THE RETAINED EVENT-LOG ARCHIVE SCOPE.
   */
  public logEvent(
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string,
    maxSizeBytes: number = 1048576,
    maxArchiveFiles: number = 3
  ): void {
    this.eventLogger.logEvent(eventType, payload, agentId, sessionId, maxSizeBytes, maxArchiveFiles);
    if (this.persistenceAdapter && this.persistenceAdapter.backendName === "sqlite") {
      try {
        this.persistenceAdapter.logEvent({
          eventType,
          payload: (payload as Record<string, any>) || {},
          agentId: agentId || "SYSTEM",
          sessionId,
          timestamp: new Date().toISOString(),
        });
      } catch (_) {}
    }
  }

  public async logEventAsync(
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string
  ): Promise<void> {
    this.logEvent(eventType, payload, agentId, sessionId);
    if (this.persistenceAdapter?.logEventAsync && this.persistenceAdapter.backendName === "sqlite") {
      await this.persistenceAdapter.logEventAsync({
        eventType,
        payload: (payload as Record<string, any>) || {},
        agentId: agentId || "SYSTEM",
        sessionId,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Atomic File Writer (F3.1 - Prevents corruption on process exit)
   */
  public atomicWriteFileSync(targetPath: string, content: string): void {
    this.persistenceEngine.atomicWriteFileSync(targetPath, content);
  }


  private configuredProjectName?: string;

  /**
   * Explicitly configure project binding for StorageEngine
   */
  public setProjectName(name: string): void {
    if (name && typeof name === "string") {
      this.configuredProjectName = name.trim();
    }
  }

  /**
   * Dynamically infer project name from configured name, manifest, package.json, or directory basename
   */
  public deriveProjectName(): string {
    if (this.configuredProjectName) {
      return this.configuredProjectName;
    }
    if (fs.existsSync(this.manifestPath)) {
      try {
        const raw = fs.readFileSync(this.manifestPath, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.projectName === "string" && parsed.projectName.trim().length > 0) {
          return parsed.projectName.trim();
        }
      } catch (_) { }
    }
    const pkgPath = path.join(this.baseDir, "package.json");
    if (fs.existsSync(pkgPath)) {
      try {
        const raw = fs.readFileSync(pkgPath, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.name === "string" && parsed.name.trim().length > 0) {
          return parsed.name.trim();
        }
      } catch (_) { }
    }
    const folderName = path.basename(path.resolve(this.baseDir));
    return folderName && folderName !== "." && folderName !== "/" ? folderName : "DefaultProject";
  }

  /**
   * Initialize or Read Framework Manifest (openmemory.json)
   */
  public getOrInitManifest(): OpenMemoryManifest {
    this.ensureStorageStructure();
    if (fs.existsSync(this.manifestPath)) {
      try {
        const raw = fs.readFileSync(this.manifestPath, "utf-8");
        return JSON.parse(raw) as OpenMemoryManifest;
      } catch (err) {
        console.warn("[OpenMemory Storage] Corrupted manifest detected, re-initializing...");
      }
    }

    const defaultManifest: OpenMemoryManifest = {
      version: "0.1.0",
      projectName: this.deriveProjectName(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      config: {
        autoHandoffOnCompaction: true,
        autoHandoffOnIdle: true,
        maxHandoffWords: 500,
        nonDestructiveAgentsMd: true,
      },
    };

    this.saveManifest(defaultManifest);
    return defaultManifest;
  }

  public saveManifest(manifest: OpenMemoryManifest): void {
    manifest.updatedAt = new Date().toISOString();
    this.atomicWriteFileSync(this.manifestPath, JSON.stringify(manifest, null, 2));
  }

  /**
   * Initialize or Read Project State (project-state.json)
   */
  public getOrInitProjectState(): ProjectState {
    this.ensureStorageStructure();
    let rawState: any = null;
    if (fs.existsSync(this.projectStatePath)) {
      try {
        const raw = fs.readFileSync(this.projectStatePath, "utf-8");
        rawState = JSON.parse(raw);
      } catch (err) {
        console.warn("[OpenMemory Storage] Corrupted project state detected, re-initializing...");
      }
    }

    const stageStatePath = path.join(this.openmemoryDir, "stage-state.json");

    // Scenario F / Recovery: Reconstruct missing project-state.json from stage-state.json if available
    if (!rawState && fs.existsSync(stageStatePath)) {
      try {
        const rawStage = fs.readFileSync(stageStatePath, "utf-8");
        const parsedStage = JSON.parse(rawStage);
        if (parsedStage) {
          const manifest = this.getOrInitManifest();
          rawState = {
            currentStage: parsedStage.currentStage || parsedStage.currentPhase || "DESCUBRIR",
            currentStatus: parsedStage.phaseStatus || "INITIALIZED",
            activeGoal: parsedStage.activeGoal || `Inicialización del proyecto ${manifest.projectName}`,
            activeTasks: parsedStage.activeTasks || [],
            sessionRunCount: 0,
            lastSessionId: parsedStage.lastSessionId || null,
            lastUpdated: parsedStage.lastUpdated || new Date().toISOString(),
          };
          console.warn("[OpenMemory Storage] Recovered project-state.json from stage-state.json snapshot.");
        }
      } catch (_) { }
    }

    if (!rawState) {
      const manifest = this.getOrInitManifest();
      const isInternalOpenMemory = Boolean(
        manifest.projectName && manifest.projectName.toLowerCase() === "openmemory"
      );

      rawState = {
        currentStage: isInternalOpenMemory ? "IMPLEMENTAR" : "DESCUBRIR",
        currentStatus: "INITIALIZED",
        activeGoal: isInternalOpenMemory
          ? "Implement OpenMemory v0.1 Core Engine"
          : `Inicialización del proyecto ${manifest.projectName}`,
        activeTasks: isInternalOpenMemory
          ? [
            {
              id: "TASK-F3.1",
              description: "Storage Engine & Atomic File Persistence",
              status: "COMPLETED",
            },
            {
              id: "TASK-F3.2",
              description: "Production Plugin & OpenCode Session Lifecycle",
              status: "COMPLETED",
            },
            {
              id: "TASK-F3.3",
              description: "Session Handoff & Continuity Engine",
              status: "IN_PROGRESS",
            },
          ]
          : [],
        sessionRunCount: 0,
        lastSessionId: null,
        activePhase: isInternalOpenMemory ? "Phase 3 — Implementation" : `Fase 1: ${manifest.projectName}`,
        lastUpdated: new Date().toISOString(),
        roadmap: {
          activePhaseId: "PHASE-1",
          phases: [
            {
              id: "PHASE-1",
              name: `Fase 1: ${manifest.projectName}`,
              description: "Fase inicial",
              status: "IN_PROGRESS",
              currentStage: isInternalOpenMemory ? "IMPLEMENTAR" : "DESCUBRIR",
              stageStatus: "IN_PROGRESS",
              activeGoal: `Inicialización del proyecto ${manifest.projectName}`,
              activeTasks: [],
              deliverables: [],
              risksOrUncertainties: [],
              nextPhaseProposed: "PHASE-2",
              createdTimestamp: new Date().toISOString(),
            },
          ],
          updatedAt: new Date().toISOString(),
        },
      };
      const normalized = normalizeProjectState(rawState);
      this.saveProjectState(normalized.state);
      return normalized.state;
    }

    // Deterministic Divergence Arbitration with legacy stage-state.json
    if (fs.existsSync(stageStatePath)) {
      try {
        const rawStage = fs.readFileSync(stageStatePath, "utf-8");
        const parsedStage = JSON.parse(rawStage);
        rawState = this.resolveStateDivergence(rawState, parsedStage);

        if (!rawState.definitionOfDone && parsedStage.definitionOfDone) {
          rawState.definitionOfDone = parsedStage.definitionOfDone;
        }
        if (!rawState.roadmap && parsedStage.roadmap) {
          rawState.roadmap = parsedStage.roadmap;
        }
        if (!rawState.history && parsedStage.history) {
          rawState.history = parsedStage.history;
        }
        if (rawState.approvalRequired === undefined && parsedStage.approvalRequired !== undefined) {
          rawState.approvalRequired = parsedStage.approvalRequired;
        }
        if (rawState.approvalReceived === undefined && parsedStage.approvalReceived !== undefined) {
          rawState.approvalReceived = parsedStage.approvalReceived;
        }
        if (rawState.nextPhase === undefined && parsedStage.nextPhase !== undefined) {
          rawState.nextPhase = parsedStage.nextPhase;
        }
      } catch (_) { }
    }

    // Execute explicit migration pipeline (RAW DISK STATE -> PARSE -> VALIDATE -> CLASSIFY -> NORMALIZE -> VERIFY INVARIANTS)
    const normResult = normalizeProjectState(rawState);

    // If disk JSON contained legacy fields or required normalization, execute migration & backup/rollback
    const diskHasLegacyKeys = "activePhase" in rawState || "currentPhase" in rawState;
    if (diskHasLegacyKeys) {
      try {
        const backupMeta = this.createBackup("pre-f12.1-migration");
        this.saveProjectState(normResult.state);

        // Post-migration validation
        const verifiedRaw = fs.readFileSync(this.projectStatePath, "utf-8");
        const verifiedJson = JSON.parse(verifiedRaw);

        const isPostValid =
          verifiedJson &&
          (!verifiedJson.currentStage || MASTER_PHASE_ORDER.includes(verifiedJson.currentStage)) &&
          verifiedJson.roadmap?.activePhaseId &&
          !("activePhase" in verifiedJson) &&
          !("currentPhase" in verifiedJson);

        if (!isPostValid) {
          console.error("[OpenMemory Storage] F12.1 Post-migration validation failed! Rolling back to backup:", backupMeta.id);
          this.restoreBackup(backupMeta.id);
          return normResult.state;
        }

        this.logEvent("migration.f121_completed", {
          classification: normResult.classification,
          evidence: normResult.logEvidence,
          backupId: backupMeta.id,
        });
      } catch (err) {
        console.error("[OpenMemory Storage] Exception during F12.1 auto-migration:", err);
      }
    }

    const finalState = normResult.state;
    delete (finalState as any).activePhase;
    delete (finalState as any).currentPhase;
    return finalState;
  }

  /**
   * Deterministic Divergence Resolution (F7.2 - Invariant F7.2-04)
   * Resolves divergence between canonical ProjectState and legacy StageState based on lastUpdated timestamps.
   */
  public resolveStateDivergence(projState: ProjectState, parsedStage: any): ProjectState {
    if (!parsedStage) return projState;

    const projTime = projState?.lastUpdated ? new Date(projState.lastUpdated).getTime() : NaN;
    const stageTime = parsedStage?.lastUpdated ? new Date(parsedStage.lastUpdated).getTime() : NaN;

    const isProjValid = !isNaN(projTime);
    const isStageValid = !isNaN(stageTime);

    if (isStageValid && (!isProjValid || stageTime > projTime + 1000)) {
      console.warn("[OpenMemory Storage] Divergence detected: stage-state.json is newer. Arbitrating canonical state...");
      projState.currentStage = (parsedStage.currentStage || parsedStage.currentPhase || projState.currentStage) as MasterPhaseId;
      projState.activeGoal = parsedStage.activeGoal || projState.activeGoal;
      if (parsedStage.activeTasks && parsedStage.activeTasks.length > 0) {
        projState.activeTasks = parsedStage.activeTasks;
      }
      if (parsedStage.definitionOfDone) projState.definitionOfDone = parsedStage.definitionOfDone;
      if (parsedStage.roadmap) projState.roadmap = parsedStage.roadmap;
      if (parsedStage.history) projState.history = parsedStage.history;
      projState.lastUpdated = parsedStage.lastUpdated;
      this.saveProjectState(projState);
    } else if (!projState.currentStage && (projState as any).activePhase) {
      projState.currentStage = (projState as any).activePhase;
    }

    if (projState && typeof projState === "object") {
      delete (projState as any).activePhase;
      delete (projState as any).currentPhase;
    }

    return projState;
  }

  public saveProjectState(state: ProjectState): void {
    this.withStateLock(() => {
      if (!state.currentStage && (state as any).activePhase) {
        state.currentStage = (state as any).activePhase;
      }

      state.lastUpdated = new Date().toISOString();

      // STRICT PRUNING (F12.1 Canonical State Contract):
      // Never persist activePhase or currentPhase to disk!
      delete (state as any).activePhase;
      delete (state as any).currentPhase;

      const copy = { ...state };
      delete (copy as any).activePhase;
      delete (copy as any).currentPhase;

      this.atomicWriteFileSync(this.projectStatePath, JSON.stringify(copy, null, 2));
    }, "system");
  }

  /**
   * Deprecated legacy projection helper (No-op in v0.2 single physical file architecture)
   */
  public projectStageState(_projState: ProjectState): void {
    // No-op in v0.2: project-state.json is the sole physical state file.
  }

  /**
   * Single Write Authority Facade for StageEngine & Plugin state updates
   */
  public saveCanonicalState(stageState: any): ProjectState {
    const projState = this.getOrInitProjectState();

    if (stageState.currentStage && MASTER_PHASE_ORDER.includes(stageState.currentStage)) {
      projState.currentStage = stageState.currentStage;
    } else if (stageState.currentPhase && MASTER_PHASE_ORDER.includes(stageState.currentPhase)) {
      projState.currentStage = stageState.currentPhase;
    }

    if (stageState.roadmap?.activePhaseId) {
      if (!projState.roadmap) {
        projState.roadmap = stageState.roadmap;
      } else {
        projState.roadmap.activePhaseId = stageState.roadmap.activePhaseId;
        if (stageState.roadmap.phases) {
          projState.roadmap.phases = stageState.roadmap.phases;
        }
      }
    }

    projState.activeGoal = stageState.activeGoal || projState.activeGoal;
    projState.activeTasks = stageState.activeTasks || projState.activeTasks;
    projState.lastSessionId = stageState.lastSessionId || projState.lastSessionId;

    const sessionStatuses = ["SESSION_ACTIVE", "IDLE_CHECKPOINT_SAVED", "COMPACTION_CHECKPOINT_SAVED"];
    if (stageState.phaseStatus && !sessionStatuses.includes(projState.currentStatus)) {
      projState.currentStatus = stageState.phaseStatus;
    }

    // Consolidated Governance Fields (Schema v0.2)
    if (stageState.definitionOfDone) projState.definitionOfDone = stageState.definitionOfDone;
    if (stageState.phaseReport !== undefined) projState.phaseReport = stageState.phaseReport;
    if (stageState.approvalRequired !== undefined) projState.approvalRequired = stageState.approvalRequired;
    if (stageState.approvalReceived !== undefined) projState.approvalReceived = stageState.approvalReceived;
    if (stageState.nextPhase !== undefined) projState.nextPhase = stageState.nextPhase;
    if (stageState.roadmap) projState.roadmap = stageState.roadmap;
    if (stageState.history) projState.history = stageState.history;

    // Single Writer Facade writes canonical state (strictly pruning legacy fields)
    this.saveProjectState(projState);

    return projState;
  }

  /**
   * Safe Schema v0.2 Migration Engine (F7.4 Execution)
   */
  public migrateToV02(options: { dryRun?: boolean; rollbackBackupId?: string } = {}): {
    success: boolean;
    currentVersion: string;
    targetVersion: string;
    dryRun: boolean;
    backupId?: string;
    divergenceDetected: boolean;
    stageStatePresent: boolean;
    projectStatePresent: boolean;
    actions: string[];
    wouldDeleteStageState: boolean;
    blockers: string[];
    status: "READY" | "COMPLETED" | "ROLLED_BACK" | "BLOCKED";
  } {
    this.ensureStorageStructure();
    const manifest = this.getOrInitManifest();
    const currentVersion = manifest.version || "0.1.0";
    const targetVersion = "0.2.0";

    const stageStatePath = path.join(this.openmemoryDir, "stage-state.json");
    const projectStatePath = this.projectStatePath;

    const projectStatePresent = fs.existsSync(projectStatePath);
    const stageStatePresent = fs.existsSync(stageStatePath);

    const actions: string[] = [];
    const blockers: string[] = [];

    // Dry Run Mode
    if (options.dryRun) {
      actions.push(`Target schema: ${targetVersion}`);
      actions.push(`project-state.json: ${projectStatePresent ? "PRESENT" : "MISSING"}`);
      actions.push(`stage-state.json: ${stageStatePresent ? "PRESENT" : "MISSING"}`);

      let divergenceDetected = false;
      if (projectStatePresent && stageStatePresent) {
        try {
          const p = JSON.parse(fs.readFileSync(projectStatePath, "utf-8"));
          const s = JSON.parse(fs.readFileSync(stageStatePath, "utf-8"));
          if (p.lastUpdated !== s.lastUpdated) {
            divergenceDetected = true;
            actions.push("Divergence: DETECTED (timestamps differ)");
          } else {
            actions.push("Divergence: NONE");
          }
        } catch (_) {
          actions.push("Divergence: JSON Parse Warning");
        }
      }

      actions.push("Canonical state target: project-state.json");
      actions.push("Consolidation: Embed governance fields into project-state.json");
      actions.push(`Physical deletion: WOULD DELETE ${stageStatePath}`);

      return {
        success: true,
        currentVersion,
        targetVersion,
        dryRun: true,
        divergenceDetected,
        stageStatePresent,
        projectStatePresent,
        actions,
        wouldDeleteStageState: true,
        blockers: [],
        status: "READY",
      };
    }

    // Rollback Mode
    if (options.rollbackBackupId) {
      const restored = this.restoreBackup(options.rollbackBackupId);
      return {
        success: restored,
        currentVersion: "0.1.0",
        targetVersion: "0.1.0",
        dryRun: false,
        backupId: options.rollbackBackupId,
        divergenceDetected: false,
        stageStatePresent: fs.existsSync(stageStatePath),
        projectStatePresent: fs.existsSync(projectStatePath),
        actions: [`Restored state from backup '${options.rollbackBackupId}'`],
        wouldDeleteStageState: false,
        blockers: [],
        status: "ROLLED_BACK",
      };
    }

    // Real Migration Execution Mode (F7.4 Step 1-8)
    // Step 1: Preflight
    actions.push("Preflight validation: OK");

    // Step 2: Create atomic pre-migration backup
    const backupMeta = this.createBackup("pre-migration");
    actions.push(`Created atomic backup: ${backupMeta.id}`);

    // Step 3 & 4: Resolve state & consolidate governance into canonical project-state.json
    const projState = this.getOrInitProjectState();
    projState.version = targetVersion;
    this.saveProjectState(projState);
    actions.push("Consolidated canonical ProjectState governance fields");

    // Step 5: Update openmemory.json version
    manifest.version = targetVersion;
    this.saveManifest(manifest);
    actions.push(`Updated openmemory.json version to ${targetVersion}`);

    // Step 6: Post-write validation
    try {
      const reloadedProj = JSON.parse(fs.readFileSync(projectStatePath, "utf-8"));
      if (!reloadedProj || reloadedProj.version !== targetVersion || (!reloadedProj.currentStage && !reloadedProj.activePhase)) {
        blockers.push("Post-write validation failed: project-state.json invalid after write");
        return {
          success: false,
          currentVersion,
          targetVersion,
          dryRun: false,
          backupId: backupMeta.id,
          divergenceDetected: false,
          stageStatePresent: fs.existsSync(stageStatePath),
          projectStatePresent: true,
          actions,
          wouldDeleteStageState: false,
          blockers,
          status: "BLOCKED",
        };
      }
      actions.push("Post-write validation: project-state.json verified valid");
    } catch (err) {
      blockers.push(`Post-write validation parse error: ${(err as Error).message}`);
      return {
        success: false,
        currentVersion,
        targetVersion,
        dryRun: false,
        backupId: backupMeta.id,
        divergenceDetected: false,
        stageStatePresent: fs.existsSync(stageStatePath),
        projectStatePresent: true,
        actions,
        wouldDeleteStageState: false,
        blockers,
        status: "BLOCKED",
      };
    }

    // Step 7: Physical deletion of stage-state.json
    if (fs.existsSync(stageStatePath)) {
      try {
        fs.unlinkSync(stageStatePath);
        actions.push("Physically deleted legacy projection: stage-state.json");
      } catch (err) {
        blockers.push(`Failed to delete stage-state.json: ${(err as Error).message}`);
      }
    } else {
      actions.push("stage-state.json was already absent");
    }

    // Step 8: Post-condition verification
    const finalStageStatePresent = fs.existsSync(stageStatePath);
    if (finalStageStatePresent) {
      blockers.push("Post-condition failed: stage-state.json still exists after deletion attempt");
      return {
        success: false,
        currentVersion,
        targetVersion,
        dryRun: false,
        backupId: backupMeta.id,
        divergenceDetected: false,
        stageStatePresent: true,
        projectStatePresent: true,
        actions,
        wouldDeleteStageState: false,
        blockers,
        status: "BLOCKED",
      };
    }
    actions.push("Post-condition verified: project-state.json PRESENT, stage-state.json ABSENT");

    return {
      success: true,
      currentVersion: targetVersion,
      targetVersion,
      dryRun: false,
      backupId: backupMeta.id,
      divergenceDetected: false,
      stageStatePresent: false,
      projectStatePresent: true,
      actions,
      wouldDeleteStageState: false,
      blockers: [],
      status: "COMPLETED",
    };
  }

  /**
   * Declarative Research Schema Migration Engine (Hito G39)
   */
  public migrateResearchSchemas(options: ResearchSchemaMigrationOptions = {}): ResearchSchemaMigrationResult {
    this.ensureStorageStructure();
    const isDryRun = Boolean(options.dryRun);
    const targetVersion = options.targetVersion || CANONICAL_RESEARCH_SCHEMA_VERSION;
    const actions: string[] = [];
    const blockers: string[] = [];
    const recordMigrations: RecordMigrationDetail[] = [];
    const incompatibleRecords: IncompatibleSchemaRecord[] = [];

    // 1. Scan directory for raw files and detect unparseable files
    const unparseableFiles: string[] = [];
    const validFiles: string[] = [];
    const scanDirs: string[] = [];
    if (fs.existsSync(this.researchesDir)) scanDirs.push(this.researchesDir);
    if (fs.existsSync(this.knowledgeDir)) scanDirs.push(this.knowledgeDir);

    const seenFiles = new Set<string>();
    for (const sDir of scanDirs) {
      try {
        const entries = fs.readdirSync(sDir).filter(f => {
          if (!f.endsWith(".json")) return false;
          try {
            return fs.statSync(path.join(sDir, f)).isFile();
          } catch {
            return false;
          }
        });
        for (const f of entries) {
          if (seenFiles.has(f)) continue;
          seenFiles.add(f);
          const fp = path.join(sDir, f);
          try {
            const raw = fs.readFileSync(fp, "utf-8");
            JSON.parse(raw);
            validFiles.push(f);
          } catch {
            unparseableFiles.push(f);
          }
        }
      } catch (_) { }
    }

    const allResearches = this.listResearches();
    const allItemIds = new Set<string>();
    for (const r of allResearches) {
      for (const item of r.items || []) {
        if (item?.id) allItemIds.add(item.id);
      }
    }

    // 2. Classify and identify records needing migration or incompatible future versions
    const recordsToMigrate: Array<{
      record: ResearchRecord;
      sourcePath: string;
      actions: string[];
      prunedRelations: number;
      fixedIntervals: number;
    }> = [];

    let totalPrunedRelations = 0;
    let totalFixedIntervals = 0;

    for (const r of allResearches) {
      const currentVersion = this.knowledgeTMS.classifyResearchSchemaVersion(r);
      if (currentVersion > targetVersion) {
        incompatibleRecords.push({
          id: r.id,
          version: currentVersion,
          reason: `Record '${r.id}' uses future/incompatible schema v${currentVersion} (target: v${targetVersion}). Downgrade is forbidden to prevent data loss.`,
        });
        blockers.push(`Record '${r.id}' uses future schema v${currentVersion} > target v${targetVersion}. Migration blocked.`);
        continue;
      }

      let res: {
        migratedRecord: ResearchRecord;
        actions: string[];
        prunedRelations: number;
        fixedIntervals: number;
      };
      try {
        res = this.knowledgeTMS.normalizeRecordToV4(r, {
          pruneDanglingRelations: options.pruneDanglingRelations,
          fixInvertedIntervals: options.fixInvertedIntervals,
          allItemIds,
        });
      } catch (normErr: any) {
        blockers.push(`Failed to normalize record '${r.id}': ${normErr.message}`);
        continue;
      }

      const needsUpgrade = (r.schemaVersion !== targetVersion) ||
        res.prunedRelations > 0 ||
        res.fixedIntervals > 0 ||
        r.items.some(it => !it.recordedAt || !it.lifecycleState);

      if (needsUpgrade) {
        let sourcePath = path.join(this.researchesDir, `${r.id}.json`);
        if (!fs.existsSync(sourcePath)) {
          sourcePath = path.join(this.knowledgeDir, `${r.id}.json`);
        }
        recordsToMigrate.push({
          record: res.migratedRecord,
          sourcePath,
          actions: res.actions,
          prunedRelations: res.prunedRelations,
          fixedIntervals: res.fixedIntervals,
        });
        recordMigrations.push({
          id: r.id,
          fromVersion: currentVersion,
          toVersion: targetVersion,
          actions: res.actions,
        });
        totalPrunedRelations += res.prunedRelations;
        totalFixedIntervals += res.fixedIntervals;
      }
    }

    const currentSchemaDriftCount = recordsToMigrate.length;
    let quarantinedFilesCount = 0;

    if (isDryRun) {
      actions.push(`Mode: DRY-RUN (no disk files will be modified)`);
      actions.push(`Target Research Schema Version: v${targetVersion}`);
      actions.push(`Researches scanned: ${allResearches.length}`);
      actions.push(`Records requiring migration/upgrade: ${recordsToMigrate.length}`);
      if (incompatibleRecords.length > 0) {
        actions.push(`Incompatible future schema records detected: ${incompatibleRecords.length}`);
      }
      if (unparseableFiles.length > 0) {
        actions.push(`Unparseable files detected: ${unparseableFiles.length} (${unparseableFiles.join(", ")})`);
      }
      for (const rm of recordsToMigrate) {
        actions.push(`Record '${rm.record.id}': ${rm.actions.join("; ")}`);
      }
      if (totalPrunedRelations > 0) {
        actions.push(`Would prune ${totalPrunedRelations} dangling relation(s)`);
      }
      if (totalFixedIntervals > 0) {
        actions.push(`Would correct ${totalFixedIntervals} inverted temporal interval(s)`);
      }

      if (incompatibleRecords.length > 0) {
        return {
          success: false,
          dryRun: true,
          currentSchemaDriftCount,
          migratedCount: 0,
          prunedRelationsCount: totalPrunedRelations,
          fixedIntervalsCount: totalFixedIntervals,
          quarantinedFilesCount: 0,
          targetVersion,
          divergenceDetected: true,
          actions,
          blockers,
          status: "BLOCKED",
          recordMigrations,
          incompatibleRecords,
        };
      }

      return {
        success: true,
        dryRun: true,
        currentSchemaDriftCount,
        migratedCount: recordsToMigrate.length,
        prunedRelationsCount: totalPrunedRelations,
        fixedIntervalsCount: totalFixedIntervals,
        quarantinedFilesCount: 0,
        targetVersion,
        divergenceDetected: currentSchemaDriftCount > 0 || unparseableFiles.length > 0,
        actions,
        blockers,
        status: currentSchemaDriftCount === 0 && unparseableFiles.length === 0 ? "UP_TO_DATE" : "READY",
        recordMigrations,
        incompatibleRecords: [],
      };
    }

    if (incompatibleRecords.length > 0) {
      actions.push(`BLOCKED: ${incompatibleRecords.length} records have incompatible future versions.`);
      return {
        success: false,
        dryRun: false,
        currentSchemaDriftCount,
        migratedCount: 0,
        prunedRelationsCount: 0,
        fixedIntervalsCount: 0,
        quarantinedFilesCount: 0,
        targetVersion,
        divergenceDetected: true,
        actions,
        blockers,
        status: "BLOCKED",
        recordMigrations,
        incompatibleRecords,
      };
    }

    // 3. Execute Mode under state lock
    return this.withStateLock(() => {
      if (recordsToMigrate.length === 0 && unparseableFiles.length === 0) {
        return {
          success: true,
          dryRun: false,
          currentSchemaDriftCount: 0,
          migratedCount: 0,
          prunedRelationsCount: 0,
          fixedIntervalsCount: 0,
          quarantinedFilesCount: 0,
          targetVersion,
          divergenceDetected: false,
          actions: ["All research records are up to date in canonical v4 schema."],
          blockers: [],
          status: "UP_TO_DATE",
          recordMigrations: [],
          incompatibleRecords: [],
        };
      }

      // Create atomic backup before modifying files
      const backupMeta = this.createBackup("pre-research-migration");
      const backupId = backupMeta.id;
      actions.push(`Created atomic pre-migration backup: ${backupId}`);

      // Snapshot all research files being migrated for bit-for-bit rollback capability
      const backupDir = resolveSecurePath(this.backupsDir, backupId);
      const researchSnapshotDir = path.join(backupDir, "research-snapshot");
      fs.mkdirSync(researchSnapshotDir, { recursive: true });
      const snapshotEntries: Array<{ id: string; originalPath: string; snapshotPath: string }> = [];

      for (const rm of recordsToMigrate) {
        if (fs.existsSync(rm.sourcePath)) {
          const snapPath = path.join(researchSnapshotDir, `${rm.record.id}.json`);
          fs.copyFileSync(rm.sourcePath, snapPath);
          snapshotEntries.push({ id: rm.record.id, originalPath: rm.sourcePath, snapshotPath: snapPath });
        }
      }
      this.atomicWriteFileSync(
        path.join(researchSnapshotDir, "manifest.json"),
        JSON.stringify(snapshotEntries, null, 2)
      );

      // Write crash recovery journal before mutating files
      const migrationJournalPath = path.join(this.openmemoryDir, ".migration-in-progress.json");
      this.atomicWriteFileSync(
        migrationJournalPath,
        JSON.stringify(
          {
            operationId: "research-migration",
            backupId,
            targetVersion,
            startedAt: new Date().toISOString(),
            recordIds: recordsToMigrate.map(rm => rm.record.id),
          },
          null,
          2
        )
      );

      // Quarantine corrupt / unparseable files if requested or present
      if (unparseableFiles.length > 0 && options.quarantineCorruptFiles) {
        const quarantineDir = path.join(this.researchesDir, "quarantine");
        fs.mkdirSync(quarantineDir, { recursive: true });
        for (const uFile of unparseableFiles) {
          let srcPath = path.join(this.researchesDir, uFile);
          if (!fs.existsSync(srcPath)) {
            srcPath = path.join(this.knowledgeDir, uFile);
          }
          if (fs.existsSync(srcPath)) {
            const destPath = path.join(quarantineDir, `corrupt.${Date.now()}.${uFile}`);
            try {
              fs.renameSync(srcPath, destPath);
              quarantinedFilesCount++;
              actions.push(`Quarantined unparseable file: ${uFile} -> ${path.basename(destPath)}`);
            } catch (e) {
              blockers.push(`Failed to quarantine ${uFile}: ${(e as Error).message}`);
            }
          }
        }
      }

      fs.mkdirSync(this.researchesDir, { recursive: true });
      let migratedCount = 0;
      for (const rm of recordsToMigrate) {
        try {
          const targetPath = assertSecureFileName(this.researchesDir, `${rm.record.id}.json`);
          const payloadStr = JSON.stringify(rm.record, null, 2);
          this.atomicWriteFileSync(targetPath, payloadStr);

          // If the record originally lived directly in knowledgeDir root, clean it up
          const legacyRootPath = path.join(this.knowledgeDir, `${rm.record.id}.json`);
          if (legacyRootPath !== targetPath && fs.existsSync(legacyRootPath)) {
            try { fs.unlinkSync(legacyRootPath); } catch (_) { }
          }

          const stat = fs.statSync(targetPath);
          this.researchCache.set(rm.record.id, { mtimeMs: stat.mtimeMs, record: rm.record });
          this.knowledgeTMSSubsystem.clearResearchCache();
          migratedCount++;
          actions.push(`Migrated '${rm.record.id}' to schema v${targetVersion}`);
        } catch (e) {
          blockers.push(`Failed to write migrated record '${rm.record.id}': ${(e as Error).message}`);
        }
      }

      if (blockers.length > 0) {
        actions.push("Errors encountered during migration. Reverting via rollback...");
        try {
          this.rollbackResearchMigration(backupId);
          actions.push(`Successfully rolled back to backup ${backupId}`);
        } catch (rollbackErr) {
          actions.push(`CRITICAL: Rollback failed: ${(rollbackErr as Error).message}`);
        }
        try {
          if (fs.existsSync(migrationJournalPath)) fs.unlinkSync(migrationJournalPath);
        } catch (_) { }
        return {
          success: false,
          dryRun: false,
          backupId,
          currentSchemaDriftCount,
          migratedCount: 0,
          prunedRelationsCount: 0,
          fixedIntervalsCount: 0,
          quarantinedFilesCount,
          targetVersion,
          divergenceDetected: true,
          actions,
          blockers,
          status: "BLOCKED",
          recordMigrations,
          incompatibleRecords: [],
        };
      }

      try {
        if (fs.existsSync(migrationJournalPath)) fs.unlinkSync(migrationJournalPath);
      } catch (_) { }

      this.logEvent("research.migration_completed", {
        backupId,
        targetVersion,
        migratedCount,
        prunedRelationsCount: totalPrunedRelations,
        fixedIntervalsCount: totalFixedIntervals,
        quarantinedFilesCount,
      });

      return {
        success: true,
        dryRun: false,
        backupId,
        currentSchemaDriftCount,
        migratedCount,
        prunedRelationsCount: totalPrunedRelations,
        fixedIntervalsCount: totalFixedIntervals,
        quarantinedFilesCount,
        targetVersion,
        divergenceDetected: true,
        actions,
        blockers: [],
        status: "COMPLETED",
        recordMigrations,
        incompatibleRecords: [],
      };
    });
  }

  /**
   * Rollback a research schema migration using pre-migration backup (Hito G39)
   */
  public rollbackResearchMigration(backupId: string): ResearchRollbackResult {
    this.ensureStorageStructure();
    return this.withStateLock(() => {
      let restoredCount = 0;
      try {
        const cleanBackupId = validateDomainId(backupId, "backup");
        const backupDir = resolveSecurePath(this.backupsDir, cleanBackupId);
        const researchSnapshotDir = path.join(backupDir, "research-snapshot");
        const manifestPath = path.join(researchSnapshotDir, "manifest.json");

        if (fs.existsSync(manifestPath)) {
          const snapshotEntries: Array<{ id: string; originalPath: string; snapshotPath: string }> = JSON.parse(
            fs.readFileSync(manifestPath, "utf-8")
          );
          for (const entry of snapshotEntries) {
            if (fs.existsSync(entry.snapshotPath)) {
              const migratedPath = path.join(this.researchesDir, `${entry.id}.json`);
              if (migratedPath !== entry.originalPath && fs.existsSync(migratedPath)) {
                try { fs.unlinkSync(migratedPath); } catch (_) { }
              }
              fs.mkdirSync(path.dirname(entry.originalPath), { recursive: true });
              this.atomicWriteFileSync(entry.originalPath, fs.readFileSync(entry.snapshotPath, "utf-8"));
              restoredCount++;
            }
          }
        }
      } catch (e) {
        // Log if research snapshot parsing fails
      }

      let success = false;
      try {
        success = this.restoreBackup(backupId);
      } catch (err) {
        // Core state restore is a no-op if no core files were in snapshot
      }
      this.researchCache.clear();
      this.knowledgeTMSSubsystem.clearResearchCache();
      const finalSuccess = success || restoredCount > 0;
      this.logEvent("research.migration_rolled_back", { backupId, success: finalSuccess, restoredCount });
      return {
        success: finalSuccess,
        backupId,
        restoredCount,
        message: finalSuccess
          ? `Successfully rolled back research migration to backup '${backupId}'. Restored ${restoredCount} research files.`
          : `Failed to rollback research migration to backup '${backupId}'.`,
      };
    });
  }

  /**
   * Automatic recovery from an interrupted or crashed migration (Hito G39)
   */
  public recoverInterruptedMigration(): { recovered: boolean; backupId?: string; details: string[] } {
    if (this.isRecoveringMigration) {
      return { recovered: false, details: [] };
    }
    let journalPath = path.join(this.openmemoryDir, ".migration-in-progress.json");
    if (!fs.existsSync(journalPath) && fs.existsSync(path.join(this.baseDir, ".migration-in-progress.json"))) {
      journalPath = path.join(this.baseDir, ".migration-in-progress.json");
    }
    if (!fs.existsSync(journalPath)) {
      return { recovered: false, details: [] };
    }

    this.isRecoveringMigration = true;
    const details: string[] = [];
    try {
      const raw = fs.readFileSync(journalPath, "utf-8");
      let journal: any;
      try {
        journal = JSON.parse(raw);
      } catch (parseErr: any) {
        const corruptName = `.quarantined-migration-journal-${Date.now()}.json`;
        const quarantinePath = path.join(path.dirname(journalPath), corruptName);
        try {
          fs.renameSync(journalPath, quarantinePath);
          details.push(`Quarantined corrupt migration journal to ${corruptName}: ${parseErr.message}`);
        } catch (_) { }
        return { recovered: false, details };
      }

      const backupId = journal?.backupId;
      details.push(`Detected interrupted migration journal started at ${journal?.startedAt || "unknown"}`);
      if (backupId) {
        details.push(`Initiating automatic rollback to pre-migration backup: ${backupId}`);
        const rollbackRes = this.rollbackResearchMigration(backupId);
        details.push(rollbackRes.message);
      }
      try {
        if (fs.existsSync(journalPath)) {
          fs.unlinkSync(journalPath);
          details.push("Cleaned up interrupted migration journal marker.");
        }
      } catch (unlinkErr: any) {
        details.push(`Failed to clean up journal marker: ${unlinkErr.message}`);
      }
      this.logEvent("research.interrupted_migration_recovered", { backupId, details });
      return { recovered: true, backupId, details };
    } finally {
      this.isRecoveringMigration = false;
    }
  }

  /**
   * Read or Write Session Handoff (handoff.md)
   */
  public getOrInitHandoff(): string {
    this.ensureStorageStructure();
    if (fs.existsSync(this.handoffPath)) {
      return fs.readFileSync(this.handoffPath, "utf-8");
    }

    const manifest = this.getOrInitManifest();
    const state = this.getOrInitProjectState();
    const isInternalOpenMemory = Boolean(
      manifest.projectName && manifest.projectName.toLowerCase().includes("openmemory")
    );

    const activePhaseResolved = state.activePhase || (state.roadmap?.phases.find(p => p.id === state.roadmap?.activePhaseId)?.name || state.roadmap?.activePhaseId || state.currentStage || "Fase 1");

    const defaultHandoff = this.handoffContinuity.formatDefaultHandoff({
      projectName: manifest.projectName,
      activeGoal: state.activeGoal,
      activePhase: activePhaseResolved,
      currentStatus: state.currentStatus,
      isInternalOpenMemory,
    });

    this.saveHandoff(defaultHandoff);
    return defaultHandoff;
  }

  public saveHandoff(content: string): void {
    this.atomicWriteFileSync(this.handoffPath, content);
  }

  // =========================================================================
  // F3.3 SESSION HANDOFF ENGINE EXTENSIONS
  // =========================================================================

  /**
   * Parse Markdown Handoff into sections delimited by '## ' headers (F3.3-001)
   */
  public parseHandoffSections(markdown: string): HandoffSection[] {
    return this.handoffContinuity.parseSections(markdown);
  }

  /**
   * Internal Handoff Updater Helper (F12.4-B)
   * Internal privileged helper for StorageEngine operations (e.g. reconcileSessions).
   * Updates auto-owned sections while preserving human-owned sections verbatim.
   */
  private internalUpdateHandoff(updates: {
    activeGoal?: string;
    activePhase?: string;
    progressSummary?: string[];
    nextSteps?: string[];
  }): string {
    const rawHandoff = this.getOrInitHandoff();
    const manifest = this.getOrInitManifest();
    const state = this.getOrInitProjectState();
    const maxWords = manifest.config.maxHandoffWords || 500;
    const isInternalOpenMemory = Boolean(
      manifest.projectName && manifest.projectName.toLowerCase().includes("openmemory")
    );

    const finalMarkdown = this.handoffContinuity.composeUpdate(rawHandoff, updates, {
      projectName: manifest.projectName,
      activeGoal: state.activeGoal,
      activePhase: state.activePhase,
      currentStatus: state.currentStatus,
      maxWords,
      isInternalOpenMemory,
    });

    this.saveHandoff(finalMarkdown);
    return finalMarkdown;
  }

  /**
   * Private Session Ownership Authorization Helper (F12.6)
   * Validates that agentId and sessionId are non-empty strings,
   * that the session exists in ProjectState, belongs to agentId,
   * and is currently in ACTIVE or IDLE status.
   */
  private validateSessionOwnership(
    agentId: string,
    sessionId: string,
    operationName: string
  ): SessionRecord {
    if (!agentId || typeof agentId !== "string" || agentId.trim().length === 0 ||
      !sessionId || typeof sessionId !== "string" || sessionId.trim().length === 0) {
      throw new Error(`Missing required ownership parameters for ${operationName}: agentId and sessionId must be provided.`);
    }

    const state = this.getOrInitProjectState();
    const sessions = state.sessions || [];

    const session = sessions.find(s => s.id === sessionId);
    if (!session) {
      throw new Error(`Authorization failed for ${operationName}: session '${sessionId}' not found in session registry (does not exist in session registry).`);
    }

    if (session.agentId !== agentId) {
      throw new Error(`Authorization failed for ${operationName}: caller agent '${agentId}' does not match session assigned agent '${session.agentId}'.`);
    }

    if (session.status !== "ACTIVE" && session.status !== "IDLE") {
      throw new Error(`Authorization failed for ${operationName}: session '${sessionId}' is in terminal/unauthorized status '${session.status}' (must be ACTIVE or IDLE).`);
    }

    return session;
  }

  /**
   * Non-destructive Handoff Updater with Session Ownership Authorization (F12.4-B)
   * Validates mandatory agentId and sessionId against session registry (must be ACTIVE or IDLE).
   * Updates auto-owned sections while preserving human-owned sections verbatim.
   */
  public updateHandoff(
    updates: {
      activeGoal?: string;
      activePhase?: string;
      progressSummary?: string[];
      nextSteps?: string[];
    },
    agentId: string,
    sessionId: string
  ): string {
    this.validateSessionOwnership(agentId, sessionId, "updateHandoff");

    return this.withStateLock(() => {
      return this.internalUpdateHandoff(updates);
    }, agentId);
  }

  public async updateHandoffAsync(
    updates: {
      activeGoal?: string;
      activePhase?: string;
      progressSummary?: string[];
      nextSteps?: string[];
    },
    agentId: string,
    sessionId: string
  ): Promise<string> {
    this.validateSessionOwnership(agentId, sessionId, "updateHandoff");

    return this.withStateLockAsync(async () => {
      return this.internalUpdateHandoff(updates);
    }, agentId);
  }

  /**
   * Word count ceiling safeguard (F3.3-003)
   */
  public truncateHandoffWords(markdown: string, maxWords: number): string {
    return this.handoffContinuity.truncateWords(markdown, maxWords);
  }

  // =========================================================================
  // F3.4 PROJECT CONTEXT & MEMORY INTEGRATION ENGINE EXTENSIONS
  // =========================================================================

  /**
   * Create or update an Architecture Decision Record (ADR) atomically with mandatory session ownership authorization (F3.4 & F12.6)
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  public saveADR(
    adr: Omit<ADRRecord, "id"> & { id?: string },
    agentId: string,
    sessionId: string
  ): ADRRecord {
    const record = this.adrGovernanceSubsystem.saveADR(adr, agentId, sessionId);
    if (this.persistenceAdapter && this.persistenceAdapter.backendName === "sqlite") {
      try {
        this.persistenceAdapter.saveADR(record);
      } catch (err) {
        console.warn("[OpenMemory Storage] Failed to persist ADR to SQLite adapter:", err);
      }
    }
    return record;
  }

  public async saveADRAsync(
    adr: Omit<ADRRecord, "id"> & { id?: string },
    agentId: string,
    sessionId: string
  ): Promise<ADRRecord> {
    const record = this.saveADR(adr, agentId, sessionId);
    if (this.persistenceAdapter?.saveADRAsync && this.persistenceAdapter.backendName === "sqlite") {
      await this.persistenceAdapter.saveADRAsync(record);
    }
    return record;
  }

  /**
   * Parse ADR Markdown file into ADRRecord structure
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  private parseADRMarkdown(content: string, filename: string): ADRRecord {
    return this.adrGovernanceSubsystem.parseADRMarkdown(content, filename);
  }

  /**
   * Evaluate multi-agent ADR voting consensus deterministically (F9.2)
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  public evaluateADRConsensus(adr: ADRRecord): ADRRecord["status"] {
    return this.adrGovernanceSubsystem.evaluateADRConsensus(adr);
  }

  // =========================================================================
  // F9.2 ADVISORY LOCKING & MULTI-AGENT ADR VOTING
  // =========================================================================

  // =========================================================================
  // F9.2 & F12.3-E ADVISORY & TRANSACTIONAL LOCKING
  // =========================================================================

  /**
   * Detailed advisory lock acquisition with atomic stale lock recovery & token generation (F12.3-E)
   */
  public tryAcquireLockDetailed(resourceKey: string, agentId: string, ttlMs: number = 5000): LockResult {
    return this.persistenceEngine.tryAcquireLockDetailed(resourceKey, agentId, ttlMs);
  }

  /**
   * Non-blocking advisory lock acquisition (F9.2)
   */
  public tryAcquireLock(resourceKey: string, agentId: string, ttlMs: number = 5000): boolean {
    return this.persistenceEngine.tryAcquireLock(resourceKey, agentId, ttlMs);
  }

  /**
   * Detailed advisory lock release verifying ownership token (F12.3-E)
   */
  public releaseLockDetailed(resourceKey: string, agentId: string, token?: string): boolean {
    return this.persistenceEngine.releaseLockDetailed(resourceKey, agentId, token);
  }

  /**
   * Explicit advisory lock release by owner agent (F9.2)
   */
  public releaseLock(resourceKey: string, agentId: string): boolean {
    return this.persistenceEngine.releaseLock(resourceKey, agentId);
  }

  /**
   * Execute state mutation within inter-process transaction lock with reentrancy support (F12.3-E)
   */
  public withStateLock<T>(
    fn: () => T,
    agentId: string = "system",
    options?: { maxWaitMs?: number; lockTimeoutMs?: number; staleThresholdMs?: number }
  ): T {
    return this.persistenceEngine.withStateLock(fn, agentId, options);
  }

  public async withStateLockAsync<T>(
    fn: () => Promise<T> | T,
    agentId: string = "system",
    options?: { maxWaitMs?: number; lockTimeoutMs?: number; staleThresholdMs?: number }
  ): Promise<T> {
    return this.persistenceEngine.withStateLockAsync(fn, agentId, options);
  }

  /**
   * Cleanup stale lock files and orphan temp locks (F9.2)
   */
  public cleanupStaleLocks(olderThanMs?: number): number {
    return this.persistenceEngine.cleanupStaleLocks(olderThanMs);
  }

  /**
   * Diagnostic inspection of active advisory locks in locks directory (G7 / G8)
   */
  public inspectLocks(): import("./storage/core/persistence-engine").LockStateInfo[] {
    return this.persistenceEngine.inspectLocks();
  }

  /**
   * Consolidated Operational Health Model (G10)
   * Evaluates storage, SQLite quiescence, advisory lock liveness, health coordinator,
   * promotion state, and candidate artifact integrity into a single unified health view.
   */
  public getConsolidatedHealthSummary(options?: { rootDir?: string }): ConsolidatedHealthReport {
    const timestamp = new Date().toISOString();
    let overallStatus: HealthSeverity = "HEALTHY";

    // 1. Storage Diagnostics (read-only)
    let storageDiag: DiagnosticReport = {
      status: "UNKNOWN",
      timestamp,
      checks: [],
      orphanedTempFilesRemoved: 0,
    };
    try {
      storageDiag = this.runDiagnostics({ repair: false, rootDir: options?.rootDir });
      const failedChecks = storageDiag.checks.filter((c) => !c.passed);
      const criticalFailures = failedChecks.filter(
        (c) => c.subsystem !== "sqlite-quiescence" && c.subsystem !== "concurrency-locks"
      );
      if (criticalFailures.length > 0) {
        overallStatus = "CORRUPTED";
      } else if (failedChecks.length > 0) {
        overallStatus = "DEGRADED";
      }
    } catch (_) {
      overallStatus = "UNKNOWN";
    }

    // 2. SQLite Lifecycle
    let quiescent = true;
    let managedCount = 0;
    let activeDatabases: string[] = [];
    try {
      managedCount = this.sqliteLifecycle.getManagedDatabases().length;
      const scanRoot = options?.rootDir || path.resolve(this.openmemoryDir, "..");
      const audit = this.auditWorkspaceSQLite(scanRoot);
      quiescent = audit.quiescent;
      activeDatabases = audit.activeDbs;
      if (!quiescent && overallStatus !== "CORRUPTED") {
        overallStatus = "DEGRADED";
      }
    } catch (_) {
      quiescent = false;
      if (overallStatus !== "CORRUPTED") overallStatus = "DEGRADED";
    }

    // 3. Advisory Locks
    let totalLocks = 0;
    let activeLocks = 0;
    let staleLocks = 0;
    let deadProcessLocks = 0;
    try {
      const lockInfos = this.persistenceEngine.inspectLocks();
      totalLocks = lockInfos.length;
      activeLocks = lockInfos.filter((l) => l.isLocked).length;
      staleLocks = lockInfos.filter((l) => l.isStale).length;
      deadProcessLocks = lockInfos.filter((l) => l.deadProcess).length;
      if (deadProcessLocks > 0) {
        overallStatus = "CORRUPTED";
      } else if (staleLocks > 0 && overallStatus !== "CORRUPTED") {
        overallStatus = "DEGRADED";
      }
    } catch (_) { }

    // 4. Health Coordinator
    const coordinator = this.healthCoordinator;
    const coordStatus: HealthCoordinatorStatus = coordinator
      ? coordinator.getStatus()
      : {
        running: false,
        enabled: false,
        intervalMs: 0,
        lastExecutionAt: undefined,
        totalExecutions: 0,
        totalFailures: 0,
        totalSkippedDueToOverlap: 0,
      };

    // 5. Promotion status (Fail-closed on corrupted manifest or pending transaction)
    let isInterrupted = false;
    let lastOperationId: string | undefined;
    let lastState: string | undefined;
    let lastCommittedAt: string | undefined;
    try {
      const manifestPath = path.join(this.baseDir, "operation_manifest.json");
      if (fs.existsSync(manifestPath)) {
        try {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
          lastOperationId = manifest.operationId;
          lastState = manifest.state;
          lastCommittedAt = manifest.committedAt;
          const incomplete = ["LOCK_ACQUIRED", "PREFLIGHT_VERIFIED", "BACKED_UP", "APPLYING", "SMOKE_TESTING", "POST_VERIFYING", "ROLLING_BACK"];
          if (incomplete.includes(manifest.state)) {
            isInterrupted = true;
            overallStatus = "CORRUPTED";
          }
        } catch (_) {
          isInterrupted = true;
          overallStatus = "CORRUPTED";
        }
      }
    } catch (_) { }

    // 6. Candidate Artifact (Inspects latest candidate or historical baseline without silent fallback)
    let candidatePresent = false;
    let candidateSha256: string | undefined;
    let candidateSize: number | undefined;
    let candidateVersion = "0.3.15-rc2";
    let candidateRole: "QUALIFIED_RELEASE_CANDIDATE" | "PRESERVED_HISTORICAL_BASELINE" | "CUSTOM_ARTIFACT" = "QUALIFIED_RELEASE_CANDIDATE";
    let candidateStatus: "PRESENT" | "INTEGRITY_VERIFIED" | "UNVERIFIED" | "MISSING" = "MISSING";
    try {
      const rc2Path = path.join(this.baseDir, ".work", "artifacts", "openmemory-0.3.15-rc2.tgz");
      const rc1Path = path.join(this.baseDir, ".work", "artifacts", "openmemory-0.3.15-rc1.tgz");

      let tarPath = rc2Path;
      if (!fs.existsSync(tarPath)) {
        if (fs.existsSync(rc1Path)) {
          tarPath = rc1Path;
          candidateVersion = "0.3.15-rc1";
          candidateRole = "PRESERVED_HISTORICAL_BASELINE";
        }
      }

      if (fs.existsSync(tarPath)) {
        candidatePresent = true;
        const buf = fs.readFileSync(tarPath);
        candidateSize = buf.length;
        candidateSha256 = crypto.createHash("sha256").update(buf).digest("hex");
        const knownHash = candidateVersion === "0.3.15-rc2"
          ? "a82a2a02a5db20d0d96ae8fb913c04ca937e683da870d7fdbddb06ea77f8bfc5"
          : (candidateVersion === "0.3.15-rc1" ? "8b3df7e15222cfcce93d33044efc817e2c10564aa996af389a9603b66595d716" : null);

        if (knownHash && candidateSha256.toLowerCase() === knownHash.toLowerCase()) {
          candidateStatus = "INTEGRITY_VERIFIED";
        } else if (knownHash) {
          candidateStatus = "UNVERIFIED";
        } else {
          candidateStatus = "PRESENT";
        }
      }
    } catch (_) { }

    return {
      overallStatus,
      timestamp,
      storage: {
        status: storageDiag.status,
        orphanedTempFilesRemoved: storageDiag.orphanedTempFilesRemoved,
        subsystems: storageDiag.subsystems,
      },
      sqliteLifecycle: {
        quiescent,
        managedCount,
        activeDatabases,
      },
      advisoryLocks: {
        total: totalLocks,
        active: activeLocks,
        stale: staleLocks,
        deadProcessLocks,
      },
      healthCoordinator: {
        running: coordStatus.running,
        enabled: coordStatus.enabled,
        intervalMs: coordStatus.intervalMs,
        lastExecutionAt: coordStatus.lastExecutionAt,
        totalExecutions: coordStatus.totalExecutions,
        totalFailures: coordStatus.totalFailures,
        totalSkippedDueToOverlap: coordStatus.totalSkippedDueToOverlap,
      },
      promotion: {
        isInterrupted,
        lastOperationId,
        lastState,
        lastCommittedAt,
      },
      candidateArtifact: {
        version: candidateVersion,
        present: candidatePresent,
        sha256: candidateSha256,
        sizeBytes: candidateSize,
      },
    };
  }


  /**
   * Cast vote on ADR with advisory locking and consensus re-evaluation under mandatory session authorization (F9.2 & F12.6)
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  public voteADR(
    adrId: string,
    agentId: string,
    sessionId: string,
    decision: "APPROVE" | "REJECT",
    rationale?: string
  ): ADRRecord {
    const record = this.adrGovernanceSubsystem.voteADR(adrId, agentId, sessionId, decision, rationale);
    if (this.persistenceAdapter && this.persistenceAdapter.backendName === "sqlite") {
      try {
        this.persistenceAdapter.saveADR(record);
        const vote = record.votes?.find(v => v.agentId === agentId);
        if (vote) {
          this.persistenceAdapter.saveADRVote(record.id, vote);
        }
      } catch (err) {
        console.warn("[OpenMemory Storage] Failed to persist ADR vote to SQLite adapter:", err);
      }
    }
    return record;
  }

  public async voteADRAsync(
    adrId: string,
    agentId: string,
    sessionId: string,
    decision: "APPROVE" | "REJECT",
    rationale?: string
  ): Promise<ADRRecord> {
    const record = this.voteADR(adrId, agentId, sessionId, decision, rationale);
    if (this.persistenceAdapter?.saveADRAsync && this.persistenceAdapter.backendName === "sqlite") {
      await this.persistenceAdapter.saveADRAsync(record);
    }
    return record;
  }

  /**
   * Index and list all ADR records sorted by ID (F3.4-002)
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  public listADRs(): ADRRecord[] {
    if (this.persistenceAdapter && this.persistenceAdapter.backendName === "sqlite") {
      const sqliteAdrs = this.persistenceAdapter.listADRs();
      if (sqliteAdrs && sqliteAdrs.length > 0) return sqliteAdrs;
    }
    return this.adrGovernanceSubsystem.listADRs();
  }

  public async listADRsAsync(): Promise<ADRRecord[]> {
    return this.listADRs();
  }

  /**
   * Get single ADR record by ID (F3.4-003)
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  public getADR(id: string): ADRRecord | null {
    if (this.persistenceAdapter && this.persistenceAdapter.backendName === "sqlite") {
      const sqliteAdr = this.persistenceAdapter.getADR(id);
      if (sqliteAdr) return sqliteAdr;
    }
    return this.adrGovernanceSubsystem.getADR(id);
  }

  public async getADRAsync(id: string): Promise<ADRRecord | null> {
    return this.getADR(id);
  }

  /**
   * Add active task to project state (F3.4-004)
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public addTask(
    description: string,
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED" = "PENDING"
  ): TaskState {
    return this.workstreamTaskSubsystem.addTask(description, status);
  }

  /**
   * Update active task status in project state (F3.4-004)
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public updateTaskStatus(
    id: string,
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED"
  ): TaskState {
    return this.workstreamTaskSubsystem.updateTaskStatus(id, status);
  }

  /**
   * Update active project goal and phase (F3.4-004)
   */
  public setActiveGoal(goal: string, stageOrPhase?: string): ProjectState {
    const state = this.getOrInitProjectState();
    state.activeGoal = goal;
    if (stageOrPhase) {
      state.currentStage = stageOrPhase as any;
    }
    this.saveProjectState(state);
    return state;
  }

  /**
   * Synthesize project context summary in Markdown (F3.4-005)
   */
  public formatProjectContextSummary(): string {
    const manifest = this.getOrInitManifest();
    const state = this.getOrInitProjectState();
    const adrs = this.listADRs();
    const handoff = this.getOrInitHandoff();
    const handoffWords = handoff.split(/\s+/).length;

    const tasksStr =
      state.activeTasks.length === 0
        ? "* No active tasks registered."
        : state.activeTasks
          .map((t) => `* [${t.status}] ${t.id}: ${t.description}`)
          .join("\n");

    const adrsStr =
      adrs.length === 0
        ? "* No ADRs registered."
        : adrs.map((a) => `* [${a.status}] ${a.id}: ${a.title} (${a.date})`).join("\n");

    const activePhaseResolved =
      state.activePhase ||
      state.roadmap?.phases.find((p) => p.id === state.roadmap?.activePhaseId)?.name ||
      state.roadmap?.activePhaseId ||
      state.currentStage ||
      "Fase 1";

    return `# OpenMemory Project Context Summary

**Project:** ${manifest.projectName} (v${manifest.version})\n**Active Phase:** ${activePhaseResolved}\n**Current Goal:** ${state.activeGoal}\n**Status:** ${state.currentStatus}\n**Last Updated:** ${state.lastUpdated}\n
## Active Tasks
${tasksStr}

## Architectural Decision Records (ADRs)
${adrsStr}

## Session Continuity Handoff Pointer
* Active Session Handoff: \`.openmemory/handoff.md\` (${handoffWords} words)
`;
  }

  // =========================================================================
  // F3.5 MULTI-SESSION RECOVERY, BACKUP ENGINE & DIAGNOSTICS EXTENSIONS
  // =========================================================================

  /**
   * Scan .openmemory/ directory recursively and remove orphaned .tmp files (F3.5-001)
   */
  public cleanupTempFiles(): number {
    this.ensureStorageStructure();
    let removedCount = 0;

    const scanDir = (dirPath: string) => {
      if (!fs.existsSync(dirPath)) return;
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
          scanDir(fullPath);
        } else if (entry.isFile() && entry.name.endsWith(".tmp")) {
          try {
            fs.unlinkSync(fullPath);
            removedCount++;
          } catch (_) { }
        }
      }
    };

    scanDir(this.openmemoryDir);
    return removedCount;
  }

  /**
   * Create atomic backup snapshot of critical state files in .openmemory/backups/ (F3.5-002)
   */
  public createBackup(label: string = "manual"): BackupMetadata {
    this.ensureStorageStructure();
    return this.withStateLock(() => {
      return this.backupManager.createBackup(label);
    }, "storage-create-backup");
  }

  public async createBackupAsync(label: string = "manual"): Promise<BackupMetadata> {
    this.ensureStorageStructure();
    return this.withStateLockAsync(async () => {
      return this.backupManager.createBackup(label);
    }, "storage-create-backup");
  }

  /**
   * List available backup snapshots in .openmemory/backups/ (F3.5-003)
   */
  public listBackups(): BackupMetadata[] {
    this.ensureStorageStructure();
    return this.backupManager.listBackups();
  }

  /**
   * Restore state files from specified backup snapshot with transactional staging & rollback (F3.5 / R2-R3 Reconciled)
   */
  public restoreBackup(backupId: string): boolean {
    this.ensureStorageStructure();
    return this.withStateLock(() => {
      // Check if backup contains legacy stage-state.json
      const backupDir = path.join(this.backupsDir, backupId);
      const backupLegacyStagePath = path.join(backupDir, "stage-state.json");
      let legacyData: any = null;
      if (fs.existsSync(backupLegacyStagePath)) {
        try {
          legacyData = JSON.parse(fs.readFileSync(backupLegacyStagePath, "utf-8"));
        } catch (_) {}
      }

      const result = this.backupManager.restoreBackup(backupId);

      // Single Source of Truth Invariant post-restore:
      // If legacy stage-state.json was present in the restored backup, migrate it into canonical state
      if (legacyData) {
        this.saveCanonicalState(legacyData);
      }
      const legacyStagePath = path.join(this.openmemoryDir, "stage-state.json");
      if (fs.existsSync(legacyStagePath)) {
        try {
          fs.unlinkSync(legacyStagePath);
        } catch (_) {}
      }

      return result.success;
    }, "storage-restore-backup");
  }

  public getBackupManager(): BackupManager {
    return this.backupManager;
  }

  public recoverInterruptedRestore(): { recovered: boolean; operationsRolledBack: number; details: string[]; quarantined?: number } {
    this.ensureStorageStructure();
    return this.withStateLock(() => {
      return this.backupManager.recoverInterruptedRestore();
    }, "storage-crash-recovery");
  }

  /**
   * Storage Engine Diagnostics and Auto-Recovery (F3.5-005 / G7 Enhanced)
   * Comprehensive Observability across Manifest, State, Handoff, ADRs, TMS, Sessions, DAG, Locks, Logs & SQLite.
   */
  public runDiagnostics(options?: { repair?: boolean; rootDir?: string }): DiagnosticReport {
    this.ensureStorageStructure();
    const checks: DiagnosticCheck[] = [];
    let repaired = false;
    const shouldRepair = Boolean(options?.repair);

    // 1. Cleanup temp files
    const orphanedTempFilesRemoved = this.cleanupTempFiles();
    if (orphanedTempFilesRemoved > 0) {
      repaired = true;
    }

    // 2. Manifest check
    try {
      this.getOrInitManifest();
      checks.push({ name: "Framework Manifest", passed: true, details: "openmemory.json valid", subsystem: "manifest" });
    } catch (err) {
      repaired = true;
      checks.push({ name: "Framework Manifest", passed: false, details: `Recovered: ${(err as Error).message}`, subsystem: "manifest" });
    }

    // 3. Project state check
    try {
      this.getOrInitProjectState();
      checks.push({ name: "Project State", passed: true, details: "project-state.json valid", subsystem: "project-state" });
    } catch (err) {
      repaired = true;
      checks.push({ name: "Project State", passed: false, details: `Recovered: ${(err as Error).message}`, subsystem: "project-state" });
    }

    // 4. Handoff check
    try {
      const handoff = this.getOrInitHandoff();
      checks.push({
        name: "Session Handoff",
        passed: true,
        details: `handoff.md valid (${handoff.split(/\s+/).length} words)`,
        subsystem: "handoff",
      });
    } catch (err) {
      repaired = true;
      checks.push({ name: "Session Handoff", passed: false, details: `Recovered: ${(err as Error).message}`, subsystem: "handoff" });
    }

    // 5. ADR directory check
    try {
      const adrs = this.listADRs();
      checks.push({ name: "ADR Registry", passed: true, details: `${adrs.length} ADR records indexed`, subsystem: "adr-registry" });
    } catch (err) {
      checks.push({ name: "ADR Registry", passed: false, details: (err as Error).message, subsystem: "adr-registry" });
    }

    // 6. Knowledge registry & Bi-temporal TMS Integrity check (Hito G37 Enhanced)
    let knowledgeIntegrityReport: KnowledgeIntegrityAudit | undefined = undefined;
    try {
      const researches = this.listResearches();
      knowledgeIntegrityReport = this.knowledgeTMS.auditKnowledgeIntegrity(researches);
      if (knowledgeIntegrityReport.valid) {
        checks.push({
          name: "Knowledge & TMS Integrity",
          passed: true,
          details: `${knowledgeIntegrityReport.totalResearches} Research record(s), ${knowledgeIntegrityReport.totalItems} item(s), ${knowledgeIntegrityReport.totalRelations} relation(s) indexed with 0 errors`,
          subsystem: "knowledge-tms",
        });
      } else {
        const errorCount = knowledgeIntegrityReport.issues.filter((i) => i.severity === "ERROR").length;
        checks.push({
          name: "Knowledge & TMS Integrity",
          passed: false,
          details: `${errorCount} error(s) detected (${knowledgeIntegrityReport.issues.map((i) => i.message).slice(0, 2).join("; ")})`,
          subsystem: "knowledge-tms",
        });
      }
    } catch (err) {
      checks.push({ name: "Knowledge & TMS Integrity", passed: false, details: (err as Error).message, subsystem: "knowledge-tms" });
    }

    // 7. Session registry check (G7 Observability)
    try {
      const sessions = this.listSessions();
      const activeSessions = sessions.filter((s) => s.status === "ACTIVE");
      checks.push({
        name: "Session Registry",
        passed: true,
        details: `${sessions.length} session(s) tracked (${activeSessions.length} active)`,
        subsystem: "session-registry",
      });
    } catch (err) {
      checks.push({ name: "Session Registry", passed: false, details: (err as Error).message, subsystem: "session-registry" });
    }

    // 8. Task Graph Consistency & DAG Cycle Detection (G7 Observability)
    try {
      const state = this.getOrInitProjectState();
      const tasks = this.taskDAG.listTasks(state);
      const cycleDiag = detectTaskGraphCycles(tasks);
      if (cycleDiag.hasCycle) {
        checks.push({
          name: "Task Graph Consistency",
          passed: false,
          details: `Cycle detected: ${cycleDiag.cyclePath ? cycleDiag.cyclePath.join(" -> ") : "cyclic path"}`,
          subsystem: "task-dag",
        });
      } else {
        checks.push({
          name: "Task Graph Consistency",
          passed: true,
          details: `${tasks.length} task(s) indexed with 0 dependency cycles`,
          subsystem: "task-dag",
        });
      }
    } catch (err) {
      checks.push({ name: "Task Graph Consistency", passed: false, details: (err as Error).message, subsystem: "task-dag" });
    }

    // 9. Concurrency & Advisory Locks (G7 Observability & Auto-Recovery)
    let activeLocksCount = 0;
    try {
      const lockInfos = this.persistenceEngine.inspectLocks();
      activeLocksCount = lockInfos.filter((l: any) => l.isLocked).length;
      const staleLocks = lockInfos.filter((l: any) => l.isStale);

      if (staleLocks.length > 0) {
        if (shouldRepair) {
          const cleaned = this.persistenceEngine.cleanupStaleLocks(0);
          repaired = true;
          checks.push({
            name: "Advisory Locks",
            passed: true,
            repaired: true,
            details: `Cleaned ${cleaned} stale/expired advisory lock(s)`,
            subsystem: "concurrency-locks",
          });
        } else {
          checks.push({
            name: "Advisory Locks",
            passed: false,
            details: `${staleLocks.length} stale/expired advisory lock(s) detected (${staleLocks.map((s: any) => s.lockFileName).join(", ")})`,
            subsystem: "concurrency-locks",
          });
        }
      } else {
        checks.push({
          name: "Advisory Locks",
          passed: true,
          details: `${activeLocksCount} active lock(s), 0 stale/expired`,
          subsystem: "concurrency-locks",
        });
      }
    } catch (err) {
      checks.push({ name: "Advisory Locks", passed: false, details: (err as Error).message, subsystem: "concurrency-locks" });
    }

    // 10. Telemetry & Event Log Integrity (G7 Observability & Auto-Quarantine)
    let tornLogLinesCount = 0;
    try {
      const logAudit = this.eventLogger.auditEventLogIntegrity();
      tornLogLinesCount = logAudit.corruptLines;
      if (logAudit.corruptLines > 0) {
        if (shouldRepair) {
          const repairRes = this.eventLogger.repairEventLog();
          repaired = true;
          checks.push({
            name: "Telemetry Event Logs",
            passed: true,
            repaired: true,
            details: `Quarantined ${repairRes.quarantinedLinesCount} torn log line(s) to ${repairRes.quarantineFile || "quarantine"}`,
            subsystem: "telemetry-logs",
          });
        } else {
          checks.push({
            name: "Telemetry Event Logs",
            passed: false,
            details: `${logAudit.corruptLines} torn/malformed log line(s) detected at line(s): ${logAudit.corruptLineNumbers.join(", ")}`,
            subsystem: "telemetry-logs",
          });
        }
      } else {
        checks.push({
          name: "Telemetry Event Logs",
          passed: true,
          details: `events.jsonl valid (${logAudit.validLines} verified entries, 0 torn)`,
          subsystem: "telemetry-logs",
        });
      }
    } catch (err) {
      checks.push({ name: "Telemetry Event Logs", passed: false, details: (err as Error).message, subsystem: "telemetry-logs" });
    }

    // 11. SQLite Storage Quiescence Audit (G7 Observability)
    let sqliteQuiescent = true;
    try {
      const scanRoot = options?.rootDir || path.resolve(this.openmemoryDir, "..");
      const sqliteAudit = this.auditWorkspaceSQLite(scanRoot);
      sqliteQuiescent = sqliteAudit.quiescent;
      if (!sqliteAudit.quiescent) {
        checks.push({
          name: "SQLite Storage Quiescence",
          passed: false,
          details: `Active unconsolidated SQLite transactions detected in: ${sqliteAudit.activeDbs.join(", ")}`,
          subsystem: "sqlite-quiescence",
        });
      } else {
        checks.push({
          name: "SQLite Storage Quiescence",
          passed: true,
          details: `${sqliteAudit.totalDbs} database(s) verified quiescent (0 active WAL/SHM)`,
          subsystem: "sqlite-quiescence",
        });
      }
    } catch (err) {
      checks.push({ name: "SQLite Storage Quiescence", passed: false, details: (err as Error).message, subsystem: "sqlite-quiescence" });
    }

    // 12. Disaster Recovery Snapshot State (G7 Observability)
    let quarantineCount = 0;
    try {
      const backupsDir = path.join(this.openmemoryDir, "backups");
      let pendingRecoveryCount = 0;
      if (fs.existsSync(backupsDir)) {
        const entries = fs.readdirSync(backupsDir);
        for (const e of entries) {
          if (e.startsWith(".recovery-")) {
            pendingRecoveryCount++;
          }
          if (e.startsWith(".quarantine-")) {
            quarantineCount++;
          }
        }
      }

      if (pendingRecoveryCount > 0) {
        if (shouldRepair) {
          const recRes = this.recoverInterruptedRestore();
          repaired = true;
          checks.push({
            name: "Disaster Recovery Snapshots",
            passed: true,
            repaired: true,
            details: `Recovered ${recRes.operationsRolledBack} interrupted operation(s)`,
            subsystem: "disaster-recovery",
          });
        } else {
          checks.push({
            name: "Disaster Recovery Snapshots",
            passed: false,
            details: `${pendingRecoveryCount} uncommitted recovery snapshot(s) found`,
            subsystem: "disaster-recovery",
          });
        }
      } else {
        checks.push({
          name: "Disaster Recovery Snapshots",
          passed: true,
          details: `0 interrupted restores, ${quarantineCount} quarantined snapshot(s)`,
          subsystem: "disaster-recovery",
        });
      }
    } catch (err) {
      checks.push({ name: "Disaster Recovery Snapshots", passed: false, details: (err as Error).message, subsystem: "disaster-recovery" });
    }

    // Subsystems rollup
    const subsystems: Record<string, { status: "PASS" | "WARN" | "FAIL"; checksCount: number }> = {};
    for (const check of checks) {
      const sub = check.subsystem || "general";
      if (!subsystems[sub]) {
        subsystems[sub] = { status: "PASS", checksCount: 0 };
      }
      subsystems[sub].checksCount++;
      if (!check.passed) {
        subsystems[sub].status = "FAIL";
      } else if (check.repaired && subsystems[sub].status !== "FAIL") {
        subsystems[sub].status = "WARN";
      }
    }

    const hasFailures = checks.some((c) => !c.passed);
    const status: DiagnosticReport["status"] = hasFailures
      ? "CORRUPTED"
      : repaired
        ? "REPAIRED"
        : "HEALTHY";

    return {
      status,
      timestamp: new Date().toISOString(),
      checks,
      orphanedTempFilesRemoved,
      subsystems,
      quarantineCount,
      activeLocksCount,
      tornLogLinesCount,
      sqliteQuiescent,
      knowledgeIntegrity: knowledgeIntegrityReport,
    };
  }

  private auditWorkspaceSQLite(scanRoot: string): { quiescent: boolean; totalDbs: number; activeDbs: string[] } {
    const activeDbs: string[] = [];
    let totalDbs = 0;

    const scanDir = (dir: string, depth: number = 0) => {
      if (depth > 5) return;
      if (!fs.existsSync(dir)) return;
      let entries: string[] = [];
      try {
        entries = fs.readdirSync(dir);
      } catch (_) {
        return;
      }

      for (const entry of entries) {
        if (
          entry === "node_modules" ||
          entry === ".git" ||
          entry === "backups" ||
          entry === "scratch" ||
          entry === "dist" ||
          entry === ".work" ||
          entry === ".turbo" ||
          entry === ".next"
        ) continue;

        const fullPath = path.join(dir, entry);
        let stat: fs.Stats;
        try {
          stat = fs.lstatSync(fullPath);
          if (stat.isSymbolicLink()) continue; // Protect against external symlink cycles
        } catch (_) {
          continue;
        }

        if (stat.isDirectory()) {
          scanDir(fullPath, depth + 1);
        } else if (stat.isFile() && (entry.endsWith(".db") || entry.endsWith(".sqlite"))) {
          totalDbs++;
          const walPath = fullPath + "-wal";
          let active = false;

          if (fs.existsSync(walPath)) {
            try {
              if (fs.statSync(walPath).size > 0) {
                active = true;
              }
            } catch (_) { }
          }
          // Note: .db-shm is the shared memory index in SQLite WAL mode.
          // In SQLite, .db-shm may exist with 32KB allocation even when the database is idle/closed.
          // It only indicates active uncheckpointed state if .db-wal exists and has size > 0.
          if (active) {
            activeDbs.push(path.relative(scanRoot, fullPath));
          }
        }
      }
    };

    scanDir(scanRoot, 0);
    return {
      quiescent: activeDbs.length === 0,
      totalDbs,
      activeDbs,
    };
  }

  // =========================================================================
  // SQLITE LIFECYCLE & SAFE CHECKPOINTING (G7.2 / G8)
  // =========================================================================

  public getSQLiteLifecycle(): SQLiteLifecycleManager {
    return this.sqliteLifecycle;
  }

  public checkpointDatabase(
    dbPath: string,
    options?: SQLiteCheckpointOptions
  ): SQLiteCheckpointResult {
    return this.sqliteLifecycle.checkpoint(dbPath, options);
  }

  public checkpointAllManaged(
    options?: SQLiteCheckpointOptions
  ): SQLiteBatchMaintenanceReport {
    return this.sqliteLifecycle.checkpointAllManaged(options);
  }

  public checkpointWorkspace(
    scanRoot?: string,
    options?: SQLiteCheckpointOptions
  ): SQLiteBatchMaintenanceReport {
    return this.sqliteLifecycle.checkpointWorkspace(scanRoot, options);
  }

  public startHealthCoordinator(options?: HealthCoordinatorConfig): DiagnosticHealthCoordinator {
    if (this.healthCoordinator) {
      this.healthCoordinator.stop();
    }
    this.healthCoordinator = new DiagnosticHealthCoordinator(this, options);
    this.healthCoordinator.start();
    return this.healthCoordinator;
  }

  public stopHealthCoordinator(): void {
    if (this.healthCoordinator) {
      this.healthCoordinator.stop();
      this.healthCoordinator = undefined;
    }
  }

  public getHealthCoordinator(): DiagnosticHealthCoordinator | undefined {
    return this.healthCoordinator;
  }

  public shutdown(options?: { checkpoint?: boolean; checkpointOptions?: SQLiteCheckpointOptions }): void {
    if (this.healthCoordinator) {
      this.healthCoordinator.stop();
      this.healthCoordinator = undefined;
    }
    if (options?.checkpoint) {
      try {
        this.checkpointAllManaged(options.checkpointOptions);
      } catch (err: any) {
        this.logEvent("sqlite.shutdown_checkpoint_error", { error: err.message }, "system");
      }
    }
  }

  // =========================================================================
  // F5.2 RESEARCH & KNOWLEDGE ENGINE EXTENSIONS
  // =========================================================================

  /**
   * Save a ResearchRecord atomically with Noise Policy, Secret Scrubbing, and Session Authorization (F5.2 & F12.6)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public saveResearch(
    record: ResearchRecord,
    agentId: string,
    sessionId: string
  ): ResearchRecord {
    return this.knowledgeTMSSubsystem.saveResearch(record, agentId, sessionId);
  }

  public async saveResearchAsync(
    record: ResearchRecord,
    agentId: string,
    sessionId: string
  ): Promise<ResearchRecord> {
    return this.knowledgeTMSSubsystem.saveResearchAsync(record, agentId, sessionId);
  }

  /**
   * Get single ResearchRecord by ID (F5.2)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public getResearch(id: string): ResearchRecord | null {
    return this.knowledgeTMSSubsystem.getResearch(id);
  }

  public async getResearchAsync(id: string): Promise<ResearchRecord | null> {
    return this.knowledgeTMSSubsystem.getResearchAsync(id);
  }

  /**
   * List all stored research records (F5.2)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public listResearches(filter?: ResearchFilter): ResearchRecord[] {
    return this.knowledgeTMSSubsystem.listResearches(filter);
  }

  public async listResearchesAsync(filter?: ResearchFilter): Promise<ResearchRecord[]> {
    return this.knowledgeTMSSubsystem.listResearchesAsync(filter);
  }

  /**
   * Tokenize text for BM25 ranking (delegates to BM25Engine)
   */
  public tokenizeText(text: string): string[] {
    return this.bm25Engine.tokenizeText(text);
  }

  /**
   * Deterministic BM25 Relevance Scorer for KnowledgeItems (delegates to BM25Engine)
   */
  public scoreKnowledgeItemBM25(
    queryTerms: string[],
    item: KnowledgeItem,
    topic?: string,
    category?: string,
    avgDocLen?: number,
    idfMap?: Map<string, number>,
    rawQuery?: string
  ): number {
    return this.bm25Engine.scoreKnowledgeItem(
      queryTerms,
      item,
      topic,
      category,
      avgDocLen,
      idfMap,
      rawQuery
    );
  }

  /**
   * Query KnowledgeItems across research records matching criteria with MiniSearch retrieval (GAP-RET-01 / GAP-ISO-01)
   */
  public queryKnowledgeItems(filter?: ResearchFilter): {
    item: KnowledgeItem;
    researchId: string;
    topic: string;
    score?: number;
  }[] {
    const currentProject = this.deriveProjectName();

    // 1. Strict Project Isolation (GAP-ISO-01 fail-closed)
    if (filter?.projectId !== undefined) {
      validateDomainId(filter.projectId, "project");
      if (filter.projectId.trim().toLowerCase() !== currentProject.trim().toLowerCase()) {
        throw new Error(
          `[Evocara Security] Project isolation violation: requested projectId '${filter.projectId}' does not match active project '${currentProject}'. Cross-project access is denied fail-closed.`
        );
      }
    }

    if (filter?.scope !== undefined) {
      validateDomainId(filter.scope, "project");
      if (filter.scope.trim().toLowerCase() !== currentProject.trim().toLowerCase()) {
        throw new Error(
          `[Evocara Security] Project isolation violation: requested scope '${filter.scope}' does not match active project '${currentProject}'. Cross-project access is denied fail-closed.`
        );
      }
    }

    const effectiveScope = (filter?.scope || filter?.projectId || currentProject || "").toLowerCase();

    // 2. Lexical Search using MiniSearch when query is provided (GAP-RET-01)
    if (filter?.query && filter.query.trim().length > 0) {
      if (this.miniSearchAdapter.documentCount === 0) {
        this.hydrateMiniSearchIndex();
      }

      const effectiveMinScore = filter.minScore !== undefined ? filter.minScore : 0.20;

      const searchOptions: MiniSearchRetrievalOptions = {
        minScore: effectiveMinScore,
        category: filter.category,
        includeObsolete: filter.includeObsolete,
        limit: filter.limit,
      };

      const miniSearchResults = this.miniSearchAdapter.search(filter.query, searchOptions);

      let researchFilterMap: Map<string, ResearchRecord> | undefined;
      if (filter.researchId || filter.topic || filter.category || filter.status || filter.agentId || filter.sessionId) {
        const matchingResearches = this.listResearches({
          researchId: filter.researchId,
          topic: filter.topic,
          category: filter.category,
          status: filter.status,
          agentId: filter.agentId,
          sessionId: filter.sessionId,
        });
        researchFilterMap = new Map(matchingResearches.map((r) => [r.id, r]));
      }

      let matches: { item: KnowledgeItem; researchId: string; topic: string; score?: number }[] = [];

      for (const res of miniSearchResults) {
        if (researchFilterMap && (!res.researchId || !researchFilterMap.has(res.researchId))) {
          continue;
        }

        const item = res.item;

        if (filter.itemType && item.type !== filter.itemType) {
          continue;
        }
        if (filter.classification && item.classification !== filter.classification) {
          continue;
        }

        // Project boundary check on item provenance
        if (effectiveScope && item.provenance?.repository) {
          const repoNorm = item.provenance.repository.toLowerCase();
          if (repoNorm !== effectiveScope && !repoNorm.includes(effectiveScope) && !effectiveScope.includes(repoNorm)) {
            continue;
          }
        }

        // G30 Bi-Temporal Point-In-Time Evaluation
        const isTemporalQuery = Boolean(filter.asOfValidTime || filter.asOfSystemTime);
        let biTemporalEval: {
          knownAtSystemTime: boolean;
          supersededAtSystemTime: boolean;
          validAtDomainTime: boolean;
          effectiveLifecycleState: KnowledgeLifecycleState;
          effectiveEpistemicStatus: any;
        } | undefined;

        if (isTemporalQuery) {
          biTemporalEval = this.knowledgeTMS.evaluateBiTemporalItem(
            item,
            filter.asOfValidTime,
            filter.asOfSystemTime,
            { strict: filter.strictTemporal }
          );
          if (!biTemporalEval.knownAtSystemTime || !biTemporalEval.validAtDomainTime) {
            continue;
          }
        }

        const effectiveLifecycle = isTemporalQuery && biTemporalEval
          ? biTemporalEval.effectiveLifecycleState
          : (item.lifecycleState || "LEGACY_UNEVALUATED");

        if (filter.lifecycleState && effectiveLifecycle !== filter.lifecycleState) {
          continue;
        }

        const isObsoleteState = effectiveLifecycle === "SUPERSEDED" || effectiveLifecycle === "DEPRECATED";
        if (filter.includeObsolete === false && isObsoleteState) {
          continue;
        }

        const effectiveItem = isTemporalQuery && biTemporalEval
          ? { ...item, lifecycleState: effectiveLifecycle }
          : item;

        matches.push({
          item: effectiveItem,
          researchId: res.researchId || "",
          topic: res.topic || "",
          score: res.score,
        });
      }

      if (filter.limit && filter.limit > 0) {
        matches = matches.slice(0, filter.limit);
      }

      if (filter.explain) {
        (matches as any).explanation = this.explainQueryKnowledgeItems(filter);
      }

      return matches;
    }

    // 3. Fallback: Query without text query (pure metadata filtering)
    const researches = this.listResearches({
      researchId: filter?.researchId,
      topic: filter?.topic,
      category: filter?.category,
      status: filter?.status,
      agentId: filter?.agentId,
      sessionId: filter?.sessionId,
    });

    let rawMatches: { item: KnowledgeItem; researchId: string; topic: string; score?: number }[] = [];

    for (const res of researches) {
      for (const item of (res.items || [])) {
        if (filter?.itemType && item.type !== filter.itemType) {
          continue;
        }
        if (filter?.classification && item.classification !== filter.classification) {
          continue;
        }

        // Project boundary check on item provenance
        if (effectiveScope && item.provenance?.repository) {
          const repoNorm = item.provenance.repository.toLowerCase();
          if (repoNorm !== effectiveScope && !repoNorm.includes(effectiveScope) && !effectiveScope.includes(repoNorm)) {
            continue;
          }
        }

        // G30 Bi-Temporal Point-In-Time Evaluation
        const isTemporalQuery = Boolean(filter?.asOfValidTime || filter?.asOfSystemTime);
        let biTemporalEval: {
          knownAtSystemTime: boolean;
          supersededAtSystemTime: boolean;
          validAtDomainTime: boolean;
          effectiveLifecycleState: KnowledgeLifecycleState;
          effectiveEpistemicStatus: any;
        } | undefined;

        if (isTemporalQuery) {
          biTemporalEval = this.knowledgeTMS.evaluateBiTemporalItem(
            item,
            filter?.asOfValidTime,
            filter?.asOfSystemTime,
            { strict: filter?.strictTemporal }
          );
          if (!biTemporalEval.knownAtSystemTime || !biTemporalEval.validAtDomainTime) {
            continue;
          }
        }

        const effectiveLifecycle = isTemporalQuery && biTemporalEval
          ? biTemporalEval.effectiveLifecycleState
          : (item.lifecycleState || "LEGACY_UNEVALUATED");

        if (filter?.lifecycleState && effectiveLifecycle !== filter.lifecycleState) {
          continue;
        }

        const isObsoleteState = effectiveLifecycle === "SUPERSEDED" || effectiveLifecycle === "DEPRECATED";
        if (filter?.includeObsolete === false && isObsoleteState) {
          continue;
        }
        if (filter?.includeObsolete !== true && isObsoleteState && !filter?.lifecycleState && !isTemporalQuery) {
          continue;
        }

        const effectiveItem = isTemporalQuery && biTemporalEval
          ? { ...item, lifecycleState: effectiveLifecycle }
          : item;

        rawMatches.push({
          item: effectiveItem,
          researchId: res.id,
          topic: res.topic,
          score: undefined,
        });
      }
    }

    if (filter?.limit && filter.limit > 0) {
      rawMatches = rawMatches.slice(0, filter.limit);
    }

    if (filter?.explain) {
      (rawMatches as any).explanation = this.explainQueryKnowledgeItems(filter);
    }

    return rawMatches;
  }

  /**
   * Explain Knowledge Query (Hito G37 / WO-EVO-22):
   * Provides full observability into retrieval scoring, candidate term matching,
   * coordination factors, multipliers, and candidate suppression reasons (e.g. relevance floor, scope mismatch).
   */
  public explainQueryKnowledgeItems(filter?: ResearchFilter): QueryExplainReport {
    const currentProject = this.deriveProjectName();

    // 1. Strict Project Isolation (GAP-ISO-01 fail-closed)
    if (filter?.projectId !== undefined) {
      validateDomainId(filter.projectId, "project");
      if (filter.projectId.trim().toLowerCase() !== currentProject.trim().toLowerCase()) {
        throw new Error(
          `[Evocara Security] Project isolation violation: requested projectId '${filter.projectId}' does not match active project '${currentProject}'. Cross-project access is denied fail-closed.`
        );
      }
    }

    if (filter?.scope !== undefined) {
      validateDomainId(filter.scope, "project");
      if (filter.scope.trim().toLowerCase() !== currentProject.trim().toLowerCase()) {
        throw new Error(
          `[Evocara Security] Project isolation violation: requested scope '${filter.scope}' does not match active project '${currentProject}'. Cross-project access is denied fail-closed.`
        );
      }
    }

    const researches = this.listResearches({
      researchId: filter?.researchId,
      topic: filter?.topic,
      category: filter?.category,
      status: filter?.status,
      agentId: filter?.agentId,
      sessionId: filter?.sessionId,
    });

    const rawQuery = filter?.query || "";
    const queryTerms = rawQuery ? this.tokenizeText(rawQuery) : [];
    const effectiveScope = (filter?.scope || filter?.projectId || currentProject || "").toLowerCase();
    const effectiveMinScore = filter?.minScore !== undefined ? filter.minScore : (queryTerms.length > 0 ? 0.20 : 0);

    let totalLen = 0;
    let totalItemsScanned = 0;
    for (const res of researches) {
      for (const item of (res.items || [])) {
        totalLen += (item.title ? item.title.length : 0) + (item.content ? item.content.length : 0);
        totalItemsScanned++;
      }
    }
    const avgDocLen = totalItemsScanned > 0 ? Math.max(15, totalLen / totalItemsScanned / 6) : 30;

    const allCorpusResearches = filter?.researchId ? this.listResearches() : researches;
    const idfMap = this.bm25Engine.computeCorpusIDF(queryTerms, allCorpusResearches);

    const matches: QueryExplainReport["matches"] = [];
    const suppressed: QuerySuppressedItem[] = [];

    for (const res of researches) {
      for (const item of (res.items || [])) {
        // Dynamic project isolation check on item provenance
        if (effectiveScope && item.provenance?.repository) {
          const repoNorm = item.provenance.repository.toLowerCase();
          if (repoNorm !== effectiveScope && !repoNorm.includes(effectiveScope) && !effectiveScope.includes(repoNorm)) {
            suppressed.push({
              itemId: item.id,
              title: item.title,
              researchId: res.id,
              reason: "PROJECT_BOUNDARY_MISMATCH",
              details: `Item provenance repository '${item.provenance.repository}' does not match authorized project scope '${effectiveScope}'.`,
            });
            continue;
          }
        }

        if (filter?.itemType && item.type !== filter.itemType) {
          suppressed.push({
            itemId: item.id,
            title: item.title,
            researchId: res.id,
            reason: "ITEM_TYPE_MISMATCH",
            details: `Item type '${item.type}' does not match requested type '${filter.itemType}'.`,
          });
          continue;
        }

        if (filter?.classification && item.classification !== filter.classification) {
          suppressed.push({
            itemId: item.id,
            title: item.title,
            researchId: res.id,
            reason: "CLASSIFICATION_MISMATCH",
            details: `Item classification '${item.classification}' does not match requested classification '${filter.classification}'.`,
          });
          continue;
        }

        const isTemporalQuery = Boolean(filter?.asOfValidTime || filter?.asOfSystemTime);
        let biTemporalEval: any;
        if (isTemporalQuery) {
          biTemporalEval = this.knowledgeTMS.evaluateBiTemporalItem(
            item,
            filter?.asOfValidTime,
            filter?.asOfSystemTime,
            { strict: filter?.strictTemporal }
          );
          if (!biTemporalEval.knownAtSystemTime || !biTemporalEval.validAtDomainTime) {
            suppressed.push({
              itemId: item.id,
              title: item.title,
              researchId: res.id,
              reason: "TEMPORAL_OUT_OF_BOUNDS",
              details: `Item is not valid at requested point-in-time (knownAtSystemTime: ${biTemporalEval.knownAtSystemTime}, validAtDomainTime: ${biTemporalEval.validAtDomainTime}).`,
            });
            continue;
          }
        }

        const effectiveLifecycle = isTemporalQuery && biTemporalEval
          ? biTemporalEval.effectiveLifecycleState
          : (item.lifecycleState || "LEGACY_UNEVALUATED");

        if (filter?.lifecycleState && effectiveLifecycle !== filter.lifecycleState) {
          suppressed.push({
            itemId: item.id,
            title: item.title,
            researchId: res.id,
            reason: "OBSOLETE_LIFECYCLE",
            lifecycleState: effectiveLifecycle,
            details: `Item lifecycle state '${effectiveLifecycle}' does not match requested state '${filter.lifecycleState}'.`,
          });
          continue;
        }

        const isObsoleteState = effectiveLifecycle === "SUPERSEDED" || effectiveLifecycle === "DEPRECATED";
        if (filter?.includeObsolete === false && isObsoleteState) {
          suppressed.push({
            itemId: item.id,
            title: item.title,
            researchId: res.id,
            reason: "OBSOLETE_LIFECYCLE",
            lifecycleState: effectiveLifecycle,
            details: `Item in terminal state '${effectiveLifecycle}' suppressed because includeObsolete is false.`,
          });
          continue;
        }

        const effectiveItem = isTemporalQuery && biTemporalEval
          ? { ...item, lifecycleState: effectiveLifecycle }
          : item;

        const topicContext = (res.topic || "") + " " + (res.summary || "");
        const explanation = this.bm25Engine.explainKnowledgeItemScore(
          queryTerms,
          effectiveItem,
          topicContext,
          res.category,
          avgDocLen,
          idfMap,
          rawQuery
        );

        if (queryTerms.length > 0) {
          if (explanation.rawScore <= 0 || explanation.matchedTerms.length === 0) {
            continue;
          }
          if (explanation.finalScore < effectiveMinScore) {
            suppressed.push({
              itemId: item.id,
              title: item.title,
              researchId: res.id,
              reason: "RELEVANCE_BELOW_MIN_SCORE",
              rawScore: explanation.rawScore,
              effectiveScore: explanation.finalScore,
              stateMultiplier: explanation.stateMultiplier,
              lifecycleState: explanation.lifecycleState,
              details: `Score (${explanation.finalScore}) is below calibrated threshold (${effectiveMinScore}). Lifecycle state '${explanation.lifecycleState}' applied multiplier ${explanation.stateMultiplier}.`,
            });
            continue;
          }
        }

        matches.push({
          itemId: item.id,
          title: item.title,
          researchId: res.id,
          score: explanation.finalScore,
          explanation,
        });
      }
    }

    matches.sort((a, b) => b.score - a.score);

    return {
      query: rawQuery,
      queryTerms,
      scope: effectiveScope,
      effectiveMinScore,
      totalResearchesScanned: researches.length,
      totalItemsScanned,
      matchesCount: matches.length,
      suppressedCount: suppressed.length,
      matches: filter?.limit ? matches.slice(0, filter.limit) : matches,
      suppressed,
    };
  }

  /**
   * Deep KnowledgeTMS Integrity Audit (Hito G37/G39)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public auditKnowledgeIntegrity(researches?: ResearchRecord[]): KnowledgeIntegrityAudit {
    return this.knowledgeTMSSubsystem.auditKnowledgeIntegrity(researches);
  }

  /**
   * System Doctor & Unified Health Verification (Hito G37)
   */
  public runDoctor(scanRoot?: string): DoctorReport {
    this.ensureStorageStructure();
    const effectiveRoot = scanRoot || path.resolve(this.openmemoryDir, "..");
    const manifest = this.getOrInitManifest();
    const boundProject = this.deriveProjectName();

    let manifestPassed = true;
    let manifestMsg = `openmemory.json valid (v${manifest.version})`;
    try {
      if (!manifest.projectName) throw new Error("Missing projectName");
    } catch (e) {
      manifestPassed = false;
      manifestMsg = (e as Error).message;
    }

    let statePassed = true;
    let stateMsg = "project-state.json valid";
    try {
      const state = this.getOrInitProjectState();
      stateMsg = `project-state.json valid (goal: '${state.activeGoal || "none"}', tasks: ${state.activeTasks?.length || 0})`;
    } catch (e) {
      statePassed = false;
      stateMsg = (e as Error).message;
    }

    let handoffPassed = true;
    let handoffMsg = "handoff.md valid";
    try {
      const handoff = this.getOrInitHandoff();
      handoffMsg = `handoff.md valid (${handoff.split(/\s+/).length} words)`;
    } catch (e) {
      handoffPassed = false;
      handoffMsg = (e as Error).message;
    }

    let locksPassed = true;
    let activeLocks = 0;
    let staleLocks = 0;
    let locksMsg = "Advisory locks operational";
    try {
      const lockInfos = this.persistenceEngine.inspectLocks();
      activeLocks = lockInfos.filter((l: any) => l.isLocked).length;
      staleLocks = lockInfos.filter((l: any) => l.isStale).length;
      if (staleLocks > 0) {
        locksPassed = false;
        locksMsg = `${staleLocks} stale lock(s) detected (${activeLocks} active)`;
      } else {
        locksMsg = `${activeLocks} active lock(s), 0 stale`;
      }
    } catch (e) {
      locksPassed = false;
      locksMsg = (e as Error).message;
    }

    let sqlitePassed = true;
    let activeDatabases: string[] = [];
    let sqliteMsg = "SQLite managed databases quiescent";
    try {
      const audit = this.auditWorkspaceSQLite(effectiveRoot);
      sqlitePassed = audit.quiescent;
      activeDatabases = audit.activeDbs;
      sqliteMsg = audit.quiescent
        ? `Quiescent (0 active WAL transactions across ${audit.totalDbs} DBs)`
        : `Unconsolidated WAL in: ${audit.activeDbs.join(", ")}`;
    } catch (e) {
      sqlitePassed = false;
      sqliteMsg = (e as Error).message;
    }

    const knowledgeIntegrity = this.auditKnowledgeIntegrity();

    let logsPassed = true;
    let validLines = 0;
    let corruptLines = 0;
    let logsMsg = "events.jsonl valid";
    let audit: EventLogIntegrityAudit | undefined;
    try {
      audit = this.eventLogger.auditEventLogIntegrity();
      validLines = audit.validLines;
      corruptLines = audit.corruptLines;
      if (corruptLines > 0) {
        logsPassed = false;
        logsMsg = `${validLines} valid telemetry event(s), ${corruptLines} corrupt line(s) detected`;
      } else if (audit.exceedsRetentionSize || audit.exceedsRetentionEvents) {
        logsMsg = `${validLines} event(s) (${audit.sizeBytes} bytes) - exceeds retention limit (${audit.exceedsRetentionEvents ? "maxEvents" : "maxSizeBytes"})`;
      } else if (audit.staleTempFilesCount > 0) {
        logsMsg = `${validLines} event(s) - ${audit.staleTempFilesCount} stale temporary staging file(s) present`;
      } else {
        logsMsg = `${validLines} valid telemetry event(s) (${audit.sizeBytes} bytes)`;
      }
    } catch (e) {
      logsPassed = false;
      logsMsg = (e as Error).message;
    }

    const recommendations: string[] = [];
    if (!manifestPassed) recommendations.push("Run 'evocara init' to repair corrupted framework manifest.");
    if (staleLocks > 0) recommendations.push("Run 'evocara diagnostics --repair' to clean stale advisory locks.");
    if (!sqlitePassed) recommendations.push("Run 'evocara sqlite checkpoint' to consolidate WAL journals.");
    if (!knowledgeIntegrity.valid) {
      recommendations.push(`Fix ${knowledgeIntegrity.issues.filter((i: KnowledgeIntegrityIssue) => i.severity === 'ERROR').length} knowledge integrity error(s).`);
    }
    if (knowledgeIntegrity.unparseableFiles && knowledgeIntegrity.unparseableFiles.length > 0) {
      recommendations.push(`Run 'evocara migrate --research --quarantine-corrupt' to isolate ${knowledgeIntegrity.unparseableFiles.length} corrupted research file(s).`);
    }
    if (knowledgeIntegrity.schemaDriftCount && knowledgeIntegrity.schemaDriftCount > 0) {
      recommendations.push(`Run 'evocara migrate --research' to upgrade ${knowledgeIntegrity.schemaDriftCount} research record(s) to canonical v4 schema.`);
    }
    if (knowledgeIntegrity.danglingRelationsCount > 0) {
      recommendations.push(`Review ${knowledgeIntegrity.danglingRelationsCount} dangling relation(s) pointing to non-existent items.`);
    }
    if (knowledgeIntegrity.invertedTemporalIntervalsCount > 0) {
      recommendations.push(`Run 'evocara migrate --research --fix-inverted' to correct ${knowledgeIntegrity.invertedTemporalIntervalsCount} inverted temporal validity window(s).`);
    }
    if (corruptLines > 0) recommendations.push("Run 'evocara logs repair' or 'evocara diagnostics --repair' to quarantine torn telemetry lines.");
    if (audit?.exceedsRetentionSize || audit?.exceedsRetentionEvents) {
      recommendations.push("Run 'evocara logs compact' to reclaim telemetry storage within retention bounds.");
    }
    if (audit && audit.staleTempFilesCount > 0) {
      recommendations.push("Run 'evocara logs clean-temp' to remove orphaned staging files.");
    }

    let overallStatus: "HEALTHY" | "DEGRADED" | "CORRUPTED" = "HEALTHY";
    if (!manifestPassed || !statePassed || !knowledgeIntegrity.valid || corruptLines > 0 || (knowledgeIntegrity.corruptResearchesCount > 0) || (knowledgeIntegrity.unparseableFiles && knowledgeIntegrity.unparseableFiles.length > 0)) {
      overallStatus = "CORRUPTED";
    } else if (
      !locksPassed ||
      !sqlitePassed ||
      knowledgeIntegrity.issues.some((i: KnowledgeIntegrityIssue) => i.severity === "WARNING") ||
      (audit && (audit.exceedsRetentionSize || audit.exceedsRetentionEvents || audit.staleTempFilesCount > 0))
    ) {
      overallStatus = "DEGRADED";
    }

    return {
      overallStatus,
      timestamp: new Date().toISOString(),
      workspaceRoot: effectiveRoot,
      projectName: boundProject,
      subsystems: {
        manifest: { passed: manifestPassed, message: manifestMsg },
        projectState: { passed: statePassed, message: stateMsg },
        handoff: { passed: handoffPassed, message: handoffMsg },
        concurrencyLocks: { passed: locksPassed, message: locksMsg, activeLocks, staleLocks },
        sqliteLifecycle: { passed: sqlitePassed, message: sqliteMsg, activeDatabases },
        knowledgeIntegrity,
        telemetryLogs: {
          passed: logsPassed,
          message: logsMsg,
          validLines,
          corruptLines,
          sizeBytes: audit?.sizeBytes,
          essentialEventsCount: audit?.essentialEventsCount,
          transientEventsCount: audit?.transientEventsCount,
          metaEventsCount: audit?.metaEventsCount,
          exceedsRetentionSize: audit?.exceedsRetentionSize,
          exceedsRetentionEvents: audit?.exceedsRetentionEvents,
          staleTempFilesCount: audit?.staleTempFilesCount,
          quarantinedFilesCount: audit?.quarantinedFilesCount,
          archiveFilesCount: audit?.archiveFilesCount,
        },
      },
      recommendations,
    };
  }


  /**
   * System Doctor Fix & Automated Categorized Repair (Hito G50)
   */
  public runDoctorFix(options?: DoctorFixOptions): DoctorFixReport {
    this.ensureStorageStructure();
    const effectiveRoot = options?.scanRoot || path.resolve(this.openmemoryDir, "..");
    const dryRun = options?.dryRun ?? false;
    const confirm = options?.confirm ?? false;
    const timestamp = new Date().toISOString();

    const preReport = this.runDoctor(effectiveRoot);
    const planItems: DoctorFixPlanItem[] = [];

    // 1. Stale concurrency locks
    if (preReport.subsystems.concurrencyLocks.staleLocks > 0) {
      planItems.push({
        id: "fix-stale-locks",
        subsystem: "concurrencyLocks",
        category: "SAFE_AUTO_FIX",
        description: `Prune ${preReport.subsystems.concurrencyLocks.staleLocks} stale advisory lock(s)`,
        reason: "Stale locks block cooperative concurrency",
        canAutoFix: true,
      });
    }

    // 2. Stale temp staging files
    if (
      preReport.subsystems.telemetryLogs.staleTempFilesCount &&
      preReport.subsystems.telemetryLogs.staleTempFilesCount > 0
    ) {
      planItems.push({
        id: "fix-stale-temp-files",
        subsystem: "telemetryLogs",
        category: "SAFE_AUTO_FIX",
        description: `Clean ${preReport.subsystems.telemetryLogs.staleTempFilesCount} stale temp staging file(s)`,
        reason: "Dangling temporary files from interrupted writes",
        canAutoFix: true,
      });
    }

    // 3. Manifest missing fields / integrity
    if (!preReport.subsystems.manifest.passed) {
      planItems.push({
        id: "fix-manifest",
        subsystem: "manifest",
        category: "SAFE_AUTO_FIX",
        description: "Re-initialize / repair manifest with valid defaults",
        reason: preReport.subsystems.manifest.message,
        canAutoFix: true,
      });
    }

    // 4. Corrupt / torn telemetry lines
    if (preReport.subsystems.telemetryLogs.corruptLines > 0) {
      planItems.push({
        id: "fix-torn-telemetry-lines",
        subsystem: "telemetryLogs",
        category: "REQUIRES_CONFIRMATION",
        description: `Quarantine ${preReport.subsystems.telemetryLogs.corruptLines} torn/corrupted log line(s)`,
        reason: "Torn lines caused by power loss or unclean shutdown",
        canAutoFix: true,
      });
    }

    // 5. Exceeded telemetry retention
    if (
      preReport.subsystems.telemetryLogs.exceedsRetentionSize ||
      preReport.subsystems.telemetryLogs.exceedsRetentionEvents
    ) {
      planItems.push({
        id: "fix-telemetry-retention",
        subsystem: "telemetryLogs",
        category: "REQUIRES_CONFIRMATION",
        description: "Compact telemetry log to restore retention bounds",
        reason: "Log exceeds configured size or event count bounds",
        canAutoFix: true,
      });
    }

    // 6. Knowledge integrity issues
    if (!preReport.subsystems.knowledgeIntegrity.valid) {
      const errorCount = preReport.subsystems.knowledgeIntegrity.issues.filter(
        (i) => i.severity === "ERROR"
      ).length;
      planItems.push({
        id: "fix-knowledge-integrity",
        subsystem: "knowledgeIntegrity",
        category: "MANUAL_ACTION",
        description: `Resolve ${errorCount} knowledge integrity error(s)`,
        reason: "Knowledge integrity issues require domain migration or manual triage",
        canAutoFix: false,
      });
    }

    let backupCreated: string | undefined;
    const details: DoctorFixDetail[] = [];
    let actionsExecuted = 0;
    let actionsSkipped = 0;
    let actionsBlocked = 0;

    if (dryRun) {
      for (const item of planItems) {
        if (!item.canAutoFix) {
          details.push({
            id: item.id,
            subsystem: item.subsystem,
            category: item.category,
            description: item.description,
            status: item.category === "BLOCKED" ? "BLOCKED" : "SKIPPED",
            message: `[DRY-RUN] ${item.category}: would not auto-fix.`,
          });
          if (item.category === "BLOCKED") actionsBlocked++;
          else actionsSkipped++;
        } else {
          details.push({
            id: item.id,
            subsystem: item.subsystem,
            category: item.category,
            description: item.description,
            status: "WOULD_FIX",
            message: `[DRY-RUN] Would execute repair: ${item.description}`,
          });
          actionsExecuted++;
        }
      }

      return {
        timestamp,
        dryRun: true,
        actionsPlanned: planItems.length,
        actionsExecuted: 0,
        actionsSkipped,
        actionsBlocked,
        details,
        postFixDoctorReport: preReport,
      };
    }

    // Live Execution: create pre-fix backup first if there are any fixable actions
    const hasFixableActions = planItems.some(
      (p) =>
        p.canAutoFix &&
        (p.category === "SAFE_AUTO_FIX" || (p.category === "REQUIRES_CONFIRMATION" && confirm))
    );

    if (hasFixableActions) {
      try {
        const backupResult = this.createBackup(`doctor-pre-fix-${Date.now()}`);
        backupCreated = backupResult.backupPath;
      } catch (e) {
        // Fallback: simple copy if full backupManager fails
        const fallbackBackup = path.join(this.backupsDir, `doctor-pre-fix-${Date.now()}`);
        try {
          fs.mkdirSync(fallbackBackup, { recursive: true });
          if (fs.existsSync(this.manifestPath)) {
            fs.copyFileSync(this.manifestPath, path.join(fallbackBackup, "openmemory.json"));
          }
          backupCreated = fallbackBackup;
        } catch (_) {}
      }
    }

    for (const item of planItems) {
      if (item.category === "SAFE_AUTO_FIX") {
        try {
          if (item.id === "fix-stale-locks") {
            const cleaned = this.persistenceEngine.cleanupStaleLocks(0);
            details.push({
              id: item.id,
              subsystem: item.subsystem,
              category: item.category,
              description: item.description,
              status: "FIXED",
              message: `Cleaned ${cleaned} stale lock(s).`,
            });
            actionsExecuted++;
          } else if (item.id === "fix-stale-temp-files") {
            const cleaned = this.eventLogger.cleanStaleTempFiles(0);
            details.push({
              id: item.id,
              subsystem: item.subsystem,
              category: item.category,
              description: item.description,
              status: "FIXED",
              message: `Removed ${cleaned} temporary staging file(s).`,
            });
            actionsExecuted++;
          } else if (item.id === "fix-manifest") {
            this.getOrInitManifest();
            details.push({
              id: item.id,
              subsystem: item.subsystem,
              category: item.category,
              description: item.description,
              status: "FIXED",
              message: "Manifest verified and restored with valid defaults.",
            });
            actionsExecuted++;
          }
        } catch (err: any) {
          details.push({
            id: item.id,
            subsystem: item.subsystem,
            category: item.category,
            description: item.description,
            status: "BLOCKED",
            message: `Repair failed: ${err.message}`,
          });
          actionsBlocked++;
        }
      } else if (item.category === "REQUIRES_CONFIRMATION") {
        if (confirm) {
          try {
            if (item.id === "fix-torn-telemetry-lines") {
              const res = this.eventLogger.repairEventLog();
              details.push({
                id: item.id,
                subsystem: item.subsystem,
                category: item.category,
                description: item.description,
                status: "FIXED",
                message: `Quarantined ${res.quarantinedLinesCount} torn line(s) to ${
                  res.quarantineFile || "quarantine"
                }.`,
              });
              actionsExecuted++;
            } else if (item.id === "fix-telemetry-retention") {
              const res = this.eventLogger.compactEventLogs();
              details.push({
                id: item.id,
                subsystem: item.subsystem,
                category: item.category,
                description: item.description,
                status: "FIXED",
                message: `Compacted events log (retained ${res.eventsAfter} events).`,
              });
              actionsExecuted++;
            }
          } catch (err: any) {
            details.push({
              id: item.id,
              subsystem: item.subsystem,
              category: item.category,
              description: item.description,
              status: "BLOCKED",
              message: `Confirmation action failed: ${err.message}`,
            });
            actionsBlocked++;
          }
        } else {
          details.push({
            id: item.id,
            subsystem: item.subsystem,
            category: item.category,
            description: item.description,
            status: "SKIPPED",
            message: "Action requires confirmation. Use --confirm or --yes to execute.",
          });
          actionsSkipped++;
        }
      } else if (item.category === "MANUAL_ACTION") {
        details.push({
          id: item.id,
          subsystem: item.subsystem,
          category: item.category,
          description: item.description,
          status: "SKIPPED",
          message: "Requires manual action or schema migration.",
        });
        actionsSkipped++;
      } else {
        details.push({
          id: item.id,
          subsystem: item.subsystem,
          category: item.category,
          description: item.description,
          status: "BLOCKED",
          message: "Blocked by invariant violation.",
        });
        actionsBlocked++;
      }
    }

    const postFixReport = this.runDoctor(effectiveRoot);

    return {
      timestamp,
      dryRun: false,
      backupCreated,
      actionsPlanned: planItems.length,
      actionsExecuted,
      actionsSkipped,
      actionsBlocked,
      details,
      postFixDoctorReport: postFixReport,
    };
  }

  /**
   * Safe and Idempotent Project Onboarding (Hito G50)
   */
  public onboardProject(options?: {
    projectName?: string;
    adapter?: "opencode" | "claude" | "cline" | "antigravity" | "generic";
    tuningMode?: TuningMode;
    allowTelemetry?: boolean;
    nonInteractive?: boolean;
  }): {
    success: boolean;
    projectName: string;
    initializedPaths: string[];
    selectedAdapter: string;
    effectivePolicy: EffectivePolicy;
    message: string;
  } {
    this.ensureStorageStructure();
    const resolvedProjectName =
      options?.projectName && options.projectName.trim().length > 0
        ? options.projectName.trim()
        : this.deriveProjectName();

    const initializedPaths: string[] = [this.openmemoryDir];

    // 1. Ensure manifest
    let manifest = this.getOrInitManifest();
    manifest.projectName = resolvedProjectName;
    fs.writeFileSync(this.manifestPath, JSON.stringify(manifest, null, 2), "utf8");
    initializedPaths.push(this.manifestPath);

    // 2. Ensure project state & handoff
    this.getOrInitProjectState();
    initializedPaths.push(this.projectStatePath);
    this.getOrInitHandoff();
    initializedPaths.push(this.handoffPath);

    // 3. Adapter Configuration Directory
    const adaptersDir = path.join(this.openmemoryDir, "adapters");
    if (!fs.existsSync(adaptersDir)) {
      fs.mkdirSync(adaptersDir, { recursive: true });
    }
    initializedPaths.push(adaptersDir);

    const adapterType = options?.adapter || "opencode";
    const adapterConfigFile = path.join(adaptersDir, `${adapterType}.json`);
    if (!fs.existsSync(adapterConfigFile)) {
      const adapterConfig = {
        adapter: adapterType,
        configuredAt: new Date().toISOString(),
        projectName: resolvedProjectName,
        endpoint: "mcp-stdio",
        autoConnect: true,
        budgetTuningMode: options?.tuningMode || "BALANCED",
      };
      fs.writeFileSync(adapterConfigFile, JSON.stringify(adapterConfig, null, 2), "utf8");
      initializedPaths.push(adapterConfigFile);
    }

    // 4. Local Policy Setup
    const defaultLocalPolicy: EvocaraPolicyDocument = {
      schemaVersion: "1.0.0",
      policyId: `local-${resolvedProjectName.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      scope: "LOCAL",
      name: `Local Policy for ${resolvedProjectName}`,
      description: "Default project-level governance policy initialized during onboarding.",
      issuer: {
        id: "local-runtime",
        name: "Evocara Local Onboarder",
        publicKeyPem: "",
      },
      issuedAt: new Date().toISOString(),
      rules: {
        defaultTuningMode: options?.tuningMode || "BALANCED",
        allowTelemetry: options?.allowTelemetry !== false,
        autoTuneAllowed: true,
        allowUnsanitizedPacks: false,
        strictProjectIsolation: true,
      },
    };

    const policiesDir = path.join(this.openmemoryDir, "policies");
    if (!fs.existsSync(policiesDir)) {
      try { fs.mkdirSync(policiesDir, { recursive: true }); } catch (_) {}
    }
    const localPolicyPath = path.join(
      policiesDir,
      `${defaultLocalPolicy.policyId}.json`
    );
    if (!fs.existsSync(localPolicyPath)) {
      fs.writeFileSync(localPolicyPath, JSON.stringify(defaultLocalPolicy, null, 2), "utf8");
      initializedPaths.push(localPolicyPath);
    }

    const effectivePolicy: EffectivePolicy = {
      activePolicies: [
        {
          policyId: defaultLocalPolicy.policyId,
          scope: defaultLocalPolicy.scope,
          name: defaultLocalPolicy.name,
          issuerId: defaultLocalPolicy.issuer.id,
        },
      ],
      rules: defaultLocalPolicy.rules as Required<EvocaraPolicyRules>,
      precedenceSummary: ["Local project policy initialized as active baseline."],
      resolvedAt: new Date().toISOString(),
    };

    return {
      success: true,
      projectName: resolvedProjectName,
      initializedPaths,
      selectedAdapter: adapterType,
      effectivePolicy,
      message: `Project '${resolvedProjectName}' successfully onboarded with adapter '${adapterType}' and tuning mode '${options?.tuningMode || "BALANCED"}'.`,
    };
  }

  /**
   * Delete ResearchRecord by ID (F5.2)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public deleteResearch(id: string): boolean {
    const existing = this.getResearch(id);
    if (existing && existing.items && Array.isArray(existing.items)) {
      for (const it of existing.items) {
        this.miniSearchAdapter.removeItem(it.id);
      }
    }
    const success = this.knowledgeTMSSubsystem.deleteResearch(id);
    if (this.persistenceAdapter?.backendName === "sqlite") {
      try {
        const exportedBlob = this.miniSearchAdapter.exportIndexBlob();
        this.persistenceAdapter.setMetadata("minisearch:index_blob", exportedBlob);
      } catch (_) {}
    }
    return success;
  }

  public async deleteResearchAsync(id: string): Promise<boolean> {
    const existing = this.getResearch(id);
    if (existing && existing.items && Array.isArray(existing.items)) {
      for (const it of existing.items) {
        this.miniSearchAdapter.removeItem(it.id);
      }
    }
    const success = await this.knowledgeTMSSubsystem.deleteResearchAsync(id);
    if (this.persistenceAdapter?.backendName === "sqlite") {
      try {
        const exportedBlob = this.miniSearchAdapter.exportIndexBlob();
        this.persistenceAdapter.setMetadata("minisearch:index_blob", exportedBlob);
      } catch (_) {}
    }
    return success;
  }

  /**
   * High-Signal Knowledge Index Summary for Passive Session Injection (F5.5)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public formatKnowledgeIndexSummary(maxRecords: number = 10): string {
    return this.knowledgeTMSSubsystem.formatKnowledgeIndexSummary(maxRecords);
  }

  /**
   * Saves an OSS evaluation record atomically
   */
  public saveOSSEvaluation(evalRecord: Partial<OSSEvaluationRecord> & { capabilityName: string }): OSSEvaluationRecord {
    this.ensureStorageStructure();
    const existing = this.listOSSEvaluations();
    const now = new Date().toISOString();
    const rawId = evalRecord.id || `OSS-${String(existing.length + 1).padStart(3, "0")}`;
    const id = validateDomainId(rawId, "ossEval");

    const record: OSSEvaluationRecord = {
      id,
      capabilityName: evalRecord.capabilityName,
      phaseId: evalRecord.phaseId,
      decision: evalRecord.decision || "BUILD_CUSTOM",
      investigatedAlternatives: evalRecord.investigatedAlternatives || [],
      customBuildJustification: evalRecord.customBuildJustification,
      approvedByHuman: evalRecord.approvedByHuman ?? false,
      createdAt: evalRecord.createdAt || now,
      updatedAt: now,
      sessionId: evalRecord.sessionId,
      relatedAdrId: evalRecord.relatedAdrId,
    };

    const targetPath = assertSecureFileName(this.ossEvaluationsDir, `${id}.json`);
    this.atomicWriteFileSync(targetPath, JSON.stringify(record, null, 2));
    return record;
  }

  public async saveOSSEvaluationAsync(evalRecord: Partial<OSSEvaluationRecord> & { capabilityName: string }): Promise<OSSEvaluationRecord> {
    this.ensureStorageStructure();
    return this.withStateLockAsync(async () => {
      return this.saveOSSEvaluation(evalRecord);
    }, "storage-save-oss-eval");
  }

  /**
   * Lists all OSS evaluation records
   */
  public listOSSEvaluations(): OSSEvaluationRecord[] {
    this.ensureStorageStructure();
    if (!fs.existsSync(this.ossEvaluationsDir)) return [];
    const files = fs.readdirSync(this.ossEvaluationsDir).filter(f => f.endsWith(".json"));
    const results: OSSEvaluationRecord[] = [];
    for (const f of files) {
      try {
        const raw = fs.readFileSync(path.join(this.ossEvaluationsDir, f), "utf-8");
        results.push(JSON.parse(raw));
      } catch (err) {
        // Skip invalid file
      }
    }
    return results.sort((a, b) => a.id.localeCompare(b.id));
  }

  /**
   * Retrieves an OSS evaluation record by ID
   */
  public getOSSEvaluation(id: string): OSSEvaluationRecord | null {
    this.ensureStorageStructure();
    const cleanId = validateDomainId(id, "ossEval");
    const targetPath = assertSecureFileName(this.ossEvaluationsDir, `${cleanId}.json`);
    if (fs.existsSync(targetPath)) {
      try {
        const raw = fs.readFileSync(targetPath, "utf-8");
        return JSON.parse(raw);
      } catch (err) {
        return null;
      }
    }
    return null;
  }

  // =========================================================================
  // F10 MULTI-AGENT ORCHESTRATION & CROSS-AGENT CONTEXT (v0.3)
  // =========================================================================

  /**
   * Safe Event Log Rotation Engine (F10 - Condition 4)
   * Rotates events.jsonl up to maxArchiveFiles without losing events.
   */
  public rotateEventLogs(
    maxSizeBytes: number = 1048576,
    maxArchiveFiles: number = 3
  ): { rotated: boolean; archivedFile?: string; reason?: string } {
    return this.withStateLock(() => {
      return this.eventLogger.rotateEventLogsInternal(maxSizeBytes, maxArchiveFiles);
    }, "system");
  }

  /**
   * Deterministic Event Log Compaction Engine (G19/G38 Operational Durability & Hardening)
   */
  public compactEventLogs(options?: EventCompactionOptions): EventCompactionResult {
    return this.withStateLock(() => {
      return this.eventLogger.compactEventLogs(options);
    }, "system");
  }

  public getEventRetentionPolicy(): EventRetentionPolicy & { isPersisted: boolean } {
    return this.eventLogger.getRetentionPolicy();
  }

  public setEventRetentionPolicy(policy: Partial<EventRetentionPolicy>): void {
    this.eventLogger.setRetentionPolicy(policy);
  }

  public resetEventRetentionPolicy(): void {
    this.eventLogger.resetRetentionPolicy();
  }

  public cleanStaleEventTempFiles(maxAgeMs?: number): number {
    return this.eventLogger.cleanStaleTempFiles(maxAgeMs);
  }

  public auditEventLogIntegrity(): EventLogIntegrityAudit {
    return this.eventLogger.auditEventLogIntegrity();
  }

  public repairEventLog(): EventLogRepairResult {
    return this.eventLogger.repairEventLog();
  }

  public readEvents(filter?: {
    eventType?: string;
    agentId?: string;
    sessionId?: string;
    sinceTimestamp?: string;
    limit?: number;
    includeArchives?: boolean;
  }): LogEventEntry[] {
    return this.eventLogger.readEvents(filter);
  }

  /**
   * Session Registry: Registers a new active or historical agent session (F10 & F12.2)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public registerSession(sessionData: Partial<SessionRecord> & { agentId: string }): SessionRecord {
    return this.sessionRegistrySubsystem.registerSession(sessionData);
  }

  public async registerSessionAsync(sessionData: Partial<SessionRecord> & { agentId: string }): Promise<SessionRecord> {
    return this.sessionRegistrySubsystem.registerSessionAsync(sessionData);
  }

  /**
   * Session Registry: Update existing session status/metadata (F10 & F12.2)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public updateSessionStatus(
    id: string,
    status: SessionStatus | "COMPACTED",
    metadata?: Record<string, unknown>
  ): SessionRecord | null {
    return this.sessionRegistrySubsystem.updateSessionStatus(id, status, metadata);
  }

  public async updateSessionStatusAsync(
    id: string,
    status: SessionStatus | "COMPACTED",
    metadata?: Record<string, unknown>
  ): Promise<SessionRecord | null> {
    return this.sessionRegistrySubsystem.updateSessionStatusAsync(id, status, metadata);
  }

  /**
   * Session Reconciliation: Explicitly identify and reconcile stale active sessions (F12.3-A)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public reconcileSessions(options: ReconcileOptions): ReconcileResult {
    return this.sessionRegistrySubsystem.reconcileSessions(options);
  }

  /**
   * Derived query: Find all tasks assigned to a specific session (F12.2)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public getTasksForSession(sessionId: string): AgentTask[] {
    return this.sessionRegistrySubsystem.getTasksForSession(sessionId);
  }

  /**
   * Derived query: Find all ADRs created during a specific session (F12.2)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public getADRsForSession(sessionId: string): ADRRecord[] {
    return this.sessionRegistrySubsystem.getADRsForSession(sessionId);
  }

  /**
   * Derived query: Find all research records created during a specific session (F12.2)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public getResearchesForSession(sessionId: string): ResearchRecord[] {
    return this.sessionRegistrySubsystem.getResearchesForSession(sessionId);
  }

  /**
   * Session Registry: List sessions with optional filters (F10 - Capability 1)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public listSessions(filters?: { agentId?: string; status?: string }): SessionRecord[] {
    return this.sessionRegistrySubsystem.listSessions(filters);
  }

  public async listSessionsAsync(filters?: { agentId?: string; status?: string }): Promise<SessionRecord[]> {
    return this.sessionRegistrySubsystem.listSessionsAsync(filters);
  }

  /**
   * Session Registry: Get session by ID (F10 - Capability 1)
   * Delegated to SessionRegistrySubsystem (WO-EVO-06-PREP)
   */
  public getSession(id: string): SessionRecord | null {
    return this.sessionRegistrySubsystem.getSession(id);
  }

  public async getSessionAsync(id: string): Promise<SessionRecord | null> {
    return this.sessionRegistrySubsystem.getSessionAsync(id);
  }

  /**
   * Cross-Agent Context Assembly Engine (F10 & F11.2)
   * Strictly read-only operation except for emitting context.assembled telemetry.
   * F11.2: Deterministic Context Relevance Scoring by queryTopic terms/tags without external dependencies.
   */
  public assembleCrossAgentContext(requestingAgentId: string, queryTopic?: string): CrossAgentContextSummary {
    const state = this.getOrInitProjectState();
    const sessions = state.sessions || [];
    const activeSessions = sessions.filter(s => s.status === "ACTIVE");

    let adrs = this.listADRs();
    let researches = this.listResearches();

    // F11.2 Relevance Scoring Algorithm (Zero Dependencies)
    if (queryTopic && queryTopic.trim().length > 0) {
      const stopwords = new Set(["the", "and", "for", "with", "that", "this", "from", "have", "into", "your", "from"]);
      const keywords = queryTopic
        .toLowerCase()
        .replace(/[^a-z0-9\s_-]/g, " ")
        .split(/\s+/)
        .filter(k => k.length >= 3 && !stopwords.has(k));

      if (keywords.length > 0) {
        // Score ADRs
        const scoredAdrs = adrs.map(adr => {
          let score = 0;
          const titleLower = adr.title.toLowerCase();
          const contextLower = adr.context.toLowerCase();
          const decisionLower = adr.decision.toLowerCase();

          for (const kw of keywords) {
            if (titleLower.includes(kw)) score += 3;
            if (contextLower.includes(kw)) score += 1;
            if (decisionLower.includes(kw)) score += 1;
          }
          if (adr.status === "ACCEPTED") score += 2;
          return { adr, score };
        });
        scoredAdrs.sort((a, b) => b.score - a.score);
        adrs = scoredAdrs.map(sa => sa.adr);

        // Score Research Records
        const scoredResearches = researches.map(rec => {
          let score = 0;
          const topicLower = rec.topic ? rec.topic.toLowerCase() : "";
          const categoryLower = rec.category ? rec.category.toLowerCase() : "";
          const summaryLower = rec.summary ? String(rec.summary).toLowerCase() : "";

          for (const kw of keywords) {
            if (topicLower.includes(kw)) score += 3;
            if (categoryLower.includes(kw)) score += 2;
            if (summaryLower.includes(kw)) score += 1;

            for (const item of rec.items) {
              if (item.title.toLowerCase().includes(kw)) score += 2;
              if (item.content.toLowerCase().includes(kw)) score += 1;
              if (item.tags && item.tags.some(t => t.toLowerCase().includes(kw))) score += 2;
            }
          }
          return { rec, score };
        });
        scoredResearches.sort((a, b) => b.score - a.score);
        researches = scoredResearches.map(sr => sr.rec);
      }
    }

    let handoffNarrative = "";
    if (fs.existsSync(this.handoffPath)) {
      try {
        handoffNarrative = fs.readFileSync(this.handoffPath, "utf-8");
      } catch (_) { }
    }

    const timestamp = new Date().toISOString();
    const markdownLines: string[] = [
      `# Cross-Agent Context Summary`,
      `- **Requesting Agent:** ${requestingAgentId}`,
      `- **Timestamp:** ${timestamp}`,
      `- **Query Topic:** ${queryTopic ? `"${queryTopic}"` : "None (Default Recency)"}`,
      `- **Active Sessions:** ${activeSessions.length}`,
      `- **ADRs Count:** ${adrs.length}`,
      `- **Research Records Count:** ${researches.length}`,
      ``,
      `## Active Sessions`,
    ];

    if (activeSessions.length === 0) {
      markdownLines.push(`*No active sessions found.*`);
    } else {
      for (const s of activeSessions) {
        markdownLines.push(`- **Session ID:** \`${s.id}\` | **Agent:** \`${s.agentId}\` | Started: ${s.startedAt}`);
      }
    }

    markdownLines.push(``, `## Architectural Decision Records (ADRs)`);
    if (adrs.length === 0) {
      markdownLines.push(`*No ADRs recorded.*`);
    } else {
      for (const adr of adrs.slice(0, 10)) {
        markdownLines.push(`- **[${adr.id}] ${adr.title}** (${adr.status}) - Proposed by: ${adr.proposedByAgentId || "unknown"}`);
      }
    }

    markdownLines.push(``, `## Knowledge & Research Items`);
    if (researches.length === 0) {
      markdownLines.push(`*No research records found.*`);
    } else {
      const tmsAnalysis = this.analyzeKnowledgeTMS();
      for (const r of researches.slice(0, 10)) {
        const activeItems = (r.items || []).filter(item => {
          const tmsView = tmsAnalysis.items[item.id];
          const lifecycle = item.lifecycleState || "LEGACY_UNEVALUATED";
          const isSuperByAccepted = tmsView?.derivedLineageStatus === "SUPERSEDED_BY_ACCEPTED_SOURCE";
          if (lifecycle === "DEPRECATED" || lifecycle === "SUPERSEDED" || isSuperByAccepted) {
            return false;
          }
          return true;
        });

        if (activeItems.length > 0) {
          markdownLines.push(`- **[${r.id}] ${r.topic}** (${r.category}) - ${r.summary ? r.summary.substring(0, 80) : ""}...`);
          for (const item of activeItems) {
            const tmsView = tmsAnalysis.items[item.id];
            let itemLine = `  - [${item.id}] ${item.title}`;
            if (tmsView?.derivedConflictState === "CONFLICTED") {
              itemLine += ` [WARNING: CONFLICTED KNOWLEDGE - Contradiction Detected]`;
            } else if (tmsView?.derivedConflictState === "UNRESOLVED") {
              itemLine += ` [WARNING: UNRESOLVED KNOWLEDGE - Cycle Detected]`;
            }
            markdownLines.push(itemLine);
          }
        }
      }
    }

    markdownLines.push(``, `## Handoff Continuity Context`);
    if (handoffNarrative.trim().length > 0) {
      markdownLines.push(handoffNarrative.substring(0, 1500));
    } else {
      markdownLines.push(`*No handoff narrative available.*`);
    }

    const assembledContextMarkdown = markdownLines.join("\n");

    // Condition 2: Emits ONLY context.assembled event telemetry; modifies no files/state.
    this.logEvent(
      "context.assembled",
      {
        requestingAgentId,
        queryTopic: queryTopic || null,
        activeSessionsCount: activeSessions.length,
        adrsCount: adrs.length,
        researchesCount: researches.length,
      },
      requestingAgentId
    );

    return {
      timestamp,
      requestingAgentId,
      queryTopic: queryTopic || undefined,
      activeSessionsCount: activeSessions.length,
      sessions,
      researchesCount: researches.length,
      researches,
      adrsCount: adrs.length,
      adrs,
      handoffNarrative,
      assembledContextMarkdown,
    };
  }

  /**
   * Coordination Tasks: Create a new multi-agent task (F10 & F12.5)
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public createCoordinationTask(taskData: {
    title: string;
    description: string;
    createdAgentId: string;
    assignedAgentId?: string;
    dependsOn?: string[];
  }): AgentTask {
    return this.workstreamTaskSubsystem.createCoordinationTask(taskData);
  }

  public async createCoordinationTaskAsync(taskData: {
    title: string;
    description: string;
    createdAgentId: string;
    assignedAgentId?: string;
    dependsOn?: string[];
  }): Promise<AgentTask> {
    return this.workstreamTaskSubsystem.createCoordinationTaskAsync(taskData);
  }

  /**
   * Coordination Tasks: List tasks with filters (F10 - Capability 3)
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public listCoordinationTasks(filters?: {
    status?: string;
    assignedAgentId?: string;
    createdAgentId?: string;
  }): AgentTask[] {
    return this.workstreamTaskSubsystem.listCoordinationTasks(filters);
  }

  public async listCoordinationTasksAsync(filters?: {
    status?: string;
    assignedAgentId?: string;
    createdAgentId?: string;
  }): Promise<AgentTask[]> {
    return this.workstreamTaskSubsystem.listCoordinationTasksAsync(filters);
  }

  /**
   * Coordination Tasks: Claim a pending task atomically using advisory locks and session ownership authorization (F10, F12.4-A & F12.5)
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public claimCoordinationTask(
    taskId: string,
    agentId: string,
    sessionId: string
  ): { success: boolean; task?: AgentTask; reason?: string } {
    return this.workstreamTaskSubsystem.claimCoordinationTask(taskId, agentId, sessionId);
  }

  public async claimCoordinationTaskAsync(
    taskId: string,
    agentId: string,
    sessionId: string
  ): Promise<{ success: boolean; task?: AgentTask; reason?: string }> {
    return this.workstreamTaskSubsystem.claimCoordinationTaskAsync(taskId, agentId, sessionId);
  }

  /**
   * Coordination Tasks: Update coordination task status and result summary with mandatory ownership verification (F12.4-A)
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public updateCoordinationTaskStatus(
    taskId: string,
    status: "IN_PROGRESS" | "COMPLETED" | "FAILED" | "CANCELLED",
    agentId: string,
    sessionId: string,
    resultSummary?: string,
    evidenceReference?: string
  ): AgentTask {
    return this.workstreamTaskSubsystem.updateCoordinationTaskStatus(
      taskId,
      status,
      agentId,
      sessionId,
      resultSummary,
      evidenceReference
    );
  }

  public async updateCoordinationTaskStatusAsync(
    taskId: string,
    status: "IN_PROGRESS" | "COMPLETED" | "FAILED" | "CANCELLED",
    agentId: string,
    sessionId: string,
    resultSummary?: string,
    evidenceReference?: string
  ): Promise<AgentTask> {
    return this.workstreamTaskSubsystem.updateCoordinationTaskStatusAsync(
      taskId,
      status,
      agentId,
      sessionId,
      resultSummary,
      evidenceReference
    );
  }

  /**
   * Coordination Tasks: Delegate task across agents/sessions (G43).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public delegateCoordinationTask(
    params: DelegateCoordinationTaskParams
  ): DelegateCoordinationTaskResult {
    return this.workstreamTaskSubsystem.delegateCoordinationTask(params);
  }

  /**
   * Task Graph DAG: Synchronize task graph with WorkstreamState (G43).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public syncTaskGraphWithWorkstream(
    params?: TaskGraphSyncParams
  ): TaskGraphSyncResult {
    return this.workstreamTaskSubsystem.syncTaskGraphWithWorkstream(params);
  }

  /**
   * Task Graph DAG: Analyze active coordination tasks for cyclic dependencies.
   * Returns diagnostic status without mutating state on disk. (F13.1-A)
   */
  public setSemanticAdapter(adapter: SemanticRetrievalAdapter): void {
    this.semanticAdapter = adapter;
    this.hybridEngine.setSemanticAdapter(adapter);
  }

  public getSemanticAdapter(): SemanticRetrievalAdapter {
    return this.semanticAdapter;
  }

  public getHybridEngine(): HybridRetrievalEngine {
    return this.hybridEngine;
  }

  /**
   * Task Graph DAG: Analyze active coordination tasks for cyclic dependencies (F13.1-A).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public getTaskGraphStatus(): TaskCycleDiagnostic {
    return this.workstreamTaskSubsystem.getTaskGraphStatus();
  }

  /**
   * Coordination Tasks: Proactively recover stale advisory coordination locks (G44).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public recoverStaleCoordinationLocks(olderThanMs: number = 0): {
    recoveredCount: number;
    staleLocks: Array<{ file: string; pid?: number; owner?: string; reason: string }>;
  } {
    return this.workstreamTaskSubsystem.recoverStaleCoordinationLocks(olderThanMs);
  }

  /**
   * Task Graph DAG: Explicitly repair an invalid task graph by removing a dependency edge (F13.1-A).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public removeTaskDependency(
    taskId: string,
    dependencyTaskId: string,
    actorId: string,
    sessionId: string,
    repairRationale: string,
    actorRole?: "HUMAN_OPERATOR" | "LEAD_AGENT" | "WORKER_AGENT"
  ): { success: boolean; task?: AgentTask; reason?: string } {
    return this.workstreamTaskSubsystem.removeTaskDependency(
      taskId,
      dependencyTaskId,
      actorId,
      sessionId,
      repairRationale,
      actorRole
    );
  }

  /**
   * Task Graph DAG: Add a dependency edge to an existing coordination task (F13.1-A).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public addTaskDependency(
    taskId: string,
    dependencyTaskId: string,
    actorId: string,
    sessionId: string
  ): { success: boolean; task?: AgentTask; reason?: string } {
    return this.workstreamTaskSubsystem.addTaskDependency(
      taskId,
      dependencyTaskId,
      actorId,
      sessionId
    );
  }

  /**
   * Knowledge Lifecycle Governance: Update KnowledgeItem lifecycle state (F13.1-B)
   * Authority restricted to HUMAN_OPERATOR, LEAD_AGENT, WORKER_AGENT, or SYSTEM_AUDITOR depending on targetState.
   * Terminal states SUPERSEDED and DEPRECATED cannot be modified or resurrected.
   * Original item.provenance is immutable and preserved.
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public updateKnowledgeLifecycle(params: {
    researchId: string;
    itemId: string;
    targetState: KnowledgeLifecycleState;
    actorId: string;
    sessionId: string;
    actorRole?: ActorRole;
    evaluationRationale?: string;
    acceptanceBasis?: AcceptanceBasis;
    evidenceReference?: string;
  }): { success: boolean; item?: KnowledgeItem; reason?: string } {
    return this.knowledgeTMSSubsystem.updateKnowledgeLifecycle(params);
  }

  public async updateKnowledgeLifecycleAsync(params: {
    researchId: string;
    itemId: string;
    targetState: KnowledgeLifecycleState;
    actorId: string;
    sessionId: string;
    actorRole?: ActorRole;
    evaluationRationale?: string;
    acceptanceBasis?: AcceptanceBasis;
    evidenceReference?: string;
  }): Promise<{ success: boolean; item?: KnowledgeItem; reason?: string }> {
    return this.knowledgeTMSSubsystem.updateKnowledgeLifecycleAsync(params);
  }

  /**
   * Atomic Decision Supersession Engine (G29 Quality Governance & G30 Bi-Temporal Modeling)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public supersedeKnowledgeDecision(params: SupersedeKnowledgeParams): SupersedeKnowledgeResult {
    return this.knowledgeTMSSubsystem.supersedeKnowledgeDecision(params);
  }

  /**
   * Add Explicit Semantic Relation Between Knowledge Items (G30 Multi-Hop Graph)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public addKnowledgeRelation(params: {
    researchId: string;
    relationType: KnowledgeRelationType;
    sourceItemId: string;
    targetItemId: string;
    targetResearchRecordId?: string;
    agentId: string;
    sessionId: string;
    rationale?: string;
    validFrom?: string;
    validUntil?: string;
  }): { success: boolean; relation?: KnowledgeRelation; reason?: string; error?: string } {
    return this.knowledgeTMSSubsystem.addKnowledgeRelation(params);
  }

  /**
   * Query Semantic Knowledge Relations (G30 Multi-Hop Graph Traversal)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public getKnowledgeRelations(filter?: {
    researchId?: string;
    relationType?: KnowledgeRelationType;
    sourceItemId?: string;
    targetItemId?: string;
  }): KnowledgeRelation[] {
    return this.knowledgeTMSSubsystem.getKnowledgeRelations(filter);
  }

  /**
   * Delete Knowledge Relation (G30)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public deleteKnowledgeRelation(params: {
    researchId: string;
    relationId: string;
    agentId: string;
    sessionId: string;
  }): { success: boolean; error?: string } {
    return this.knowledgeTMSSubsystem.deleteKnowledgeRelation(params);
  }

  /**
   * Delete Knowledge Item and its associated semantic relations
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public deleteKnowledgeItem(params: {
    researchId: string;
    itemId: string;
    agentId: string;
    sessionId: string;
  }): { success: boolean; error?: string } {
    this.miniSearchAdapter.removeItem(params.itemId);
    const result = this.knowledgeTMSSubsystem.deleteKnowledgeItem(params);
    if (this.persistenceAdapter?.backendName === "sqlite") {
      try {
        const exportedBlob = this.miniSearchAdapter.exportIndexBlob();
        this.persistenceAdapter.setMetadata("minisearch:index_blob", exportedBlob);
      } catch (_) {}
    }
    return result;
  }

  /**
   * Comprehensive Truth Maintenance System Analysis (G31 Knowledge TMS)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public analyzeKnowledgeTMS(filter?: {
    researchId?: string;
    itemId?: string;
    topicPrefix?: string;
    category?: string;
    tag?: string;
  }): TMSAnalysisResult {
    return this.knowledgeTMSSubsystem.analyzeKnowledgeTMS(filter);
  }

  /**
   * Bi-Temporal Point-in-Time Query Engine (G30 Bi-Temporal Modeling)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public queryKnowledgePointInTime(params: PointInTimeQueryParams): PointInTimeQueryResult {
    return this.knowledgeTMSSubsystem.queryKnowledgePointInTime(params);
  }

  /**
   * Retroactive Knowledge Correction (G30 Bi-Temporal Modeling)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public correctKnowledgeRetroactive(params: RetroactiveCorrectionParams): RetroactiveCorrectionResult {
    return this.knowledgeTMSSubsystem.correctKnowledgeRetroactive(params);
  }

  /**
   * Decision Lineage Explanation Engine (G30 Lineage & Graph Traversal)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  public explainDecisionLineage(
    itemId: string,
    options?: {
      projectId?: string;
      scope?: string;
      maxDepth?: number;
      maxNodes?: number;
      asOfValidTime?: string;
      asOfSystemTime?: string;
      includeContradictions?: boolean;
    }
  ): DecisionLineageResult {
    return this.knowledgeTMSSubsystem.explainDecisionLineage(itemId, options);
  }

  // =========================================================================
  // HITO G40: WORKSTREAM STATE CONTRACT & INTER-SESSION CONTINUITY ENGINE
  // =========================================================================

  /**
   * Read-only helper for raw project-state.json (Never creates directories or files on disk)
   */
  private readRawProjectStateReadOnly(): any {
    if (!fs.existsSync(this.projectStatePath)) {
      return {};
    }
    try {
      const raw = fs.readFileSync(this.projectStatePath, "utf-8");
      return JSON.parse(raw);
    } catch (err) {
      return { __corruptJsonError: (err as Error).message };
    }
  }

  /**
   * Read-only helper for ResearchRecords (Never creates directories or files on disk)
   * Delegated to KnowledgeTMSSubsystem (WO-EVO-06-DECOMPOSITION)
   */
  private listResearchesReadOnly(): ResearchRecord[] {
    return this.knowledgeTMSSubsystem.listResearchesReadOnly();
  }

  /**
   * Read-only helper for ADRRecords (Never creates directories or files on disk)
   * Delegated to ADRGovernanceSubsystem (WO-EVO-02)
   */
  private listADRsReadOnly(): ADRRecord[] {
    return this.adrGovernanceSubsystem.listADRsReadOnly();
  }

  /**
   * Read-only helper for handoff.md (Never creates directories or files on disk)
   */
  private readRawHandoffReadOnly(): string | null {
    if (!fs.existsSync(this.handoffPath)) return null;
    try {
      return fs.readFileSync(this.handoffPath, "utf-8");
    } catch (_) {
      return null;
    }
  }

  /**
   * Retrieve and deterministically reconstruct the active WorkstreamState for this project (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public getWorkstreamState(options?: WorkstreamQueryOptions): WorkstreamState {
    return this.workstreamTaskSubsystem.getWorkstreamState(options);
  }

  /**
   * Synchronize derived .openmemory/handoff.md projection from canonical WorkstreamState
   * while preserving human-owned sections verbatim.
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  private syncHandoffFromWorkstream(
    ws: WorkstreamState,
    agentId?: string,
    sessionId?: string
  ): string {
    return this.workstreamTaskSubsystem.syncHandoffFromWorkstream(ws, agentId, sessionId);
  }

  /**
   * Initialize or re-initialize the canonical WorkstreamState contract (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public initWorkstreamState(
    params: WorkstreamInitParams,
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    return this.workstreamTaskSubsystem.initWorkstreamState(params, agentId, sessionId);
  }

  /**
   * Update the canonical WorkstreamState contract atomically and idempotently (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public updateWorkstreamState(
    updates: WorkstreamUpdateParams,
    agentId: string,
    sessionId?: string
  ): WorkstreamState {
    return this.workstreamTaskSubsystem.updateWorkstreamState(updates, agentId, sessionId);
  }

  public async updateWorkstreamStateAsync(
    updates: WorkstreamUpdateParams,
    agentId: string,
    sessionId?: string
  ): Promise<WorkstreamState> {
    return this.workstreamTaskSubsystem.updateWorkstreamStateAsync(updates, agentId, sessionId);
  }

  /**
   * Record verifiable completion evidence for a workstream task (G40 Invariant 3).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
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
    return this.workstreamTaskSubsystem.completeWorkstreamTask(params, agentId, sessionId);
  }

  /**
   * Mark a workstream task as SUPERSEDED by a replacement task (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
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
    return this.workstreamTaskSubsystem.supersedeWorkstreamTask(params, agentId, sessionId);
  }

  /**
   * Cancel a workstream task with an explicit justification (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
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
    return this.workstreamTaskSubsystem.cancelWorkstreamTask(params, agentId, sessionId);
  }

  /**
   * Generate a reproducible handoff projection from the canonical WorkstreamState (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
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
    return this.workstreamTaskSubsystem.generateWorkstreamHandoff(options);
  }

  /**
   * Validate the integrity of the WorkstreamState contract and detect broken references,
   * superseded decisions, missing completion evidence, or handoff drift (G40).
   * Pure read-only operation.
   */
  public buildScopedContextPack(params?: ScopedContextPackParams): ScopedContextPack {
    const canonicalProjectId = this.deriveProjectName();
    this.workstreamContract.validateProjectIsolation(canonicalProjectId, params?.projectId);

    const ws = this.getWorkstreamState({
      projectId: params?.projectId,
      asOfValidTime: params?.asOfValidTime,
      asOfSystemTime: params?.asOfSystemTime,
    });
    const researches = this.listResearchesReadOnly();

    return this.contextPackBuilder.buildScopedContextPack({
      canonicalProjectId,
      workstreamState: ws,
      researches,
      params,
    });
  }

  /**
   * Validate the integrity of the WorkstreamState contract and detect broken references,
   * superseded decisions, missing completion evidence, or handoff drift (G40).
   * Delegated to WorkstreamTaskSubsystem (WO-EVO-06-TASKS)
   */
  public auditWorkstreamState(options?: { projectId?: string }): WorkstreamIntegrityAudit {
    return this.workstreamTaskSubsystem.auditWorkstreamState(options);
  }

  // =========================================================================
  // G42: AUTOMATED SESSION CHECKPOINTS & PRE-COMPACTION CONTEXT PACK INJECTION
  // =========================================================================

  /**
   * Automated Session Compaction with Pre-Compaction Checkpoint & ScopedContextPack Injection (G42)
   * Guarantees atomic verification of context and persistence BEFORE any context reduction occurs.
   */
  public compactSession(params: CompactSessionParams): CompactSessionResult {
    if (!params || typeof params !== "object") {
      throw new Error("Missing required parameters object for compactSession.");
    }
    const sessionId = params.sessionId;
    const agentId = params.agentId;
    if (!sessionId || typeof sessionId !== "string" || sessionId.trim().length === 0) {
      throw new Error("compactSession requires a non-empty string 'sessionId'.");
    }
    if (!agentId || typeof agentId !== "string" || agentId.trim().length === 0) {
      throw new Error("compactSession requires a non-empty string 'agentId'.");
    }

    const expectedProject = this.deriveProjectName();
    if (params.projectId && params.projectId !== expectedProject) {
      throw new Error(
        `Project isolation violation: target projectId '${params.projectId}' does not match active project '${expectedProject}'.`
      );
    }

    return this.withStateLock(() => {
      const state = this.getOrInitProjectState();
      const sessions = state.sessions || [];
      const session = sessions.find((s) => s.id === sessionId);
      if (!session) {
        throw new Error(
          `Authorization failed for compactSession: session '${sessionId}' not found in session registry.`
        );
      }

      // Check ownership
      if (
        session.agentId !== agentId &&
        agentId !== "system" &&
        agentId !== "opencode" &&
        agentId !== "system-reconciler"
      ) {
        throw new Error(
          `Authorization failed for compactSession: caller agent '${agentId}' does not match session assigned agent '${session.agentId}'.`
        );
      }

      const TERMINAL_STATES = ["COMPLETED", "FAILED", "ABORTED"];
      if (TERMINAL_STATES.includes(session.status)) {
        throw new Error(
          `Cannot compact session '${sessionId}' because it is in terminal status '${session.status}'.`
        );
      }

      // 1. Retrieve canonical WorkstreamState (G40)
      const workstream = this.getWorkstreamState({ projectId: expectedProject });

      // 2. Audit canonical WorkstreamState (G40)
      const audit = this.auditWorkstreamState({ projectId: expectedProject });

      // 3. Assemble ScopedContextPack (G41) with explicit scope & budget
      const contextPack = this.buildScopedContextPack({
        projectId: expectedProject,
        targetTaskId: params.targetTaskId,
        activeGoal: params.activeGoal,
        maxWords: params.maxWords,
        maxTokens: params.maxTokens,
      });

      // 4. Determine sequence and checkpoint metadata
      const nextSequence = (session.lastCheckpointSequence || 0) + 1;
      const reason = params.reason || "PRE_COMPACTION";

      const checkpoint = SessionCheckpointManager.assembleCheckpoint({
        projectId: expectedProject,
        sessionId,
        agentId,
        sequence: nextSequence,
        reason,
        workstream,
        contextPack,
        targetTaskId: params.targetTaskId,
        activeGoal: params.activeGoal,
        warnings: audit.issues.map((i) => `[${i.severity}] ${i.code}: ${i.message}`),
        storageEngineVersion: "1.0.0",
      });

      // 5. Ensure checkpoints directory exists
      if (!fs.existsSync(this.checkpointsDir)) {
        fs.mkdirSync(this.checkpointsDir, { recursive: true });
      }

      // 6. Persist checkpoint atomically
      const checkpointFilename = SessionCheckpointManager.formatFilename(
        sessionId,
        nextSequence
      );
      const checkpointFilePath = path.join(this.checkpointsDir, checkpointFilename);
      const tmpFilePath = `${checkpointFilePath}.${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 6)}.tmp`;

      try {
        fs.writeFileSync(tmpFilePath, JSON.stringify(checkpoint, null, 2), "utf8");
        fs.renameSync(tmpFilePath, checkpointFilePath);
      } catch (err) {
        // If writing fails, clean up temp file and fail-closed: do not compact!
        try {
          if (fs.existsSync(tmpFilePath)) fs.unlinkSync(tmpFilePath);
        } catch (_) { }
        this.logEvent(
          "session.checkpoint_failed",
          {
            sessionId,
            sequence: nextSequence,
            error: (err as Error).message,
          },
          agentId,
          sessionId
        );
        throw new Error(
          `Pre-compaction checkpoint persistence failed for session '${sessionId}': ${(err as Error).message
          }. Compaction aborted to preserve context.`
        );
      }

      // 7. Verify checkpoint on disk (Invariants 3, 5, 10)
      let persistedRaw: string;
      try {
        persistedRaw = fs.readFileSync(checkpointFilePath, "utf8");
      } catch (readErr) {
        throw new Error(
          `Verification of persisted checkpoint failed for session '${sessionId}': ${(readErr as Error).message
          }. Compaction aborted.`
        );
      }

      let parsedPersisted: SessionCheckpoint;
      try {
        parsedPersisted = JSON.parse(persistedRaw);
      } catch (parseErr) {
        throw new Error(
          `Persisted checkpoint JSON is malformed for session '${sessionId}': ${(parseErr as Error).message
          }. Compaction aborted.`
        );
      }

      if (!SessionCheckpointManager.verifySignature(parsedPersisted)) {
        throw new Error(
          `Signature verification failed on freshly persisted checkpoint for session '${sessionId}'. Checkpoint may be corrupted. Compaction aborted.`
        );
      }

      // 8. Checkpoint verified! Now transition session to COMPACTED
      const now = new Date().toISOString();
      session.lastCompactedAt = now;
      session.compactionCount = (session.compactionCount || 0) + 1;
      session.lastActiveAt = now;
      session.lastCheckpointId = checkpoint.checkpointId;
      session.lastCheckpointSequence = checkpoint.sequence;
      session.lastCheckpointAt = checkpoint.createdAt;
      session.lastCheckpointStatus = checkpoint.status;

      state.lastCheckpointId = checkpoint.checkpointId;
      state.currentStatus = "COMPACTION_CHECKPOINT_SAVED";

      // 9. Save project state atomically
      this.saveProjectState(state);

      // 10. Update derived handoff projection if workstream initialized
      if (workstream.operationalStatus !== "UNINITIALIZED") {
        try {
          this.syncHandoffFromWorkstream(workstream, agentId, sessionId);
        } catch (_) { }
      }

      // 11. Log auditable events
      this.logEvent(
        "session.checkpoint_saved",
        {
          checkpointId: checkpoint.checkpointId,
          sequence: checkpoint.sequence,
          reason: checkpoint.reason,
          status: checkpoint.status,
          consumedWords: checkpoint.contextPack.consumedWords,
          deterministicSignature: checkpoint.deterministicSignature,
        },
        agentId,
        sessionId
      );

      this.logEvent(
        "session.compacted",
        {
          sessionId,
          compactionCount: session.compactionCount,
          checkpointId: checkpoint.checkpointId,
          handoffUpdated: true,
        },
        agentId,
        sessionId
      );

      return {
        success: true,
        compacted: true,
        sessionId,
        checkpoint,
        contextPack,
        status: checkpoint.status,
        warnings: checkpoint.warnings,
      };
    }, agentId);
  }

  /**
   * Resumes an agent session from its latest verified checkpoint and canonical WorkstreamState (G42).
   * Applies the authority policy: canonical WorkstreamState is authoritative over stale checkpoints.
   */
  public resumeSession(params: ResumeSessionParams): ResumeSessionResult {
    if (!params || typeof params !== "object") {
      throw new Error("Missing required parameters object for resumeSession.");
    }
    const sessionId = params.sessionId;
    if (!sessionId || typeof sessionId !== "string" || sessionId.trim().length === 0) {
      throw new Error("resumeSession requires a non-empty string 'sessionId'.");
    }

    const expectedProject = this.deriveProjectName();
    if (params.projectId && params.projectId !== expectedProject) {
      throw new Error(
        `Project isolation violation: target projectId '${params.projectId}' does not match active project '${expectedProject}'.`
      );
    }

    const agentId = params.agentId || "system";

    return this.withStateLock(() => {
      const state = this.getOrInitProjectState();
      const session = (state.sessions || []).find((s) => s.id === sessionId);
      if (!session) {
        throw new Error(
          `Cannot resume session '${sessionId}': session not found in session registry.`
        );
      }

      // 1. Get canonical WorkstreamState (G40)
      const canonicalWorkstream = this.getWorkstreamState({ projectId: expectedProject });

      // 2. Find latest valid checkpoint for session
      const checkpoint = this.getLatestSessionCheckpoint(sessionId);

      // 3. Resolve discrepancy & determine whether to reuse or rebuild ContextPack
      const resolution = SessionCheckpointManager.resolveResumption(
        canonicalWorkstream,
        checkpoint,
        params
      );

      let contextPack: ScopedContextPack | null = null;
      const warnings: string[] = [];

      if (checkpoint) {
        // Audit checkpoint integrity
        const chkAudit = SessionCheckpointManager.auditCheckpoint(
          checkpoint,
          canonicalWorkstream.metadata?.stateRevision || 0
        );
        if (!chkAudit.isValid) {
          warnings.push(...chkAudit.issues);
        }
      }

      if (resolution.shouldRebuildContextPack || !checkpoint) {
        // Rebuild fresh from canonical WorkstreamState
        const canonicalGoal = canonicalWorkstream.activeGoal || undefined;
        const canonicalTargetTaskId = canonicalWorkstream.nextAction?.targetTaskId || undefined;
        const useCanonicalAuthority = resolution.resolvedBy === "CANONICAL_WORKSTREAM_AUTHORITY";
        contextPack = this.buildScopedContextPack({
          projectId: expectedProject,
          targetTaskId: useCanonicalAuthority
            ? canonicalTargetTaskId
            : (params.targetTaskId || checkpoint?.contextPack?.targetTaskId || canonicalTargetTaskId),
          activeGoal: useCanonicalAuthority
            ? canonicalGoal
            : (params.activeGoal || checkpoint?.contextPack?.activeGoal || canonicalGoal),
          maxWords: params.maxWords,
          maxTokens: params.maxTokens,
        });
      } else {
        // Reconstruct ScopedContextPack from verified checkpoint summary
        contextPack = {
          packVersion: checkpoint.contextPack.packVersion,
          projectId: checkpoint.projectId,
          workstreamId: checkpoint.workstreamSummary.workstreamId || "ws-default",
          status: checkpoint.contextPack.status,
          scopeTarget: {
            mode: checkpoint.contextPack.targetTaskId ? "TASK" : "WORKSTREAM_DEFAULT",
            targetTaskId: checkpoint.contextPack.targetTaskId,
            activeGoal: checkpoint.contextPack.activeGoal,
            precedenceRule: "RECOVERED_CHECKPOINT_STATE",
          },
          operationalSlice: {
            operationalStatus: checkpoint.workstreamSummary.operationalStatus,
            activeGoal: checkpoint.workstreamSummary.activeGoal,
            targetTask: null,
            relevantCriteria: canonicalWorkstream.acceptanceCriteria,
            nextAction: checkpoint.workstreamSummary.nextAction,
            relevantBlockers: canonicalWorkstream.blockers,
            prerequisiteTasks: [],
            completedTasksSummary: canonicalWorkstream.completedTasks.map((t) => ({
              id: t.id,
              title: t.title,
              evidenceReference: t.evidenceReference,
            })),
          },
          activeDecisions: canonicalWorkstream.activeDecisions,
          supplementalKnowledge: [],
          includedItems: [],
          excludedItems: [],
          categoriesIncluded: ["OPERATIONAL_STATE", "ACTIVE_DECISION"],
          budget: {
            budgetMode: "WORDS",
            effectiveWordLimit: checkpoint.contextPack.consumedWords,
            effectiveTokenLimit: checkpoint.contextPack.consumedTokensEstimated,
            consumedWords: checkpoint.contextPack.consumedWords,
            consumedTokensEstimated: checkpoint.contextPack.consumedTokensEstimated,
            tokenEstimationMethod:
              "HEURISTIC_CHARS_AND_WORDS_V1 (non-exact model tokenizer)",
            withinBudget: checkpoint.contextPack.withinBudget,
            mandatoryExceededBudget: checkpoint.contextPack.mandatoryExceededBudget,
            mandatoryWords: checkpoint.contextPack.consumedWords,
            mandatoryTokensEstimated: checkpoint.contextPack.consumedTokensEstimated,
            supplementalWords: 0,
            supplementalTokensEstimated: 0,
          },
          warnings: [],
          assembledMarkdown: checkpoint.contextPack.assembledMarkdown,
          metadata: {
            generatedAt: checkpoint.createdAt,
            deterministicSignature: checkpoint.contextPack.deterministicSignature,
            readOnlyVerified: true,
          },
        };
      }

      // Update session activity
      const now = new Date().toISOString();
      session.lastActiveAt = now;
      if (session.status === "IDLE") {
        session.status = "ACTIVE";
      }

      this.saveProjectState(state);

      this.logEvent(
        "session.resumed",
        {
          sessionId,
          checkpointId: checkpoint?.checkpointId || null,
          resolvedBy: resolution.resolvedBy,
          canonicalRevision: resolution.canonicalRevision,
          checkpointRevision: resolution.checkpointRevision,
        },
        agentId,
        sessionId
      );

      return {
        success: true,
        resumed: true,
        sessionId,
        checkpoint,
        canonicalWorkstreamState: canonicalWorkstream,
        contextPack,
        discrepancyResolution: {
          resolvedBy: resolution.resolvedBy,
          canonicalRevision: resolution.canonicalRevision,
          checkpointRevision: resolution.checkpointRevision,
          explanation: resolution.explanation,
        },
        warnings,
      };
    }, agentId);
  }

  /**
   * List all persisted session checkpoints, optionally filtered by sessionId.
   */
  public listSessionCheckpoints(sessionId?: string): SessionCheckpoint[] {
    if (!fs.existsSync(this.checkpointsDir)) return [];
    try {
      const files = fs
        .readdirSync(this.checkpointsDir)
        .filter((f) => f.startsWith("checkpoint-") && f.endsWith(".json"));
      const checkpoints: SessionCheckpoint[] = [];
      for (const file of files) {
        try {
          const fullPath = path.join(this.checkpointsDir, file);
          const raw = fs.readFileSync(fullPath, "utf8");
          const chk: SessionCheckpoint = JSON.parse(raw);
          if (sessionId && chk.sessionId !== sessionId) continue;
          checkpoints.push(chk);
        } catch (_) { }
      }
      checkpoints.sort((a, b) => {
        if (a.sessionId !== b.sessionId) return a.sessionId.localeCompare(b.sessionId);
        return (a.sequence || 0) - (b.sequence || 0);
      });
      return checkpoints;
    } catch (_) {
      return [];
    }
  }

  /**
   * Returns the latest valid persisted checkpoint for a given sessionId.
   */
  public getLatestSessionCheckpoint(sessionId: string): SessionCheckpoint | null {
    const list = this.listSessionCheckpoints(sessionId);
    if (list.length === 0) return null;
    return list[list.length - 1];
  }

  /**
   * Audits the integrity, signature, and staleness of a specific checkpoint.
   */
  public auditSessionCheckpoint(checkpointId: string): SessionCheckpointAudit {
    const all = this.listSessionCheckpoints();
    const chk = all.find((c) => c.checkpointId === checkpointId);
    const ws = this.getWorkstreamState();
    if (!chk) {
      return {
        checkpointId,
        sessionId: "unknown",
        isValid: false,
        signatureMatches: false,
        isCorrupted: false,
        isStale: false,
        canonicalStateRevision: ws.metadata?.stateRevision || 0,
        checkpointStateRevision: 0,
        issues: [`Checkpoint '${checkpointId}' not found on disk.`],
      };
    }
    return SessionCheckpointManager.auditCheckpoint(chk, ws.metadata?.stateRevision || 0);
  }

  /**
   * Retrieves the latest ScopedContextPack for a session, ready for agent injection.
   */
  public getContextPackForSession(sessionId: string): ScopedContextPack | null {
    const chk = this.getLatestSessionCheckpoint(sessionId);
    if (chk && SessionCheckpointManager.verifySignature(chk)) {
      const canonicalWorkstream = this.getWorkstreamState();
      return {
        packVersion: chk.contextPack.packVersion,
        projectId: chk.projectId,
        workstreamId: chk.workstreamSummary.workstreamId || "ws-default",
        status: chk.contextPack.status,
        scopeTarget: {
          mode: chk.contextPack.targetTaskId ? "TASK" : "WORKSTREAM_DEFAULT",
          targetTaskId: chk.contextPack.targetTaskId,
          activeGoal: chk.contextPack.activeGoal,
          precedenceRule: "RECOVERED_CHECKPOINT_STATE",
        },
        operationalSlice: {
          operationalStatus: chk.workstreamSummary.operationalStatus,
          activeGoal: chk.workstreamSummary.activeGoal,
          targetTask: null,
          relevantCriteria: canonicalWorkstream.acceptanceCriteria,
          nextAction: chk.workstreamSummary.nextAction,
          relevantBlockers: canonicalWorkstream.blockers,
          prerequisiteTasks: [],
          completedTasksSummary: canonicalWorkstream.completedTasks.map((t) => ({
            id: t.id,
            title: t.title,
            evidenceReference: t.evidenceReference,
          })),
        },
        activeDecisions: canonicalWorkstream.activeDecisions,
        supplementalKnowledge: [],
        includedItems: [],
        excludedItems: [],
        categoriesIncluded: ["OPERATIONAL_STATE", "ACTIVE_DECISION"],
        budget: {
          budgetMode: "WORDS",
          tokenEstimationMethod: "HEURISTIC_CHARS_AND_WORDS_V1 (non-exact model tokenizer)",
          effectiveWordLimit: chk.contextPack.consumedWords,
          effectiveTokenLimit: chk.contextPack.consumedTokensEstimated,
          consumedWords: chk.contextPack.consumedWords,
          consumedTokensEstimated: chk.contextPack.consumedTokensEstimated,
          mandatoryWords: chk.contextPack.consumedWords,
          mandatoryTokensEstimated: chk.contextPack.consumedTokensEstimated,
          supplementalWords: 0,
          supplementalTokensEstimated: 0,
          withinBudget: chk.contextPack.withinBudget,
          mandatoryExceededBudget: chk.contextPack.mandatoryExceededBudget,
        },
        warnings: [],
        assembledMarkdown: chk.contextPack.assembledMarkdown,
        metadata: {
          generatedAt: chk.createdAt,
          deterministicSignature: chk.contextPack.deterministicSignature,
          asOfValidTime: chk.asOfSystemTime,
          asOfSystemTime: chk.asOfSystemTime,
          readOnlyVerified: true,
        },
      };
    }
    return this.buildScopedContextPack({});
  }

  public getBaseDir(): string {
    return this.baseDir;
  }

  public async closeAsync(): Promise<void> {
    if (this.persistenceAdapter) {
      try {
        if ((this.persistenceAdapter as any).closeAsync) {
          await (this.persistenceAdapter as any).closeAsync();
        } else {
          this.persistenceAdapter.close();
        }
      } catch (err) {
        console.warn("[StorageEngine] Error closing persistence adapter:", err);
      }
    }
  }

  public close(): void {
    if (this.persistenceAdapter) {
      try {
        this.persistenceAdapter.close();
      } catch (err) {
        console.warn("[StorageEngine] Error closing persistence adapter:", err);
      }
    }
  }
}

export { BackupManager, RestoreRecoveryManifest, RestoreResult } from "./storage/domains/backup-manager";
