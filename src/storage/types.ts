import { MasterPhaseId, MASTER_PHASE_ORDER } from "../master-prompt";

export interface OpenMemoryManifest {
  version: string;
  projectName: string;
  createdAt: string;
  updatedAt: string;
  config: {
    autoHandoffOnCompaction: boolean;
    autoHandoffOnIdle: boolean;
    maxHandoffWords: number;
    nonDestructiveAgentsMd: boolean;
  };
}

export interface TaskState {
  id: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
}

export type SessionStatus =
  | "ACTIVE"
  | "IDLE"
  | "COMPLETED"
  | "FAILED"
  | "ABORTED";

export interface SessionProvenanceSnapshot {
  workflowStageAtCreation?: MasterPhaseId;
  roadmapPhaseAtCreation?: string;
}

export interface SessionRecord {
  id: string;
  agentId: string;
  hostId?: string;
  status: SessionStatus;
  startedAt: string;
  lastActiveAt: string;
  completedAt?: string;
  lastCompactedAt?: string;
  compactionCount?: number;
  lastCheckpointId?: string;
  lastCheckpointSequence?: number;
  lastCheckpointAt?: string;
  lastCheckpointStatus?: SessionCheckpointStatus;
  provenance?: SessionProvenanceSnapshot;
  metadata?: Record<string, unknown>;
}

export type SessionRecordV2 = SessionRecord;

export interface ReconcileOptions {
  thresholdMs: number;
  dryRun?: boolean;
  confirm?: boolean;
  maxLimit?: number;
  agentId?: string;
}

export interface ReconcileCandidate {
  sessionId: string;
  agentId: string;
  hostId?: string;
  lastActiveAt: string;
  inactiveDurationMs: number;
  action: "WOULD_RECONCILE" | "RECONCILED" | "SKIPPED";
  releasedTasksCount?: number;
  releasedTaskIds?: string[];
  wouldReleaseTasksCount?: number;
  wouldReleaseTaskIds?: string[];
}

export interface ReconcileResult {
  dryRun: boolean;
  thresholdMs: number;
  candidatesFound: number;
  reconciledCount: number;
  tasksReleasedCount?: number;
  tasksWouldReleaseCount?: number;
  releasedTaskIds?: string[];
  wouldReleaseTaskIds?: string[];
  candidates: ReconcileCandidate[];
  logEvidence: string[];
}

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED" | "CANCELLED";
  assignedAgentId?: string;
  assignedSessionId?: string;
  createdAgentId: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  resultSummary?: string;
  evidenceReference?: string;
  metadata?: Record<string, any>;
  dependsOn?: string[];
}

export interface CrossAgentContextSummary {
  timestamp: string;
  requestingAgentId: string;
  queryTopic?: string;
  activeSessionsCount: number;
  sessions: SessionRecord[];
  researchesCount: number;
  researches: ResearchRecord[];
  adrsCount: number;
  adrs: ADRRecord[];
  handoffNarrative: string;
  assembledContextMarkdown: string;
}

export interface ProjectState {
  version?: string;
  currentStage?: MasterPhaseId;
  currentStatus: string;
  activeGoal: string;
  activeTasks: TaskState[];
  sessionRunCount: number;
  lastSessionId: string | null;
  lastUpdated: string;
  definitionOfDone?: any[];
  phaseReport?: any | null;
  approvalRequired?: boolean;
  approvalReceived?: boolean;
  nextPhase?: string | null;
  roadmap?: RoadmapState;
  sessions?: SessionRecord[];
  coordinationTasks?: AgentTask[];
  history?: Array<{
    timestamp: string;
    phase: string;
    action: string;
    notes?: string;
  }>;
  activePhase?: string;
  currentPhase?: string;
  workstream?: PersistedWorkstreamData;
  lastCheckpointId?: string;
}

export interface HandoffSection {
  title: string;
  content: string;
  isAutoOwned: boolean;
}

export interface ADRVote {
  agentId: string;
  sessionId?: string;
  decision: "APPROVE" | "REJECT";
  timestamp: string;
  rationale?: string;
}

export interface ADRRecord {
  id: string;
  title: string;
  status?: "PROPOSED" | "IN_REVIEW" | "ACCEPTED" | "REJECTED" | "SUPERSEDE" | "DEPRECATED";
  date: string;
  context: string;
  decision: string;
  consequences?: string;
  proposedByAgentId?: string;
  requiredVotes?: number;
  votes?: ADRVote[];
  sessionId?: string;
}

export interface BackupMetadata {
  id: string;
  timestamp: string;
  label: string;
  filesCount: number;
  backupPath: string;
}

export interface DiagnosticCheck {
  name: string;
  passed: boolean;
  details: string;
  subsystem?: string;
  repaired?: boolean;
}

export interface DiagnosticReport {
  status: "HEALTHY" | "REPAIRED" | "CORRUPTED" | "UNKNOWN";
  timestamp: string;
  checks: DiagnosticCheck[];
  orphanedTempFilesRemoved: number;
  subsystems?: Record<string, { status: "PASS" | "WARN" | "FAIL"; checksCount: number }>;
  quarantineCount?: number;
  activeLocksCount?: number;
  tornLogLinesCount?: number;
  sqliteQuiescent?: boolean;
  knowledgeIntegrity?: KnowledgeIntegrityAudit;
}

export type HealthSeverity = "HEALTHY" | "DEGRADED" | "CORRUPTED" | "UNKNOWN";

export interface ConsolidatedHealthReport {
  overallStatus: HealthSeverity;
  timestamp: string;
  storage: {
    status: "HEALTHY" | "REPAIRED" | "CORRUPTED" | "UNKNOWN";
    orphanedTempFilesRemoved: number;
    subsystems?: Record<string, { status: "PASS" | "WARN" | "FAIL"; checksCount: number }>;
  };
  sqliteLifecycle: {
    quiescent: boolean;
    managedCount: number;
    activeDatabases: string[];
  };
  advisoryLocks: {
    total: number;
    active: number;
    stale: number;
    deadProcessLocks: number;
  };
  healthCoordinator: {
    running: boolean;
    enabled: boolean;
    intervalMs?: number;
    lastExecutionAt?: string;
    totalExecutions: number;
    totalFailures: number;
    totalSkippedDueToOverlap: number;
  };
  promotion: {
    isInterrupted: boolean;
    lastOperationId?: string;
    lastState?: string;
    lastCommittedAt?: string;
  };
  candidateArtifact: {
    version: string;
    present: boolean;
    sha256?: string;
    sizeBytes?: number;
    role?: "QUALIFIED_RELEASE_CANDIDATE" | "PRESERVED_HISTORICAL_BASELINE" | "CUSTOM_ARTIFACT";
    status?: "PRESENT" | "INTEGRITY_VERIFIED" | "UNVERIFIED" | "MISSING";
  };
}

export type KnowledgeItemType = "SOURCE" | "REPOSITORY" | "FINDING";

export type KnowledgeClassification =
  | "FACT"
  | "OBSERVATION"
  | "FINDING"
  | "HYPOTHESIS"
  | "CONCLUSION";

export interface ProvenanceMetadata {
  url?: string;
  repository?: string;
  commit?: string;
  version?: string;
  agentId?: string;
  sessionId?: string;
  toolName?: string;
  timestamp?: string;
}

export type KnowledgeLifecycleState =
  | "LEGACY_UNEVALUATED"
  | "CREATED"
  | "VALIDATED"
  | "ACCEPTED"
  | "SUPERSEDED"
  | "DEPRECATED";

export type AcceptanceBasis =
  | "EVIDENCE_VALIDATED"
  | "OPERATIONAL_ADOPTION";

export type ActorRole =
  | "HUMAN_OPERATOR"
  | "LEAD_AGENT"
  | "WORKER_AGENT"
  | "SYSTEM_AUDITOR";

export interface KnowledgeEvaluation {
  evaluatedByAgentId: string;
  evaluatedInSessionId: string;
  evaluatedAt: string;
  evaluationRationale: string;
  acceptanceBasis: AcceptanceBasis;
  evidenceReference?: string;
  actorRole?: ActorRole;
}

export interface KnowledgeItem {
  id: string;
  type: KnowledgeItemType;
  classification: KnowledgeClassification;
  title: string;
  content: string;
  provenance: ProvenanceMetadata;
  tags?: string[];
  lifecycleState?: KnowledgeLifecycleState;
  evaluation?: KnowledgeEvaluation;
  validatedAt?: string;
  acceptedAt?: string;
  supersededAt?: string;
  deprecatedAt?: string;
  // Bi-temporal dimensions (Hito G30):
  validFrom?: string;          // ISO 8601 UTC: Domain validity start (inclusive)
  validUntil?: string;         // ISO 8601 UTC: Domain validity end (exclusive). null/undefined = open-ended
  recordedAt?: string;         // ISO 8601 UTC: System transaction time when recorded in Evocara
  supersededAtSystem?: string; // ISO 8601 UTC: System transaction time when supersession was recorded
}

export type KnowledgeRelationType =
  | "SUPPORTS"
  | "CONTRADICTS"
  | "SUPERSEDES"
  | "DERIVED_FROM"
  | "QUALIFIES";

export interface KnowledgeRelation {
  id: string;
  relationType: KnowledgeRelationType;
  sourceItemId: string;
  targetItemId: string;
  targetResearchRecordId?: string;
  rationale?: string;
  createdAt: string;
  provenance: ProvenanceMetadata;
  // Bi-temporal dimensions (Hito G30):
  validFrom?: string;
  validUntil?: string;
  recordedAt?: string;
}

export type DerivedConflictState = "CONSISTENT" | "CONFLICTED" | "UNRESOLVED";

export type DerivedLineageStatus =
  | "NONE"
  | "SUPERSEDING"
  | "SUPERSEDED_BY_ACCEPTED_SOURCE";

export interface KnowledgeItemTMSView {
  itemId: string;
  researchRecordId: string;
  canonicalLifecycleState: KnowledgeLifecycleState;
  derivedConflictState: DerivedConflictState;
  derivedLineageStatus: DerivedLineageStatus;
  isDegraded?: boolean;
  diagnostics: string[];
  relations: Array<KnowledgeRelation & {
    owningResearchRecordId: string;
    targetStatus: "EXISTS" | "TARGET_NOT_FOUND";
    isSymmetric?: boolean;
  }>;
}

export interface TMSAnalysisResult {
  overallStatus: "CONSISTENT" | "CONFLICTED" | "UNRESOLVED" | "DEGRADED";
  diagnostics: string[];
  items: Record<string, KnowledgeItemTMSView>;
  summary: {
    totalItems: number;
    totalRelations: number;
    consistentCount: number;
    conflictedCount: number;
    unresolvedCount: number;
    degradedCount: number;
    targetNotFoundCount: number;
  };
}

export const CANONICAL_RESEARCH_SCHEMA_VERSION = 4;

export interface ResearchRecord {
  id: string;
  schemaVersion?: number; // Hito G39: Canonical Research Schema Version (1..4)
  topic: string;
  category: string;
  summary: string;
  status: "DRAFT" | "COMPLETED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
  sessionId: string;
  agentId: string;
  items: KnowledgeItem[];
  relations?: KnowledgeRelation[];
  relatedAdrId?: string;
}

export interface ResearchFilter {
  researchId?: string;
  topic?: string;
  category?: string;
  status?: ResearchRecord["status"];
  itemType?: KnowledgeItemType;
  classification?: KnowledgeClassification;
  lifecycleState?: KnowledgeLifecycleState;
  agentId?: string;
  sessionId?: string;
  query?: string;
  minScore?: number;
  limit?: number;
  projectId?: string;
  scope?: string;
  includeObsolete?: boolean;
  // Bi-temporal point-in-time query parameters (Hito G30):
  asOfValidTime?: string;      // Domain valid time point (ISO 8601 string)
  asOfSystemTime?: string;     // System transaction time point (ISO 8601 string)
  strictTemporal?: boolean;    // If true, items without explicit validity windows are excluded
  // Retrieval explainability and suppression diagnostics (Hito G37):
  explain?: boolean;           // If true, return detailed scoring explanation and candidate suppression reasons
}

export type EpistemicStatus =
  | "VERIFIED_FACT"
  | "WORKING_HYPOTHESIS"
  | "UNVALIDATED_OBSERVATION"
  | "HISTORICAL_DECISION";

export function getEpistemicStatus(item: KnowledgeItem): EpistemicStatus {
  if (!item) return "UNVALIDATED_OBSERVATION";
  const state = item.lifecycleState || "LEGACY_UNEVALUATED";
  if (state === "SUPERSEDED" || state === "DEPRECATED") {
    return "HISTORICAL_DECISION";
  }
  const hasEvidence = Boolean(
    item.evaluation?.evidenceReference &&
    typeof item.evaluation.evidenceReference === "string" &&
    item.evaluation.evidenceReference.trim().length >= 3
  );
  const isAcceptedOrValidated = state === "ACCEPTED" || state === "VALIDATED";
  const isFactOrConclusion =
    item.classification === "FACT" ||
    item.classification === "CONCLUSION" ||
    (item as any).type === "DECISION";

  if (isAcceptedOrValidated && (hasEvidence || state === "ACCEPTED") && isFactOrConclusion) {
    return "VERIFIED_FACT";
  }
  if (item.classification === "HYPOTHESIS" || state === "CREATED") {
    return "WORKING_HYPOTHESIS";
  }
  return "UNVALIDATED_OBSERVATION";
}

export interface SupersedeKnowledgeParams {
  oldItemId: string;
  newItem: {
    id?: string;
    title: string;
    content: string;
    type?: KnowledgeItemType;
    classification?: KnowledgeClassification;
    tags?: string[];
    evidenceReference?: string;
    provenance?: ProvenanceMetadata;
    validFrom?: string;        // Domain validity start of new decision (ISO 8601)
    validUntil?: string;       // Domain validity end (null/undefined for open-ended)
    recordedAt?: string;       // System transaction time (defaults to now)
  };
  effectiveDate?: string;      // Domain effective date of supersession (defaults to validFrom or now)
  recordedAt?: string;         // System transaction time of supersession (defaults to now)
  researchId?: string;
  topic?: string;
  category?: string;
  evaluationRationale: string;
  evidenceReference?: string;
  actorRole?: ActorRole;
  agentId: string;
  sessionId: string;
}

export interface SupersedeKnowledgeResult {
  success: boolean;
  reason?: string;
  supersededItemId?: string;
  newItemId?: string;
  researchId?: string;
  relationId?: string;
  effectiveDate?: string;
  recordedAt?: string;
}

export interface PointInTimeQueryParams {
  asOfValidTime?: string;      // Domain valid time point (ISO 8601 string)
  asOfSystemTime?: string;     // System transaction time point (ISO 8601 string)
  query?: string;
  category?: string;
  itemType?: KnowledgeItemType;
  classification?: KnowledgeClassification;
  projectId?: string;
  scope?: string;
  minScore?: number;
  limit?: number;
  strictTemporal?: boolean;
}

export interface PointInTimeItemResult {
  item: KnowledgeItem;
  researchId: string;
  topic: string;
  score?: number;
  effectiveLifecycleState: KnowledgeLifecycleState;
  effectiveEpistemicStatus: EpistemicStatus;
  validityWindow: {
    validFrom?: string;
    validUntil?: string;
    isOpenEnded: boolean;
  };
  knownAtSystemTime: boolean;
  supersededAtSystemTime: boolean;
}

export interface PointInTimeQueryResult {
  asOfValidTime: string;
  asOfSystemTime: string;
  queryTimestamp: string;
  items: PointInTimeItemResult[];
  confidence: "HIGH" | "INCONCLUSIVE" | "UNANSWERABLE";
  unanswerableReason?: string;
  summary: string;
  activeContradictions?: LineageContradiction[];
  activeAlerts?: string[];
}

export interface RetroactiveCorrectionParams {
  itemId: string;
  correctedValidFrom?: string;
  correctedValidUntil?: string;
  correctedTitle?: string;
  correctedContent?: string;
  correctionRationale: string;
  evidenceReference?: string;
  agentId: string;
  sessionId: string;
  actorRole?: ActorRole;
}

export interface RetroactiveCorrectionResult {
  success: boolean;
  reason?: string;
  originalItemId?: string;
  correctedItemId?: string;
  relationId?: string;
  recordedAt?: string;
  researchId?: string;
}

export interface TemporalContradictionReport {
  contradictionsFound: number;
  diagnostics: string[];
  overlappingPairs: Array<{
    sourceItemId: string;
    targetItemId: string;
    overlapFrom: string;
    overlapUntil: string;
    reason: string;
  }>;
}

// =============================================================================
// G31: Causal Lineage, Temporal Contradictions & Decision Synthesis Types
// =============================================================================

export interface LineageNode {
  itemId: string;
  researchRecordId: string;
  topic?: string;
  title: string;
  type: KnowledgeItemType;
  classification: KnowledgeClassification;
  lifecycleState: KnowledgeLifecycleState;
  epistemicStatus: EpistemicStatus;
  validityWindow: {
    validFrom?: string;
    validUntil?: string;
    isOpenEnded: boolean;
  };
  recordedAt?: string;
  supersededAtSystem?: string;
  provenance: ProvenanceMetadata;
  evaluation?: KnowledgeEvaluation;
  isTarget: boolean;
  depth: number;
  isBroken?: boolean;
}

export interface LineageEdge {
  relationId: string;
  relationType: KnowledgeRelationType;
  sourceItemId: string;
  targetItemId: string;
  rationale?: string;
  createdAt: string;
  validFrom?: string;
  recordedAt?: string;
  direction: "PREDECESSOR" | "SUCCESSOR" | "DERIVATION_SOURCE" | "DERIVATION_TARGET";
}

export interface LineageContradiction {
  conflictType: "EXPLICIT_CONTRADICTION" | "MUTUAL_EXCLUSIVE_SAME_TOPIC" | "UNVERIFIED_TEMPORAL_OVERLAP";
  conflictingItemId: string;
  conflictingItemTitle: string;
  conflictingResearchRecordId: string;
  overlapWindow: {
    validFrom: string;
    validUntil: string;
  };
  relationId?: string;
  activeAtTargetValidTime: boolean;
  status: "ACTIVE_CONFLICT" | "HISTORICAL_RESOLVED" | "INCONCLUSIVE";
  severity: "HIGH" | "MEDIUM" | "LOW";
  description: string;
  requiresHumanReview: boolean;
}

export interface DecisionSynthesis {
  currentEffectiveState: KnowledgeLifecycleState;
  currentEpistemicStatus: EpistemicStatus;
  summaryNarrative: string;
  predecessorsCount: number;
  successorsCount: number;
  derivationsCount: number;
  activeConflictsCount: number;
  hasActiveContradiction: boolean;
  hasPendingReview: boolean;
  uncertainties: string[];
  actionableRecommendations: string[];
}

export interface DecisionLineageResult {
  targetItemId: string;
  targetFound: boolean;
  projectId: string;
  scope?: string;
  targetNode?: LineageNode;
  nodes: LineageNode[];
  edges: LineageEdge[];
  rootPredecessors: string[];
  terminalSuccessors: string[];
  cyclesDetected: string[][];
  contradictions: LineageContradiction[];
  synthesis: DecisionSynthesis;
  truncated: boolean;
  maxDepthReached?: boolean;
  queryTimestamp: string;
  errorReason?: string;
}

export interface DecisionLineageParams {
  itemId: string;
  projectId?: string;
  scope?: string;
  maxDepth?: number;
  maxNodes?: number;
  asOfValidTime?: string;
  asOfSystemTime?: string;
  includeContradictions?: boolean;
  agentId?: string;
  sessionId?: string;
}

export interface RankedKnowledgeMatch {
  item: KnowledgeItem;
  researchId: string;
  topic: string;
  score?: number;
}

export function normalizeKnowledgeItem(item: KnowledgeItem): KnowledgeItem {
  if (!item) return item;
  return {
    ...item,
    lifecycleState: item.lifecycleState || "LEGACY_UNEVALUATED",
  };
}

export function normalizeResearchRecord(record: ResearchRecord): ResearchRecord {
  if (!record || !Array.isArray(record.items)) return record;
  return {
    ...record,
    items: record.items.map(normalizeKnowledgeItem),
  };
}

export interface OSSAlternative {
  name: string;
  repositoryUrl?: string;
  license?: string;
  maintenanceStatus?: string;
  technicalSuitability?: string;
  integrationEffort?: string;
  limitations?: string;
  rationale: string;
}

export interface OSSEvaluationRecord {
  id: string;
  capabilityName: string;
  phaseId?: string;
  decision: "ADOPT_EXISTING" | "BUILD_CUSTOM" | "HYBRID";
  investigatedAlternatives: OSSAlternative[];
  customBuildJustification?: string;
  approvedByHuman?: boolean;
  createdAt: string;
  updatedAt: string;
  sessionId?: string;
  relatedAdrId?: string;
}

export interface RoadmapPhase {
  id: string;
  name: string;
  description: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "AWAITING_HUMAN_APPROVAL" | "COMPLETED" | "REJECTED";
  currentStage: string;
  stageStatus: string;
  activeGoal: string;
  activeTasks: TaskState[];
  deliverables: string[];
  risksOrUncertainties: string[];
  nextPhaseProposed: string | null;
  ossEvidenceRequired?: boolean;
  ossEvidenceId?: string;
  createdTimestamp: string;
  completedTimestamp?: string;
}

export interface RoadmapState {
  activePhaseId: string;
  phases: RoadmapPhase[];
  updatedAt: string;
}

export type MigrationClassification =
  | "CANONICAL"
  | "LEGACY_EQUIVALENT"
  | "AMBIGUOUS"
  | "CONTRADICTORY"
  | "INVALID"
  | "ROADMAP_KNOWN_STAGE_UNKNOWN"
  | "WORKFLOW_STAGE_UNINITIALIZED";

export interface MigrationNormalizationResult {
  state: ProjectState;
  classification: MigrationClassification;
  logEvidence: string[];
}

export function normalizeProjectState(raw: any): MigrationNormalizationResult {
  const logEvidence: string[] = [];
  const validMasterStages: string[] = MASTER_PHASE_ORDER;

  if (!raw || typeof raw !== "object") {
    logEvidence.push("Raw input state is null or non-object. Initializing default state.");
    return {
      state: {
        currentStage: "DESCUBRIR",
        currentStatus: "INITIALIZED",
        activeGoal: "Inicialización del proyecto",
        activeTasks: [],
        sessionRunCount: 0,
        lastSessionId: null,
        lastUpdated: new Date().toISOString(),
        roadmap: {
          activePhaseId: "PHASE-1",
          phases: [
            {
              id: "PHASE-1",
              name: "Fase 1: Alcance e Inicialización del Proyecto",
              description: "Fase inicial",
              status: "IN_PROGRESS",
              currentStage: "DESCUBRIR",
              stageStatus: "IN_PROGRESS",
              activeGoal: "Inicialización del proyecto",
              activeTasks: [],
              deliverables: [],
              risksOrUncertainties: [],
              nextPhaseProposed: "PHASE-2",
              createdTimestamp: new Date().toISOString(),
            },
          ],
          updatedAt: new Date().toISOString(),
        },
      },
      classification: "WORKFLOW_STAGE_UNINITIALIZED",
      logEvidence,
    };
  }

  const rawState = JSON.parse(JSON.stringify(raw));

  const rawCurrentStage = typeof rawState.currentStage === "string" && rawState.currentStage.trim().length > 0 ? rawState.currentStage.trim() : undefined;
  const rawCurrentPhase = typeof rawState.currentPhase === "string" && rawState.currentPhase.trim().length > 0 ? rawState.currentPhase.trim() : undefined;
  const rawActivePhase = typeof rawState.activePhase === "string" && rawState.activePhase.trim().length > 0 ? rawState.activePhase.trim() : undefined;

  let roadmapActivePhaseId = rawState.roadmap?.activePhaseId;

  const isValidStage = (val: string | undefined): val is MasterPhaseId =>
    Boolean(val && validMasterStages.includes(val));

  const stageCandValid = isValidStage(rawCurrentStage);
  const phaseCandValid = isValidStage(rawCurrentPhase);
  const activeCandValid = isValidStage(rawActivePhase);

  let finalCurrentStage: MasterPhaseId | undefined;
  let classification: MigrationClassification = "CANONICAL";

  if (stageCandValid && !rawCurrentPhase && !rawActivePhase) {
    finalCurrentStage = rawCurrentStage as MasterPhaseId;
    classification = "CANONICAL";
  } else if (stageCandValid) {
    finalCurrentStage = rawCurrentStage as MasterPhaseId;

    const conflictingPhase = (phaseCandValid && rawCurrentPhase !== rawCurrentStage) ? rawCurrentPhase
      : (activeCandValid && rawActivePhase !== rawCurrentStage) ? rawActivePhase
        : undefined;

    if (conflictingPhase) {
      classification = "CONTRADICTORY";
      logEvidence.push(`Contradiction detected: canonical valid currentStage='${rawCurrentStage}' vs legacy field='${conflictingPhase}'. Preserving canonical valid currentStage='${rawCurrentStage}'.`);
    } else {
      classification = "LEGACY_EQUIVALENT";
      logEvidence.push(`Legacy field(s) present (currentPhase='${rawCurrentPhase}', activePhase='${rawActivePhase}'), matching currentStage='${rawCurrentStage}'. Legacy fields pruned.`);
    }

    if (rawActivePhase && !activeCandValid && !roadmapActivePhaseId) {
      roadmapActivePhaseId = rawActivePhase;
    }
  } else if (rawCurrentStage && !stageCandValid) {
    classification = "INVALID";
    logEvidence.push(`Invalid currentStage detected: '${rawCurrentStage}' is not a valid MasterPhaseId.`);

    if (phaseCandValid) {
      finalCurrentStage = rawCurrentPhase as MasterPhaseId;
      logEvidence.push(`Recovered valid currentStage='${finalCurrentStage}' from legacy currentPhase.`);
    } else if (activeCandValid) {
      finalCurrentStage = rawActivePhase as MasterPhaseId;
      logEvidence.push(`Recovered valid currentStage='${finalCurrentStage}' from legacy activePhase.`);
    } else {
      if (rawActivePhase && !activeCandValid && !roadmapActivePhaseId) {
        roadmapActivePhaseId = rawActivePhase;
      }
      if (rawState.roadmap?.phases && Array.isArray(rawState.roadmap.phases)) {
        const targetPId = roadmapActivePhaseId || rawState.roadmap.activePhaseId;
        const phaseMatch = rawState.roadmap.phases.find((p: any) => p.id === targetPId);
        if (phaseMatch && isValidStage(phaseMatch.currentStage)) {
          finalCurrentStage = phaseMatch.currentStage;
          logEvidence.push(`Recovered valid currentStage='${finalCurrentStage}' from roadmap phase '${targetPId}'.`);
        }
      }
    }
  } else if (phaseCandValid || activeCandValid) {
    if (phaseCandValid && activeCandValid && rawCurrentPhase !== rawActivePhase) {
      classification = "CONTRADICTORY";
      finalCurrentStage = rawCurrentPhase as MasterPhaseId;
      logEvidence.push(`Contradiction between legacy fields: currentPhase='${rawCurrentPhase}' vs activePhase='${rawActivePhase}'. Selected '${finalCurrentStage}'.`);
    } else {
      finalCurrentStage = (phaseCandValid ? rawCurrentPhase : rawActivePhase) as MasterPhaseId;
      classification = "LEGACY_EQUIVALENT";
      logEvidence.push(`Migrated legacy stage '${finalCurrentStage}' into canonical currentStage.`);
    }

    if (rawActivePhase && !activeCandValid && !roadmapActivePhaseId) {
      roadmapActivePhaseId = rawActivePhase;
    }
  } else if (rawActivePhase && !activeCandValid) {
    roadmapActivePhaseId = rawActivePhase;
    let resolvedFromRoadmap = false;
    if (rawState.roadmap?.phases && Array.isArray(rawState.roadmap.phases)) {
      const phaseMatch = rawState.roadmap.phases.find((p: any) => p.id === rawActivePhase);
      if (phaseMatch && isValidStage(phaseMatch.currentStage)) {
        finalCurrentStage = phaseMatch.currentStage;
        classification = "LEGACY_EQUIVALENT";
        resolvedFromRoadmap = true;
        logEvidence.push(`Resolved currentStage='${finalCurrentStage}' from Roadmap phase '${rawActivePhase}'.`);
      }
    }
    if (!resolvedFromRoadmap) {
      classification = "ROADMAP_KNOWN_STAGE_UNKNOWN";
      logEvidence.push(`Roadmap phase '${rawActivePhase}' is known, but currentStage is unknown.`);
    }
  } else {
    classification = "WORKFLOW_STAGE_UNINITIALIZED";
    logEvidence.push("No workflow stage or roadmap phase candidate found.");
  }

  const canonicalState: ProjectState = {
    ...rawState,
    currentStage: finalCurrentStage,
  };

  if (roadmapActivePhaseId || !canonicalState.roadmap) {
    if (!canonicalState.roadmap) {
      canonicalState.roadmap = {
        activePhaseId: roadmapActivePhaseId || "PHASE-1",
        phases: [
          {
            id: roadmapActivePhaseId || "PHASE-1",
            name: `Fase ${roadmapActivePhaseId || "PHASE-1"}`,
            description: "Fase de Roadmap",
            status: "IN_PROGRESS",
            currentStage: finalCurrentStage || "DESCUBRIR",
            stageStatus: canonicalState.currentStatus || "IN_PROGRESS",
            activeGoal: canonicalState.activeGoal || "",
            activeTasks: canonicalState.activeTasks || [],
            deliverables: [],
            risksOrUncertainties: [],
            nextPhaseProposed: "PHASE-2",
            createdTimestamp: canonicalState.lastUpdated || new Date().toISOString(),
          },
        ],
        updatedAt: new Date().toISOString(),
      };
    } else if (roadmapActivePhaseId) {
      canonicalState.roadmap.activePhaseId = roadmapActivePhaseId;
    }
  }

  if (Array.isArray(canonicalState.sessions)) {
    const validStatuses = ["ACTIVE", "IDLE", "COMPLETED", "FAILED", "ABORTED"];
    canonicalState.sessions = canonicalState.sessions.map((s: any) => {
      let status: SessionStatus = "ACTIVE";
      let lastCompactedAt = s.lastCompactedAt;
      let compactionCount = s.compactionCount;

      if (validStatuses.includes(s.status)) {
        status = s.status;
      } else if (s.status === "COMPACTED") {
        status = s.completedAt ? "COMPLETED" : "ACTIVE";
        if (!lastCompactedAt && s.completedAt) {
          lastCompactedAt = s.completedAt;
        }
        if (!compactionCount) {
          compactionCount = 1;
        }
      }

      const normalizedSession: SessionRecord = {
        id: s.id,
        agentId: s.agentId,
        hostId: s.hostId || undefined,
        status,
        startedAt: s.startedAt || s.lastActiveAt || new Date().toISOString(),
        lastActiveAt: s.lastActiveAt || new Date().toISOString(),
        completedAt: s.completedAt || undefined,
        lastCompactedAt,
        compactionCount,
        lastCheckpointId: s.lastCheckpointId || undefined,
        lastCheckpointSequence: s.lastCheckpointSequence || undefined,
        lastCheckpointAt: s.lastCheckpointAt || undefined,
        lastCheckpointStatus: s.lastCheckpointStatus || undefined,
        provenance: s.provenance || undefined,
        metadata: s.metadata || {},
      };

      delete (normalizedSession as any).currentStage;
      delete (normalizedSession as any).activePhaseId;
      delete (normalizedSession as any).assignedTaskId;
      delete (normalizedSession as any).adrsCreated;
      delete (normalizedSession as any).researchesCreated;
      delete (normalizedSession as any).locksAcquired;
      delete (normalizedSession as any).parentSessionId;
      delete (normalizedSession as any).forkDepth;

      return normalizedSession;
    });
  }

  delete (canonicalState as any).activePhase;
  delete (canonicalState as any).currentPhase;

  return {
    state: canonicalState,
    classification,
    logEvidence,
  };
}

export function sanitizeSecrets(text: string): string {
  if (!text) return text;
  return text
    .replace(/(sk-[a-zA-Z0-9._-]{16,})/g, "[REDACTED_SECRET]")
    .replace(/(ghp_[a-zA-Z0-9._-]{16,})/g, "[REDACTED_SECRET]")
    .replace(/(bearer\s+[a-zA-Z0-9._-]{16,})/gi, "Bearer [REDACTED_SECRET]")
    .replace(/(password|secret|api_key|apikey)=([^\s&]+)/gi, "$1=[REDACTED_SECRET]");
}

export interface LockResult {
  acquired: boolean;
  token?: string;
  expiresAt?: number;
  reason?: string;
}

export interface TaskCycleDiagnostic {
  hasCycle: boolean;
  status: "VALID" | "INVALID_DAG_CYCLE_DETECTED";
  cyclePath?: string[];
  cyclicTaskIds: string[];
}

export function detectTaskGraphCycles(tasks: AgentTask[]): TaskCycleDiagnostic {
  const taskMap = new Map<string, AgentTask>();
  for (const t of tasks) {
    taskMap.set(t.id, t);
  }

  const adjacencyMap = new Map<string, string[]>();
  for (const t of tasks) {
    const deps = (t.dependsOn || []).filter(depId => taskMap.has(depId));
    adjacencyMap.set(t.id, deps);
  }

  const visitedState = new Map<string, number>();
  for (const t of tasks) {
    visitedState.set(t.id, 0);
  }

  const pathStack: string[] = [];
  const cyclicTaskIdsSet = new Set<string>();
  let firstCyclePath: string[] | undefined = undefined;

  function dfs(nodeId: string) {
    visitedState.set(nodeId, 1);
    pathStack.push(nodeId);

    const neighbors = adjacencyMap.get(nodeId) || [];
    for (const neighborId of neighbors) {
      const state = visitedState.get(neighborId) || 0;
      if (state === 1) {
        const startIndex = pathStack.indexOf(neighborId);
        if (startIndex !== -1) {
          const cyclePath = pathStack.slice(startIndex).concat(neighborId);
          if (!firstCyclePath) {
            firstCyclePath = cyclePath;
          }
          for (const id of cyclePath) {
            cyclicTaskIdsSet.add(id);
          }
        }
      } else if (state === 0) {
        dfs(neighborId);
      }
    }

    pathStack.pop();
    visitedState.set(nodeId, 2);
  }

  for (const t of tasks) {
    if (visitedState.get(t.id) === 0) {
      dfs(t.id);
    }
  }

  const hasCycle = cyclicTaskIdsSet.size > 0;
  return {
    hasCycle,
    status: hasCycle ? "INVALID_DAG_CYCLE_DETECTED" : "VALID",
    cyclePath: firstCyclePath,
    cyclicTaskIds: Array.from(cyclicTaskIdsSet),
  };
}

// =============================================================================
// G37: Retrieval Explainability, KnowledgeTMS Diagnostics & System Doctor Types
// =============================================================================

export interface BM25ScoreExplanation {
  rawScore: number;
  finalScore: number;
  docLen: number;
  avgDocLen: number;
  matchedTerms: string[];
  termBreakdown: Array<{
    term: string;
    tfTitle: number;
    tfTags: number;
    tfContent: number;
    tfMeta: number;
    tfTopic: number;
    idf: number;
    weightedTf: number;
    termScore: number;
  }>;
  coordBoost: number;
  exactPhraseMultiplier: number;
  stateMultiplier: number;
  lifecycleState: string;
  categoryMultiplier: number;
}

export interface QuerySuppressedItem {
  itemId: string;
  title: string;
  researchId: string;
  reason:
  | "RELEVANCE_BELOW_MIN_SCORE"
  | "PROJECT_BOUNDARY_MISMATCH"
  | "OBSOLETE_LIFECYCLE"
  | "ITEM_TYPE_MISMATCH"
  | "CLASSIFICATION_MISMATCH"
  | "TEMPORAL_OUT_OF_BOUNDS";
  rawScore?: number;
  effectiveScore?: number;
  stateMultiplier?: number;
  lifecycleState?: string;
  details: string;
}

export interface QueryExplainReport {
  query: string;
  queryTerms: string[];
  scope: string;
  effectiveMinScore: number;
  totalResearchesScanned: number;
  totalItemsScanned: number;
  matchesCount: number;
  suppressedCount: number;
  matches: Array<{
    itemId: string;
    title: string;
    researchId: string;
    score: number;
    explanation?: BM25ScoreExplanation;
  }>;
  suppressed: QuerySuppressedItem[];
}

export interface KnowledgeIntegrityIssue {
  severity: "ERROR" | "WARNING" | "INFO";
  code:
  | "INVERTED_TEMPORAL_INTERVAL"
  | "DANGLING_RELATION"
  | "SUPERSEDES_CYCLE"
  | "ACTIVE_CONTRADICTION"
  | "UNVALIDATED_OBSERVATION"
  | "MALFORMED_RECORD"
  | "UNPARSEABLE_RESEARCH_FILE"
  | "SCHEMA_DRIFT"
  | "INCOMPATIBLE_FUTURE_VERSION";
  researchId: string;
  itemId?: string;
  relationId?: string;
  message: string;
}

export interface KnowledgeIntegrityAudit {
  valid: boolean;
  totalResearches: number;
  totalItems: number;
  totalRelations: number;
  corruptResearchesCount: number;
  invertedTemporalIntervalsCount: number;
  danglingRelationsCount: number;
  contradictionsCount: number;
  cyclesDetectedCount: number;
  schemaDriftCount?: number;
  targetSchemaVersion?: number;
  unparseableFiles?: string[];
  quarantinedFilesCount?: number;
  issues: KnowledgeIntegrityIssue[];
}

export interface DoctorReport {
  overallStatus: "HEALTHY" | "DEGRADED" | "CORRUPTED";
  timestamp: string;
  workspaceRoot: string;
  projectName: string;
  subsystems: {
    manifest: { passed: boolean; message: string };
    projectState: { passed: boolean; message: string };
    handoff: { passed: boolean; message: string };
    concurrencyLocks: { passed: boolean; message: string; activeLocks: number; staleLocks: number };
    sqliteLifecycle: { passed: boolean; message: string; activeDatabases: string[] };
    knowledgeIntegrity: KnowledgeIntegrityAudit;
    telemetryLogs: {
      passed: boolean;
      message: string;
      validLines: number;
      corruptLines: number;
      sizeBytes?: number;
      essentialEventsCount?: number;
      transientEventsCount?: number;
      metaEventsCount?: number;
      exceedsRetentionSize?: boolean;
      exceedsRetentionEvents?: boolean;
      staleTempFilesCount?: number;
      quarantinedFilesCount?: number;
      archiveFilesCount?: number;
    };
  };
  recommendations: string[];
}

// =============================================================================
// G50: Doctor --fix & Categorized Repair Actions
// =============================================================================

export type DoctorFixCategory =
  | "SAFE_AUTO_FIX"
  | "REQUIRES_CONFIRMATION"
  | "MANUAL_ACTION"
  | "BLOCKED";

export interface DoctorFixPlanItem {
  id: string;
  subsystem: string;
  category: DoctorFixCategory;
  description: string;
  reason: string;
  canAutoFix: boolean;
}

export interface DoctorFixDetail {
  id: string;
  subsystem: string;
  category: DoctorFixCategory;
  description: string;
  status: "FIXED" | "SKIPPED" | "BLOCKED" | "WOULD_FIX";
  message?: string;
}

export interface DoctorFixOptions {
  dryRun?: boolean;
  confirm?: boolean;
  scanRoot?: string;
}

export interface DoctorFixReport {
  timestamp: string;
  dryRun: boolean;
  backupCreated?: string;
  actionsPlanned: number;
  actionsExecuted: number;
  actionsSkipped: number;
  actionsBlocked: number;
  details: DoctorFixDetail[];
  postFixDoctorReport?: DoctorReport;
}

// =============================================================================
// G39: Declarative Research Schema Migration & Reconciliation Types
// =============================================================================

export interface ResearchSchemaMigrationOptions {
  dryRun?: boolean;
  pruneDanglingRelations?: boolean;
  fixInvertedIntervals?: boolean;
  quarantineCorruptFiles?: boolean;
  targetVersion?: number;
}

export interface RecordMigrationDetail {
  id: string;
  fromVersion: number;
  toVersion: number;
  actions: string[];
}

export interface IncompatibleSchemaRecord {
  id: string;
  version: number;
  reason: string;
}

export interface ResearchSchemaMigrationResult {
  success: boolean;
  dryRun: boolean;
  backupId?: string;
  currentSchemaDriftCount: number;
  migratedCount: number;
  prunedRelationsCount: number;
  fixedIntervalsCount: number;
  quarantinedFilesCount: number;
  targetVersion: number;
  divergenceDetected: boolean;
  actions: string[];
  blockers: string[];
  status: "READY" | "COMPLETED" | "UP_TO_DATE" | "BLOCKED" | "ROLLED_BACK";
  recordMigrations?: RecordMigrationDetail[];
  incompatibleRecords?: IncompatibleSchemaRecord[];
}

export interface ResearchRollbackResult {
  success: boolean;
  backupId: string;
  restoredCount: number;
  message: string;
}


// =============================================================================
// G40: Deterministic Workstream State Contract Types
// =============================================================================

export const CANONICAL_WORKSTREAM_CONTRACT_VERSION = 1;

export type WorkstreamOperationalStatus =
  | "UNINITIALIZED"
  | "ACTIVE"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "COMPLETED"
  | "DEGRADED";

export type WorkstreamTaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "BLOCKED"
  | "CANCELLED"
  | "SUPERSEDED";

export interface WorkstreamAcceptanceCriterion {
  id: string;
  description: string;
  satisfied: boolean;
  evidenceReference?: string;
  verifiedAt?: string;
  verifiedByAgentId?: string;
  verifiedInSessionId?: string;
}

export interface WorkstreamTaskItem {
  id: string;
  title: string;
  description?: string;
  status: WorkstreamTaskStatus;
  dependsOn?: string[];
  assignedAgentId?: string;
  createdByAgentId: string;
  createdInSessionId?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  completedByAgentId?: string;
  completedInSessionId?: string;
  evidenceReference?: string;
  completionSummary?: string;
  verifiedAt?: string;
  blockerReason?: string;
  supersededByTaskId?: string;
  cancellationReason?: string;
}

export interface WorkstreamBlocker {
  id: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  status: "OPEN" | "RESOLVED";
  affectedTaskIds?: string[];
  resolutionSummary?: string;
  evidenceReference?: string;
  createdAt: string;
  resolvedAt?: string;
  reportedByAgentId: string;
  reportedInSessionId?: string;
}

export type WorkstreamDecisionSourceType = "KNOWLEDGE_ITEM" | "ADR";

export interface WorkstreamDecisionReferenceInput {
  referenceId: string;
  sourceType?: WorkstreamDecisionSourceType;
  researchId?: string;
  rationaleOverride?: string;
  addedAt?: string;
  addedByAgentId?: string;
  addedInSessionId?: string;
}

export interface WorkstreamResolvedDecision {
  referenceId: string;
  sourceType: WorkstreamDecisionSourceType;
  researchId?: string;
  title: string;
  summary: string;
  rationale: string;
  lifecycleState: string;
  epistemicStatus: EpistemicStatus | "ADR_GOVERNED";
  isActive: boolean;
  supersededById?: string;
  validFrom?: string;
  validUntil?: string;
  provenance: ProvenanceMetadata;
  evidenceReference?: string;
  statusNote?: string;
}

export interface WorkstreamNextAction {
  action: string | null;
  rationale: string;
  readiness: "READY" | "BLOCKED" | "ALL_COMPLETED" | "INSUFFICIENT_CONTEXT";
  targetTaskId?: string;
  blockingReasons: string[];
  supportingDecisionIds: string[];
}

export type WorkstreamDiagnosticCode =
  | "UNSUPPORTED_CONTRACT_VERSION"
  | "MALFORMED_WORKSTREAM_STATE"
  | "COMPLETED_TASK_WITHOUT_EVIDENCE"
  | "SUPERSEDED_DECISION_REFERENCED"
  | "TEMPORALLY_EXPIRED_DECISION"
  | "UNVALIDATED_DECISION_REFERENCED"
  | "BROKEN_DECISION_REFERENCE"
  | "CONTRADICTORY_DECISION"
  | "TASK_DEPENDENCY_CYCLE"
  | "MISSING_TASK_DEPENDENCY"
  | "UNSATISFIED_TASK_DEPENDENCY"
  | "STALE_ACTIVE_SESSION"
  | "HANDOFF_DRIFT_DETECTED"
  | "EXPLICIT_MISSING_CONTEXT";

export interface WorkstreamDiagnosticIssue {
  severity: "ERROR" | "WARNING" | "INFO";
  code: WorkstreamDiagnosticCode;
  message: string;
  targetId?: string;
  remediation?: string;
}

export interface WorkstreamValidationResult {
  valid: boolean;
  contractVersionSupported: boolean;
  schemaValid: boolean;
  isolationVerified: boolean;
  evidenceRuleSatisfied: boolean;
  activeDecisionsClean: boolean;
  explicitMissingFields: string[];
  issues: WorkstreamDiagnosticIssue[];
}

export interface PersistedWorkstreamData {
  contractVersion: number;
  workstreamId: string;
  projectId: string;
  activeGoal: string | null;
  acceptanceCriteria: WorkstreamAcceptanceCriterion[];
  tasks: WorkstreamTaskItem[];
  blockers: WorkstreamBlocker[];
  decisionRefs: WorkstreamDecisionReferenceInput[];
  explicitNextAction?: {
    action: string;
    rationale: string;
    targetTaskId?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  lastUpdatedByAgentId: string;
  lastUpdatedInSessionId?: string;
  stateRevision: number;
}

export interface WorkstreamState {
  contractVersion: number;
  projectId: string;
  workstreamId: string;
  operationalStatus: WorkstreamOperationalStatus;
  currentStage?: MasterPhaseId;
  activePhaseId?: string;
  activeGoal: string | null;
  acceptanceCriteria: WorkstreamAcceptanceCriterion[];
  activeDecisions: WorkstreamResolvedDecision[];
  supersededOrStaleDecisions: WorkstreamResolvedDecision[];
  completedTasks: WorkstreamTaskItem[];
  inProgressTasks: WorkstreamTaskItem[];
  pendingTasks: WorkstreamTaskItem[];
  blockedTasks: WorkstreamTaskItem[];
  cancelledOrSupersededTasks: WorkstreamTaskItem[];
  blockers: WorkstreamBlocker[];
  nextAction: WorkstreamNextAction;
  metadata: {
    createdAt: string | null;
    updatedAt: string | null;
    reconstructedAt: string;
    lastUpdatedByAgentId: string | null;
    lastUpdatedInSessionId: string | null;
    stateRevision: number;
    asOfValidTime?: string;
    asOfSystemTime?: string;
  };
  validation: WorkstreamValidationResult;
}

export interface WorkstreamInitParams {
  projectId?: string;
  workstreamId?: string;
  activeGoal?: string | null;
  acceptanceCriteria?: Array<{
    id?: string;
    description: string;
    satisfied?: boolean;
    evidenceReference?: string;
  }>;
  tasks?: Array<{
    id?: string;
    title: string;
    description?: string;
    status?: WorkstreamTaskStatus;
    dependsOn?: string[];
    assignedAgentId?: string;
    evidenceReference?: string;
    completionSummary?: string;
    blockerReason?: string;
  }>;
  blockers?: Array<{
    id?: string;
    description: string;
    severity?: "HIGH" | "MEDIUM" | "LOW";
    status?: "OPEN" | "RESOLVED";
    affectedTaskIds?: string[];
    resolutionSummary?: string;
    evidenceReference?: string;
  }>;
  decisionRefs?: Array<string | WorkstreamDecisionReferenceInput>;
  explicitNextAction?: {
    action: string;
    rationale: string;
    targetTaskId?: string;
  } | null;
  syncHandoff?: boolean;
}

export interface WorkstreamUpdateParams extends WorkstreamInitParams {
  completeTasks?: Array<{
    taskId: string;
    evidenceReference: string;
    completionSummary?: string;
  }>;
  supersedeTasks?: Array<{
    taskId: string;
    supersededByTaskId?: string;
    newTask?: {
      id?: string;
      title: string;
      description?: string;
      dependsOn?: string[];
    };
    reason?: string;
  }>;
  cancelTasks?: Array<{
    taskId: string;
    reason: string;
  }>;
  resolveBlockers?: Array<{
    blockerId: string;
    resolutionSummary: string;
    evidenceReference?: string;
  }>;
  removeDecisionRefs?: string[];
}

export interface WorkstreamQueryOptions {
  projectId?: string;
  asOfValidTime?: string;
  asOfSystemTime?: string;
}

export interface WorkstreamIntegrityAudit {
  valid: boolean;
  projectId: string;
  workstreamId: string;
  contractVersion: number;
  operationalStatus: WorkstreamOperationalStatus;
  handoffInSync: boolean;
  brokenDecisionReferencesCount: number;
  supersededDecisionsReferencedCount: number;
  tasksMissingEvidenceCount: number;
  contradictionsCount: number;
  dependencyCyclesCount: number;
  staleSessionsCount: number;
  issues: WorkstreamDiagnosticIssue[];
  auditedAt: string;
}


// =============================================================================
// G41: Scoped Context Packs Types
// =============================================================================

export const CANONICAL_CONTEXT_PACK_VERSION = 1;

export type ContextBudgetMode = "WORDS" | "TOKENS" | "WORDS_AND_TOKENS";

export type ContextPackCategory =
  | "OPERATIONAL_STATE"
  | "ACTIVE_DECISION"
  | "SUPPLEMENTAL_KNOWLEDGE";

export type ContextPackExclusionReason =
  | "BUDGET_EXCEEDED"
  | "SUPERSEDED_OR_OBSOLETE"
  | "TEMPORALLY_INVALID"
  | "PROJECT_BOUNDARY_MISMATCH"
  | "DUPLICATE_OF_OPERATIONAL_OR_DECISION"
  | "BELOW_RELEVANCE_THRESHOLD"
  | "UNRELATED_TASK";

// =============================================================================
// G50: Context Budget Auto-Tuner & Dynamic Sizing
// =============================================================================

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

export interface ScopedContextPackParams {
  projectId?: string;
  targetTaskId?: string;
  activeGoal?: string;
  maxWords?: number;
  maxTokens?: number;
  includeSupplementalKnowledge?: boolean;
  maxSupplementalItems?: number;
  minScore?: number;
  asOfValidTime?: string;
  asOfSystemTime?: string;
  autoTune?: boolean;
  tuningSignals?: TuningSignals;
  tuningConfig?: AutoTunerConfig;
}

export interface ContextPackIncludedItem {
  id: string;
  priorityTier: 1 | 2 | 3;
  category: ContextPackCategory;
  title: string;
  sourceType: "WORKSTREAM" | "KNOWLEDGE_ITEM" | "ADR";
  researchId?: string;
  lifecycleState?: string;
  epistemicStatus?: string;
  evidenceReference?: string;
  bm25Score?: number;
  estimatedWords: number;
  estimatedTokens: number;
  provenance?: ProvenanceMetadata;
}

export interface ContextPackExcludedItem {
  id: string;
  title: string;
  category: string;
  reason: ContextPackExclusionReason;
  details: string;
  estimatedWords?: number;
  estimatedTokens?: number;
}

export interface ContextPackBudgetReport {
  budgetMode: ContextBudgetMode;
  requestedMaxWords?: number;
  requestedMaxTokens?: number;
  effectiveWordLimit: number;
  effectiveTokenLimit: number;
  consumedWords: number;
  consumedTokensEstimated: number;
  tokenEstimationMethod: "HEURISTIC_CHARS_AND_WORDS_V1 (non-exact model tokenizer)";
  withinBudget: boolean;
  mandatoryExceededBudget: boolean;
  mandatoryWords: number;
  mandatoryTokensEstimated: number;
  supplementalWords: number;
  supplementalTokensEstimated: number;
}

export interface ScopedContextPack {
  packVersion: number;
  projectId: string;
  workstreamId: string;
  status: "COMPLETE" | "PARTIAL_BUDGET_CONSTRAINED" | "INCOMPLETE_CONTEXT";
  scopeTarget: {
    mode: "TASK" | "GOAL" | "WORKSTREAM_DEFAULT";
    targetTaskId: string | null;
    activeGoal: string | null;
    targetTask?: WorkstreamTaskItem;
    precedenceRule: string;
  };
  operationalSlice: {
    operationalStatus: WorkstreamOperationalStatus;
    activeGoal: string | null;
    targetTask: WorkstreamTaskItem | null;
    relevantCriteria: WorkstreamAcceptanceCriterion[];
    nextAction: WorkstreamNextAction;
    relevantBlockers: WorkstreamBlocker[];
    prerequisiteTasks: WorkstreamTaskItem[];
    completedTasksSummary: Array<{
      id: string;
      title: string;
      evidenceReference?: string;
    }>;
  };
  activeDecisions: WorkstreamResolvedDecision[];
  supplementalKnowledge: Array<{
    itemId: string;
    researchId: string;
    topic: string;
    title: string;
    content: string;
    classification: KnowledgeClassification;
    lifecycleState: KnowledgeLifecycleState;
    epistemicStatus: EpistemicStatus;
    score: number;
    provenance: ProvenanceMetadata;
    evidenceReference?: string;
  }>;
  includedItems: ContextPackIncludedItem[];
  excludedItems: ContextPackExcludedItem[];
  categoriesIncluded: ContextPackCategory[];
  budget: ContextPackBudgetReport;
  budgetTuning?: TunedBudgetResult;
  warnings: WorkstreamDiagnosticIssue[];
  assembledMarkdown: string;
  metadata: {
    generatedAt: string;
    deterministicSignature: string;
    asOfValidTime?: string;
    asOfSystemTime?: string;
    readOnlyVerified: true;
  };
}

// =============================================================================
// G42: Automated Session Checkpoint & Pre-Compaction Context Pack Injection
// =============================================================================

export const CANONICAL_SESSION_CHECKPOINT_VERSION = 1;

export type SessionCheckpointReason =
  | "PRE_COMPACTION"
  | "CONTROLLED_SHUTDOWN"
  | "RECOVERY"
  | "MANUAL"
  | "STALE_SESSION_RECONCILED";

export type SessionCheckpointStatus = "COMPLETE" | "PARTIAL" | "FAILED";

export interface SessionCheckpointWorkstreamSummary {
  workstreamId?: string;
  stateRevision: number;
  operationalStatus: WorkstreamOperationalStatus;
  activeGoal: string | null;
  targetTaskId: string | null;
  completedTasksCount: number;
  inProgressTasksCount: number;
  pendingTasksCount: number;
  blockedTasksCount: number;
  activeDecisionsCount: number;
  openBlockersCount: number;
  nextAction: WorkstreamNextAction;
}

export interface SessionCheckpointContextPackSummary {
  packVersion: number;
  status: "COMPLETE" | "PARTIAL_BUDGET_CONSTRAINED" | "INCOMPLETE_CONTEXT";
  deterministicSignature: string;
  targetTaskId: string | null;
  activeGoal: string | null;
  consumedWords: number;
  consumedTokensEstimated: number;
  withinBudget: boolean;
  mandatoryExceededBudget: boolean;
  assembledMarkdown: string;
}

export interface SessionCheckpoint {
  checkpointVersion: number;
  checkpointId: string;
  projectId: string;
  sessionId: string;
  agentId: string;
  sequence: number;
  reason: SessionCheckpointReason;
  status: SessionCheckpointStatus;
  createdAt: string;
  asOfSystemTime: string;
  workstreamSummary: SessionCheckpointWorkstreamSummary;
  contextPack: SessionCheckpointContextPackSummary;
  warnings: string[];
  error?: string;
  deterministicSignature: string;
  metadata: {
    storageEngineVersion: string;
    hashAlgorithm: "SHA-256";
    persistedPath?: string;
  };
}

export interface CompactSessionParams {
  sessionId: string;
  agentId: string;
  projectId?: string;
  targetTaskId?: string;
  activeGoal?: string;
  maxWords?: number;
  maxTokens?: number;
  reason?: SessionCheckpointReason;
  force?: boolean;
}

export interface CompactSessionResult {
  success: boolean;
  compacted: boolean;
  sessionId: string;
  checkpoint: SessionCheckpoint;
  contextPack: ScopedContextPack;
  status: SessionCheckpointStatus;
  warnings: string[];
  error?: string;
}

export interface ResumeSessionParams {
  sessionId: string;
  agentId?: string;
  projectId?: string;
  targetTaskId?: string;
  activeGoal?: string;
  expectedCheckpointId?: string;
  rebuildContextPackIfStale?: boolean;
  maxWords?: number;
  maxTokens?: number;
}

export interface ResumeSessionResult {
  success: boolean;
  resumed: boolean;
  sessionId: string;
  checkpoint: SessionCheckpoint | null;
  canonicalWorkstreamState: WorkstreamState;
  contextPack: ScopedContextPack | null;
  discrepancyResolution?: {
    resolvedBy: "CANONICAL_WORKSTREAM_AUTHORITY" | "CHECKPOINT_MATCH" | "UNINITIALIZED";
    canonicalRevision: number;
    checkpointRevision: number;
    explanation: string;
  };
  warnings: string[];
  error?: string;
}

export interface SessionCheckpointAudit {
  checkpointId: string;
  sessionId: string;
  isValid: boolean;
  signatureMatches: boolean;
  isCorrupted: boolean;
  isStale: boolean;
  canonicalStateRevision: number;
  checkpointStateRevision: number;
  issues: string[];
}

// ============================================================================
// G43 — Cross-Agent Multi-Session Delegation & Workstream Task Graph Synchronization
// ============================================================================

export interface TaskDelegationEvent {
  fromAgentId: string;
  fromSessionId?: string;
  toAgentId: string;
  toSessionId?: string;
  delegatedAt: string;
  reason?: string;
  delegatedByAgentId: string;
}

export interface DelegateCoordinationTaskParams {
  taskId: string;
  toAgentId: string;
  toSessionId?: string;
  fromAgentId?: string;
  fromSessionId?: string;
  reason?: string;
  callerAgentId?: string;
  callerSessionId?: string;
  actorRole?: "HUMAN_OPERATOR" | "LEAD_AGENT" | "WORKER_AGENT";
  projectId?: string;
}

export interface DelegateCoordinationTaskResult {
  success: boolean;
  task?: AgentTask;
  reason?: string;
  delegation?: TaskDelegationEvent;
}

export interface TaskGraphSyncParams {
  projectId?: string;
  agentId?: string;
  sessionId?: string;
  direction?: "bi" | "coordination_to_workstream" | "workstream_to_coordination";
  dryRun?: boolean;
}

export interface TaskGraphSyncResult {
  success: boolean;
  projectId: string;
  direction: "bi" | "coordination_to_workstream" | "workstream_to_coordination";
  syncedCoordinationTasks: number;
  syncedWorkstreamTasks: number;
  createdCoordinationTasks: string[];
  createdWorkstreamTasks: string[];
  updatedCoordinationTasks: string[];
  updatedWorkstreamTasks: string[];
  cyclesDetected: boolean;
  cycleDiagnostic?: TaskCycleDiagnostic;
  timestamp: string;
}

// =============================================================================
// G50: Cryptographically Signed Federated Policy Governance Types
// =============================================================================

export type PolicyScope = "GLOBAL" | "TEAM" | "PROJECT" | "LOCAL";

export interface EvocaraPolicyRules {
  maxBudgetWords?: number;
  maxBudgetTokens?: number;
  autoTuneAllowed?: boolean;
  defaultTuningMode?: TuningMode;
  allowTelemetry?: boolean;
  federationOptIn?: boolean;
  federatedRetentionDays?: number;
  maxSessionHistoryDays?: number;
  maxAuditLogDays?: number;
  requireSignedPolicies?: boolean;
  allowUnsanitizedPacks?: boolean; // Invariant: must default to false
  strictProjectIsolation?: boolean;
}

export interface EvocaraPolicyIssuer {
  id: string; // key fingerprint or identifier
  name?: string;
  publicKeyPem: string;
}

export interface EvocaraPolicyDocument {
  schemaVersion: "1.0.0";
  policyId: string;
  scope: PolicyScope;
  name: string;
  description?: string;
  issuer: EvocaraPolicyIssuer;
  issuedAt: string;
  expiresAt?: string;
  rules: EvocaraPolicyRules;
  signature?: string; // base64-encoded signature
}

export interface PolicyValidationResult {
  valid: boolean;
  policyId: string;
  errors: string[];
  signatureVerified: boolean;
  isExpired: boolean;
  isTrustedIssuer: boolean;
}

export interface TrustStoreEntry {
  keyId: string;
  publicKeyPem: string;
  trustedScopes: PolicyScope[];
  addedAt: string;
  description?: string;
}

export interface EffectivePolicy {
  resolvedAt: string;
  activePolicies: Array<{
    policyId: string;
    scope: PolicyScope;
    name: string;
    issuerId: string;
  }>;
  rules: Required<EvocaraPolicyRules>;
  precedenceSummary: string[];
}

// =============================================================================
// G51: Multi-Workspace Orchestration & Federated Continuity Types
// =============================================================================

export const CANONICAL_FEDERATION_VERSION = "1.0.0";

export interface WorkspaceRecord {
  workspaceId: string;
  name: string;
  rootPath: string;
  projectIds: string[];
  repositories: Array<{
    repoId: string;
    url?: string;
    branch?: string;
    path?: string;
  }>;
  modules: Array<{
    moduleId: string;
    name: string;
    relativePath: string;
    projectId: string;
  }>;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export type FederationTrustScope =
  | "READ_ONLY"
  | "SHARED_DECISIONS"
  | "BIDIRECTIONAL"
  | "RESTRICTED";

export interface FederationRelationship {
  relationId: string;
  sourceWorkspaceId: string;
  sourceProjectId: string;
  targetWorkspaceId: string;
  targetProjectId: string;
  trustScope: FederationTrustScope;
  status: "ACTIVE" | "PAUSED" | "REVOKED";
  establishedAt: string;
  updatedAt: string;
  authorizedCategories?: string[];
  metadata?: Record<string, unknown>;
}

export interface SharedDecisionPublication {
  schemaVersion: "1.0.0";
  publicationId: string;
  decisionId: string;
  title: string;
  summary: string;
  category: string;
  status: "PROPOSED" | "ACCEPTED" | "REJECTED" | "SUPERSEDED" | "DEPRECATED";
  sourceProjectId: string;
  sourceWorkspaceId: string;
  targetProjectScope?: string[];
  validFrom: string;
  validUntil?: string;
  supersedesDecisionId?: string;
  supersededByDecisionId?: string;
  tags?: string[];
  publishedAt: string;
  publisher: {
    keyId: string;
    publicKeyPem: string;
    agentId?: string;
  };
  signature: string; // Ed25519 base64 signature
}

export type FederatedDecisionStatus =
  | "RECEIVED"
  | "VERIFIED"
  | "PENDING_REVIEW"
  | "ACCEPTED"
  | "REJECTED"
  | "SUPERSEDED"
  | "CONFLICT";

export interface FederatedDecisionRecord {
  id: string; // local record id
  publication: SharedDecisionPublication;
  status: FederatedDecisionStatus;
  importedAt: string;
  verifiedAt?: string;
  evaluatedAt?: string;
  evaluatedByAgentId?: string;
  evaluationRationale?: string;
  conflictReason?: string;
  conflictingLocalItemIds?: string[];
  provenance: {
    originProjectId: string;
    originWorkspaceId: string;
    publisherKeyId: string;
    importSignatureVerified: boolean;
    localArtifactPath?: string;
  };
}

export type SubscriptionStatus = "ACTIVE" | "PAUSED" | "CANCELLED";

export interface ArchitecturalSubscription {
  subscriptionId: string;
  subscriberProjectId: string;
  sourceProjectId: string;
  filterCategories?: string[];
  status: SubscriptionStatus;
  createdAt: string;
  lastProcessedEventSequence: number;
  lastProcessedEventId?: string;
}

export type FederationEventType =
  | "DECISION_PUBLISHED"
  | "DECISION_SUPERSEDED"
  | "DECISION_REVOKED"
  | "CONTRADICTION_DETECTED"
  | "POLICY_CHANGED";

export interface FederationEvent {
  eventId: string;
  sequence: number;
  eventType: FederationEventType;
  sourceProjectId: string;
  sourceWorkspaceId: string;
  decisionId: string;
  payload: Record<string, unknown>;
  timestamp: string;
  signature?: string;
}

export type AlertSeverity = "HIGH" | "MEDIUM" | "LOW";
export type AlertStatus = "OPEN" | "ACKNOWLEDGED" | "RESOLVED";

export interface ArchitecturalAlert {
  alertId: string;
  subscriptionId: string;
  subscriberProjectId: string;
  sourceProjectId: string;
  sourceDecisionId: string;
  affectedLocalDecisionIds: string[];
  alertType:
    | "SUPERSEDED_DEPENDENCY"
    | "CONTRADICTION"
    | "NEW_RELEVANT_DECISION"
    | "STATUS_CHANGE";
  severity: AlertSeverity;
  status: AlertStatus;
  createdAt: string;
  resolvedAt?: string;
  title: string;
  details: string;
  recommendedAction: string;
}

export type TopologyNodeType =
  | "WORKSPACE"
  | "PROJECT"
  | "MODULE"
  | "DECISION"
  | "SUBSCRIPTION";

export interface TopologyNode {
  id: string;
  type: TopologyNodeType;
  label: string;
  projectId?: string;
  workspaceId?: string;
  status: "HEALTHY" | "WARNING" | "CONFLICT" | "INACTIVE";
  details: Record<string, unknown>;
}

export type TopologyEdgeType =
  | "CONTAINS"
  | "FEDERATED_WITH"
  | "PUBLISHES"
  | "SUBSCRIBES_TO"
  | "SUPERSEDES"
  | "CONFLICTS_WITH";

export interface TopologyEdge {
  sourceId: string;
  targetId: string;
  type: TopologyEdgeType;
  label?: string;
  verified: boolean;
}

export interface MemoryTopologyReport {
  schemaVersion: "1.0.0";
  generatedAt: string;
  activeWorkspaceId: string;
  activeProjectId: string;
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  summary: {
    totalWorkspaces: number;
    totalProjects: number;
    totalModules: number;
    totalDecisions: number;
    totalSubscriptions: number;
    activeAlertsCount: number;
    conflictsCount: number;
    overallHealth: "HEALTHY" | "DEGRADED" | "CORRUPTED";
  };
}

// =============================================================================
// G52: Automated Contract Reconciler, Cross-Project Consensus & Safe Git Hooks
// =============================================================================

export const CANONICAL_CONTRACT_SCHEMA_VERSION = "1.0.0";

export type ContractType = "OPENAPI" | "PROTOBUF" | "TYPESCRIPT_AST";

export type ChangeSeverity =
  | "COMPATIBLE"
  | "POTENTIALLY_BREAKING"
  | "BREAKING"
  | "UNKNOWN"
  | "UNSUPPORTED";

export interface ContractChange {
  contractId: string;
  changeType: string;
  severity: ChangeSeverity;
  path?: string;
  evidence: string;
  explanation: string;
  affectedSymbol?: string;
}

export interface TechnicalContract {
  contractId: string;
  ownerWorkspaceId: string;
  ownerProjectId: string;
  contractType: ContractType;
  version: string;
  relativePath: string;
  contentHash: string;
  knownDependencies: string[];
  relatedDecisionIds: string[];
  analyzedAt: string;
  compatibilityStatus: ChangeSeverity;
  metadata?: Record<string, unknown>;
}

export interface ContractComparisonResult {
  contractId: string;
  contractType: ContractType;
  overallSeverity: ChangeSeverity;
  changes: ContractChange[];
  analyzedAt: string;
  relatedDecisionIds: string[];
  affectedProjects: string[];
}

export interface ContractImpactReport {
  schemaVersion: "1.0.0";
  generatedAt: string;
  targetProjectId: string;
  targetWorkspaceId: string;
  inspectedContracts: TechnicalContract[];
  comparisonResults: ContractComparisonResult[];
  breakingChangesCount: number;
  potentiallyBreakingCount: number;
  compatibleCount: number;
  unknownCount: number;
  affectedFederatedDecisions: Array<{
    decisionId: string;
    title: string;
    status: string;
    conflictReason?: string;
  }>;
  affectedWorkspaces: string[];
  alertsGenerated: ArchitecturalAlert[];
}

export type ProposalStatus =
  | "DRAFT"
  | "OPEN"
  | "VOTING"
  | "APPROVED"
  | "REJECTED"
  | "EXPIRED"
  | "CANCELLED";

export type VotePosition = "APPROVE" | "REJECT" | "ABSTAIN";

export interface ConsensusVote {
  voteId: string;
  proposalId: string;
  participantId: string;
  participantWorkspaceId: string;
  participantProjectId: string;
  position: VotePosition;
  rationale: string;
  evidenceRef?: string;
  weight: number;
  timestamp: string;
  signature?: string;
}

export interface ConsensusVotingPolicy {
  policyId: string;
  quorumPercentage: number;
  approvalThresholdPercentage: number;
  participantWeights: Record<string, number>;
  defaultWeight: number;
  durationSeconds: number;
  allowAbstentions: boolean;
}

export interface ConsensusResolution {
  resolutionId: string;
  proposalId: string;
  outcome: "APPROVED" | "REJECTED" | "TIED" | "QUORUM_NOT_MET" | "EXPIRED";
  totalEligibleWeight: number;
  votedWeight: number;
  approveWeight: number;
  rejectWeight: number;
  abstainWeight: number;
  quorumMet: boolean;
  approvalThresholdMet: boolean;
  resolvedAt: string;
  promotedDecisionDraft?: Record<string, unknown>;
  details: string;
}

export interface ConsensusProposal {
  proposalId: string;
  title: string;
  description: string;
  targetConflictOrDecisionId: string;
  proposerWorkspaceId: string;
  proposerProjectId: string;
  proposerAgentId: string;
  status: ProposalStatus;
  policy: ConsensusVotingPolicy;
  eligibleParticipants: string[];
  votes: ConsensusVote[];
  createdAt: string;
  expiresAt: string;
  resolution?: ConsensusResolution;
}

export interface GitHookCheckResult {
  hookType: "pre-commit" | "post-merge";
  passed: boolean;
  blocked: boolean;
  dryRun: boolean;
  modifiedContracts: string[];
  impactReport?: ContractImpactReport;
  warnings: string[];
  errors: string[];
  recommendedActions: string[];
}

export interface CrossRepoMigrationStep {
  stepOrder: number;
  targetRepository: string;
  targetWorkspaceId: string;
  action: "UPDATE_CONTRACT" | "UPDATE_DEPENDENCY" | "MIGRATE_CALLS" | "RUN_VERIFICATION";
  contractId: string;
  description: string;
  preconditions: string[];
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  rollbackAction: string;
}

export interface CrossRepoMigrationPlan {
  planId: string;
  title: string;
  description: string;
  affectedContracts: string[];
  affectedRepositories: string[];
  steps: CrossRepoMigrationStep[];
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "EXECUTING" | "COMPLETED" | "ROLLED_BACK";
  createdAt: string;
  approvedBy?: string;
  requiresHumanAuthorization: boolean;
  validationStrategy: string;
  rollbackStrategy: string;
}

// =============================================================================
// G53: Agent-Assisted Operational Continuity, Holistic Memory Synthesis,
//      Optional Local Semantic Index & Sandbox Migration Execution
// =============================================================================

export const CANONICAL_CONTINUITY_SCHEMA_VERSION = "1.0.0";

export interface SynthesizedDecisionSummary {
  id: string;
  title: string;
  summary: string;
  status: string;
  sourceProjectId: string;
  sourceWorkspaceId?: string;
  validFrom: string;
  validUntil?: string;
  supersededBy?: string;
  supersedes?: string[];
  provenanceRef?: string;
}

export interface SynthesizedContractEvent {
  contractId: string;
  changeType: string;
  severity: ChangeSeverity;
  evidence: string;
  affectedSymbols?: string[];
}

export interface FederatedContinuitySynthesis {
  schemaVersion: "1.0.0";
  synthesisId: string;
  workspaceId: string;
  targetProjectId: string;
  generatedAt: string;
  asOfValidTime?: string;
  asOfSystemTime: string;
  lastCheckpointId?: string;
  eventsProcessedCount: number;
  activeDecisions: SynthesizedDecisionSummary[];
  supersededDecisions: Array<{
    id: string;
    title: string;
    supersededBy: string;
    supersededAt: string;
  }>;
  contractEvents: SynthesizedContractEvent[];
  openAlerts: ArchitecturalAlert[];
  pendingConsensusProposals: Array<{
    proposalId: string;
    title: string;
    status: ProposalStatus;
    targetDecisionId: string;
    votesCount: number;
  }>;
  activeMigrationPlans: Array<{
    planId: string;
    title: string;
    status: string;
    stepsCount: number;
    requiresHumanAuthorization: boolean;
  }>;
  recentMigrationExecutions: Array<{
    executionId: string;
    planId: string;
    status: MigrationExecutionStatus;
    rollbackVerified: boolean;
    executedAt: string;
  }>;
  unresolvedConflicts: string[];
  confidenceLevel: "HIGH" | "INCONCLUSIVE" | "LOW";
  tokenBudgetEstimate: number;
  explanations: Record<string, string>;
  incrementalState: {
    cursorSequence: number;
    sinceCheckpointId?: string;
    isFullReconstruction: boolean;
  };
}

export interface FederatedSemanticDocument {
  id: string;
  projectId: string;
  workspaceId: string;
  category: "DECISION" | "CONTRACT" | "ALERT" | "SYNTHESIS" | "MIGRATION";
  title: string;
  content: string;
  tags: string[];
  embedding?: number[];
  indexedAt: string;
  metadata?: Record<string, unknown>;
}

export interface FederatedSemanticQueryResult {
  document: FederatedSemanticDocument;
  lexicalScore: number;
  semanticScore: number;
  finalScore: number;
  isExactIdentifierHit: boolean;
  explanation: {
    bm25Score: number;
    cosineSimilarity: number;
    weights: { lexical: number; semantic: number };
    matchedTerms: string[];
  };
}

export type MigrationExecutionStatus =
  | "PREPARING"
  | "RUNNING"
  | "VALIDATING"
  | "SUCCEEDED"
  | "ROLLING_BACK"
  | "ROLLED_BACK"
  | "FAILED"
  | "REQUIRES_REVIEW";

export interface MigrationStepExecution {
  stepOrder: number;
  action: "UPDATE_CONTRACT" | "UPDATE_DEPENDENCY" | "MIGRATE_CALLS" | "RUN_VERIFICATION";
  targetRepo: string;
  contractId: string;
  description: string;
  success: boolean;
  error?: string;
  rollbackAction: string;
  evidence?: string;
}

export interface MigrationExecutionRecord {
  executionId: string;
  planId: string;
  planContentHash: string;
  sandboxPath: string;
  status: MigrationExecutionStatus;
  startedAt: string;
  completedAt?: string;
  executedSteps: MigrationStepExecution[];
  initialSnapshots: Record<string, string>;
  finalSnapshots: Record<string, string>;
  rollbackVerified: boolean;
  authorizationProof: {
    approvedBy: string;
    approvedAt: string;
    planHash: string;
  };
  diagnostics: string[];
}

// =============================================================================
// G54: Autonomous Collaborative Multiagent & Resilient Complex Workflow Orchestration
// =============================================================================

export const CANONICAL_ORCHESTRATION_SCHEMA_VERSION = "1.0.0";

export type AgentRole = "ARCHITECT" | "DEVELOPER" | "REVIEWER" | "SRE" | "COORDINATOR";

export type AgentAvailabilityStatus = "AVAILABLE" | "BUSY" | "DRAINING" | "OFFLINE";

export interface AgentRecord {
  agentId: string;
  workspaceId: string;
  role: AgentRole;
  capabilities: string[];
  constraints: string[];
  allowedTools: string[];
  policies: string[];
  operatingLimits: {
    maxConcurrentTasks?: number;
    maxTokensPerTask?: number;
    timeoutMs?: number;
  };
  availabilityStatus: AgentAvailabilityStatus;
  contractVersion: string;
  provenance: {
    registeredBy: string;
    registeredAt: string;
    trustLevel: "HIGH" | "MEDIUM" | "UNVERIFIED";
  };
  metadata?: Record<string, unknown>;
}

export type WorkflowTaskStatus =
  | "PENDING"
  | "READY"
  | "ASSIGNED"
  | "RUNNING"
  | "WAITING"
  | "SUCCEEDED"
  | "FAILED"
  | "RETRYING"
  | "CANCELLED"
  | "BLOCKED";

export interface WorkflowTask {
  taskId: string;
  goal: string;
  description: string;
  requiredRole: AgentRole;
  workspaceId: string;
  dependencies: string[];
  inputs: Record<string, unknown>;
  expectedOutputs: string[];
  acceptanceCriteria: string[];
  applicableInvariants: string[];
  operatingBudget?: {
    maxTokens?: number;
    maxWords?: number;
  };
  retryPolicy?: {
    maxRetries: number;
    backoffMs: number;
  };
  timeoutMs?: number;
  status: WorkflowTaskStatus;
  assignedAgentId?: string;
  retryCount: number;
  evidences: string[];
  outputs?: Record<string, unknown>;
  error?: string;
  startedAt?: string;
  completedAt?: string;
  blockedReason?: string;
}

export type InvariantScope = "WORKSPACE" | "PROJECT" | "CONTRACT" | "DECISION" | "WORKFLOW";

export type InvariantEvaluationResult = "PASS" | "FAIL" | "UNKNOWN" | "NOT_APPLICABLE";

export interface WorkflowInvariantDefinition {
  invariantId: string;
  scope: InvariantScope;
  targetEntityId: string;
  description: string;
  evaluationRule: string;
  requiredSources: string[];
}

export interface WorkflowInvariantEvaluation {
  invariantId: string;
  scope: InvariantScope;
  targetEntityId: string;
  result: InvariantEvaluationResult;
  evidence: string;
  evaluatedAt: string;
  evaluatedByAgentId: string;
  details?: Record<string, unknown>;
}

export interface WorkflowDefinition {
  workflowId: string;
  version: string;
  title: string;
  globalGoal: string;
  participatingWorkspaces: string[];
  eligibleAgents?: string[];
  tasks: WorkflowTask[];
  globalInvariants: WorkflowInvariantDefinition[];
  executionPolicies?: Record<string, unknown>;
  resourceLimits?: {
    maxTotalTokens?: number;
    maxDurationMs?: number;
  };
  completionConditions: string[];
  recoveryStrategy: "CHECKPOINT_RESUME" | "FAIL_FAST" | "RETRY_BRANCH";
}

export interface WorkflowExecutionPlan {
  planId: string;
  workflowId: string;
  topologicalOrder: string[];
  criticalPath: string[];
  deterministicHash: string;
  generatedAt: string;
}

export interface WorkflowExecutionMetrics {
  totalTasks: number;
  succeededTasks: number;
  failedTasks: number;
  retriedTasks: number;
  blockedTasks: number;
  invariantsPassed: number;
  invariantsFailed: number;
  invariantsUnknown: number;
  executionDurationMs: number;
  recoveredFromCheckpointCount: number;
  contextTokensConsumed: number;
}

export interface WorkflowExecutionState {
  executionId: string;
  workflowId: string;
  status: "PENDING" | "RUNNING" | "PAUSED" | "COMPLETED" | "FAILED" | "CANCELLED" | "RECOVERING";
  currentStep: number;
  completedTaskIds: string[];
  failedTaskIds: string[];
  blockedTaskIds: string[];
  activeTaskIds: string[];
  lastCheckpointId?: string;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  failureReason?: string;
  metrics: WorkflowExecutionMetrics;
  invariantEvaluations: WorkflowInvariantEvaluation[];
}

export type ConflictCriticality = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface ConflictRecord {
  conflictId: string;
  title: string;
  description: string;
  criticality: ConflictCriticality;
  category: "DEPENDENCY_DRIFT" | "CONTRACT_MISMATCH" | "SPEC_DIVERGENCE" | "SECURITY_POLICY";
  sourceWorkspaceId: string;
  targetWorkspaceId: string;
  affectedEntities: string[];
  proposedResolution?: string;
  status: "OPEN" | "RESOLVED_AUTO" | "REQUIRES_HUMAN" | "REJECTED";
  consensusProposalId?: string;
  resolutionAudit?: {
    resolvedAt: string;
    policyRule: string;
    rationale: string;
    rollbackPossible: boolean;
    evidence: string;
  };
}

export interface ResilienceEvent {
  eventId: string;
  timestamp: string;
  workspaceId: string;
  workflowId: string;
  executionId: string;
  eventType:
    | "WORKFLOW_STARTED"
    | "WORKFLOW_COMPLETED"
    | "TASK_ASSIGNED"
    | "TASK_COMPLETED"
    | "TASK_FAILED"
    | "TASK_RETRY"
    | "POLICY_BLOCKED"
    | "INVARIANT_EVALUATED"
    | "CHECKPOINT_SAVED"
    | "CHECKPOINT_RESTORED"
    | "NODE_INVALIDATED"
    | "CONFLICT_RESOLVED"
    | "WORKFLOW_ADAPTED"
    | "ADAPTATION_ROLLED_BACK";
  details: Record<string, unknown>;
}

// ============================================================================
// Hito G55: Autonomous Policy Synthesis, Causal Bottlenecks & Adaptive Workflow
// ============================================================================

export const CANONICAL_POLICY_SYNTHESIS_SCHEMA_VERSION = "1.0.0";
export const CANONICAL_BOTTLENECK_SCHEMA_VERSION = "1.0.0";
export const CANONICAL_ADAPTIVE_WORKFLOW_SCHEMA_VERSION = "1.0.0";

export type PolicyProposalScope = "LOCAL" | "PROJECT" | "TEAM" | "GLOBAL";

export type PolicyProposalGovernanceStatus =
  | "PROPOSED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export interface PolicyProposalEvidenceSource {
  sourceType: "CONSENSUS_PROPOSAL" | "CONFLICT_RESOLUTION" | "RESILIENCE_EVENT" | "AUDIT_RECORD";
  sourceId: string;
  timestamp: string;
  summary: string;
}

export interface PolicyProposalRecord {
  proposalId: string;
  version: string;
  schemaVersion: string;
  scope: PolicyProposalScope;
  workspaceId?: string;
  targetCategory: string; // e.g. "DEPENDENCY_DRIFT", "CONTRACT_MISMATCH", "COMMIT_CONVENTION", "SECURITY_POLICY"
  proposedRule: string;
  evidenceSources: PolicyProposalEvidenceSource[];
  observationCount: number;
  confidenceScore: number; // [0.0 .. 1.0]
  exceptionsDetected: number;
  contradictionsDetected: number;
  rationale: string;
  governanceStatus: PolicyProposalGovernanceStatus;
  createdAt: string;
  updatedAt: string;
  supersededBy?: string;
  activePolicyReference?: string;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type RiskEvaluationType = "OBSERVED" | "INFERRED" | "UNKNOWN";

export interface BottleneckEntityRisk {
  entityId: string; // taskId, agentId, invariantId, contractId, workspaceId
  entityType: "TASK" | "AGENT" | "INVARIANT" | "CONTRACT" | "WORKSPACE";
  riskLevel: RiskLevel;
  riskEvaluationType: RiskEvaluationType;
  failureRate: number;
  saturationScore: number; // [0.0 .. 1.0]
  avgBlockDurationMs: number;
  retryCount: number;
  causalExplanation: string;
  evidenceReferences: string[];
  recommendedMitigation: string;
}

export interface BottleneckAnalysisReport {
  analysisId: string;
  schemaVersion: string;
  timestamp: string;
  workflowId?: string;
  workspaceId?: string;
  overallRiskLevel: RiskLevel;
  identifiedBottlenecks: BottleneckEntityRisk[];
  observedRiskCount: number;
  inferredRiskCount: number;
  unknownRiskCount: number;
  criticalPathTasks: string[];
  totalEvaluatedEntities: number;
  deterministicSignature: string;
}

export type AdaptiveWorkflowMode = "OBSERVE" | "RECOMMEND" | "GOVERNED_ADAPT";

export interface TaskReallocationProposal {
  taskId: string;
  taskTitle: string;
  fromAgentId: string;
  toAgentId: string;
  targetWorkspaceId?: string;
  reason: string;
  estimatedBenefit: string;
  isHighRisk: boolean;
}

export interface BudgetAdjustmentProposal {
  taskId: string;
  agentId: string;
  oldContextTokens: number;
  newContextTokens: number;
  reason: string;
  isWithinPolicyBounds: boolean;
}

export interface WorkflowAdaptationRecord {
  adaptationId: string;
  schemaVersion: string;
  executionId: string;
  workflowId: string;
  mode: AdaptiveWorkflowMode;
  timestamp: string;
  status: "PROPOSED" | "APPLIED" | "REJECTED" | "ROLLED_BACK";
  proposedReallocations: TaskReallocationProposal[];
  adjustedBudgets: BudgetAdjustmentProposal[];
  planComparison: {
    originalAssignments: Record<string, string>; // taskId -> agentId
    adaptedAssignments: Record<string, string>;
    originalBudgets: Record<string, number>; // taskId -> contextTokens
    adaptedBudgets: Record<string, number>;
    explanation: string;
  };
  requiresHumanApproval: boolean;
  governanceApproval?: {
    approvedBy: string;
    approvedAt: string;
    rationale: string;
  };
  rollbackSnapshot?: {
    assignments: Record<string, string>;
    budgets: Record<string, number>;
    createdAt: string;
  };
  auditTrail: {
    rationale: string;
    evidenceReferences: string[];
    rollbackAvailable: boolean;
    verified: boolean;
  };
}

// ============================================================================
// Hito G56: Holistic Autonomous Governance, Threshold Consensus & Lineage
// ============================================================================

export const CANONICAL_POLICY_PROMOTION_SCHEMA_VERSION = "1.0.0";
export const CANONICAL_THRESHOLD_CONSENSUS_SCHEMA_VERSION = "1.0.0";
export const CANONICAL_POLICY_LINEAGE_SCHEMA_VERSION = "1.0.0";
export const CANONICAL_POLICY_DRIFT_SCHEMA_VERSION = "1.0.0";

export type PromotionDossierStatus =
  | "DRAFT"
  | "PENDING_CONSENSUS"
  | "APPROVED"
  | "REJECTED"
  | "EXPIRED"
  | "SUPERSEDED"
  | "REVOKED"
  | "REQUIRES_HUMAN";

export interface ConsensusParticipant {
  workspaceId: string;
  participantId: string;
  role: "ARCHITECT" | "LEAD" | "SECURITY" | "ADMIN" | "OPERATOR";
  publicKeyPem: string;
  votingWeight: number;
  trustedScopes: PolicyScope[];
}

export interface ConsensusQuorumPolicy {
  policyId: string;
  eligibleParticipants: string[]; // participantIds
  minApprovals: number;
  approvalThresholdPercentage: number; // e.g. 66 (%)
  quorumPercentage: number; // e.g. 50 (%)
  durationSeconds: number;
  allowAbstentions: boolean;
}

export interface IndividualParticipantVote {
  voteId: string;
  consensusProcessId: string;
  participantId: string;
  workspaceId: string;
  publicKeyPem: string;
  position: "APPROVE" | "REJECT" | "ABSTAIN";
  canonicalProposalHash: string;
  timestamp: string;
  signatureBase64: string; // Ed25519 signature over canonical proposal hash + vote details
  rationale?: string;
}

export interface CompositeConsensusCertificate {
  certificateId: string; // "cert-<hash>"
  schemaVersion: string;
  dossierId: string;
  proposalId: string;
  canonicalProposalHash: string;
  quorumPolicy: ConsensusQuorumPolicy;
  signatures: IndividualParticipantVote[];
  totalEligibleWeight: number;
  votedWeight: number;
  approvedWeight: number;
  rejectedWeight: number;
  abstainedWeight: number;
  quorumMet: boolean;
  thresholdMet: boolean;
  certifiedAt: string;
  certificateDigest: string; // sha256 of canonical certificate content
}

export interface PolicyPromotionDossier {
  dossierId: string; // "dossier-<hash>"
  schemaVersion: string;
  proposalId: string;
  sourceScope: PolicyProposalScope;
  targetScope: PolicyScope; // GLOBAL, TEAM, PROJECT, LOCAL
  targetCategory: string;
  proposedRule: string;
  originatingWorkspaceId: string;
  originatingAgentId: string;
  canonicalProposalHash: string; // sha256 of canonical proposal data
  evidenceHashes: string[]; // sha256 of evidence items
  createdAt: string;
  updatedAt: string;
  status: PromotionDossierStatus;
  participatingWorkspaces: string[];
  quorumPolicy: ConsensusQuorumPolicy;
  consensusProcessId?: string;
  promotedPolicyId?: string;
  promotedPolicyVersion?: string;
  certificateId?: string;
  rejectionReason?: string;
  auditTrail: Array<{
    transition: string;
    fromStatus: PromotionDossierStatus;
    toStatus: PromotionDossierStatus;
    timestamp: string;
    actorId: string;
    rationale: string;
  }>;
}

export interface PolicyLedgerBlock {
  blockHeight: number;
  schemaVersion: string;
  blockHash: string; // sha256 of canonical block payload (excluding blockHash itself)
  previousBlockHash: string; // "GENESIS_BLOCK" for height 0
  policyId: string;
  version: string; // semver "1.0.0", "1.1.0", etc.
  scope: PolicyScope;
  canonicalContentHash: string; // sha256 of PolicyDocument content
  policyDocument: EvocaraPolicyDocument; // Fully signed/promoted policy document
  proposalId: string;
  dossierId: string;
  consensusCertificate: CompositeConsensusCertificate;
  participatingWorkspaces: string[];
  promotedBy: string;
  timestamp: string;
  status: "ACTIVE" | "SUPERSEDED" | "REVOKED";
  supersededBy?: string;
  revocationAudit?: {
    revokedAt: string;
    revokedBy: string;
    reason: string;
    revocationCertificateId?: string;
  };
}

export interface LineageVerificationResult {
  valid: boolean;
  totalBlocks: number;
  latestHeight: number;
  latestBlockHash: string;
  brokenLinkIndex?: number;
  forksDetected: Array<{
    blockHeight: number;
    competingBlocks: string[];
  }>;
  errors: string[];
}

export type DriftSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type DriftComplianceStatus = "COMPLIANT" | "DRIFT_DETECTED" | "UNKNOWN" | "REQUIRES_REVIEW";

export interface DriftFinding {
  findingId: string;
  policyId: string;
  policyVersion: string;
  workspaceId: string;
  affectedEntityId: string;
  entityType: "TASK" | "AGENT" | "WORKFLOW" | "CONTRACT" | "LINEAGE";
  violatedRule: string;
  complianceStatus: DriftComplianceStatus;
  severity: DriftSeverity;
  evidence: string;
  detectedAt: string;
  recommendedRemediation: {
    actionType: "ROLLBACK_ADAPTATION" | "REASSIGN_AGENT" | "UPDATE_POLICY" | "HUMAN_ESCALATION";
    description: string;
    isAutomatedSafe: boolean;
    targetId?: string;
  };
}

export interface PolicyDriftAuditReport {
  auditId: string;
  schemaVersion: string;
  timestamp: string;
  workspaceId: string;
  overallStatus: DriftComplianceStatus;
  evaluatedPoliciesCount: number;
  evaluatedWorkflowsCount: number;
  evaluatedAgentsCount: number;
  findings: DriftFinding[];
  compliantCount: number;
  driftCount: number;
  unknownCount: number;
  requiresReviewCount: number;
  deterministicSignature: string;
}








