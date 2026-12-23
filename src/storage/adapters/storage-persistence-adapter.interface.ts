import {
  ResearchRecord,
  ResearchFilter,
  KnowledgeItem,
  KnowledgeRelation,
  ADRRecord,
  ADRVote,
  SessionRecord,
  AgentTask,
} from "../types";

export interface EventLogRecord {
  id?: number | string;
  eventType: string;
  agentId: string;
  sessionId?: string;
  timestamp: string;
  payload: Record<string, any>;
}

export interface StorageStats {
  backend: "sqlite" | "json";
  researchCount: number;
  knowledgeCount: number;
  relationCount: number;
  adrCount: number;
  sessionCount: number;
  taskCount: number;
  eventCount: number;
  dbSizeBytes: number;
}

export interface IStoragePersistenceAdapter {
  readonly backendName: "sqlite" | "json";

  initialize(): void;
  close(): void;
  isOpen(): boolean;

  // Transaccionalidad
  beginTransaction(): void;
  commitTransaction(): void;
  rollbackTransaction(): void;
  withTransaction<T>(operation: () => T): T;
  withTransactionAsync?<T>(operation: () => Promise<T>): Promise<T>;

  // Dominio Research
  saveResearch(record: ResearchRecord): void;
  saveResearchAsync?(record: ResearchRecord): Promise<void>;
  getResearch(id: string): ResearchRecord | null;
  getResearchAsync?(id: string): Promise<ResearchRecord | null>;
  listResearches(filter?: ResearchFilter): ResearchRecord[];
  listResearchesAsync?(filter?: ResearchFilter): Promise<ResearchRecord[]>;
  deleteResearch(id: string): boolean;
  deleteResearchAsync?(id: string): Promise<boolean>;

  // Dominio Knowledge Items
  saveKnowledgeItem(item: KnowledgeItem, researchId?: string): void;
  saveKnowledgeItemAsync?(item: KnowledgeItem, researchId?: string): Promise<void>;
  getKnowledgeItem(id: string): KnowledgeItem | null;
  getKnowledgeItemAsync?(id: string): Promise<KnowledgeItem | null>;
  listKnowledgeItems(researchId?: string): KnowledgeItem[];
  listKnowledgeItemsAsync?(researchId?: string): Promise<KnowledgeItem[]>;
  deleteKnowledgeItem(id: string): boolean;
  deleteKnowledgeItemAsync?(id: string): Promise<boolean>;

  // Dominio Knowledge Relations
  saveKnowledgeRelation(relation: KnowledgeRelation): void;
  saveKnowledgeRelationAsync?(relation: KnowledgeRelation): Promise<void>;
  listKnowledgeRelations(sourceId?: string, targetId?: string): KnowledgeRelation[];
  listKnowledgeRelationsAsync?(sourceId?: string, targetId?: string): Promise<KnowledgeRelation[]>;
  deleteKnowledgeRelation(id: string): boolean;
  deleteKnowledgeRelationAsync?(id: string): Promise<boolean>;

  // Dominio ADR Core & Gobernanza
  saveADR(record: ADRRecord): void;
  saveADRAsync?(record: ADRRecord): Promise<void>;
  getADR(id: string): ADRRecord | null;
  getADRAsync?(id: string): Promise<ADRRecord | null>;
  listADRs(): ADRRecord[];
  listADRsAsync?(): Promise<ADRRecord[]>;
  deleteADR(id: string): boolean;
  deleteADRAsync?(id: string): Promise<boolean>;
  saveADRVote(adrId: string, vote: ADRVote): void;
  saveADRVoteAsync?(adrId: string, vote: ADRVote): Promise<void>;
  getADRVotes(adrId: string): ADRVote[];
  getADRVotesAsync?(adrId: string): Promise<ADRVote[]>;

  // Dominio Sesiones
  saveSession(session: SessionRecord): void;
  saveSessionAsync?(session: SessionRecord): Promise<void>;
  getSession(id: string): SessionRecord | null;
  getSessionAsync?(id: string): Promise<SessionRecord | null>;
  listSessions(): SessionRecord[];
  listSessionsAsync?(): Promise<SessionRecord[]>;
  deleteSession(id: string): boolean;
  deleteSessionAsync?(id: string): Promise<boolean>;

  // Dominio Tareas
  saveTask(task: AgentTask): void;
  saveTaskAsync?(task: AgentTask): Promise<void>;
  getTask(id: string): AgentTask | null;
  getTaskAsync?(id: string): Promise<AgentTask | null>;
  listTasks(sessionId?: string): AgentTask[];
  listTasksAsync?(sessionId?: string): Promise<AgentTask[]>;
  deleteTask(id: string): boolean;
  deleteTaskAsync?(id: string): Promise<boolean>;

  // Auditoría y Registro de Eventos
  logEvent(event: EventLogRecord): void;
  logEventAsync?(event: EventLogRecord): Promise<void>;
  queryEvents(filter?: { eventType?: string; agentId?: string; sessionId?: string; limit?: number }): EventLogRecord[];
  queryEventsAsync?(filter?: { eventType?: string; agentId?: string; sessionId?: string; limit?: number }): Promise<EventLogRecord[]>;

  // Metadatos y Configuración (Key-Value)
  getMetadata(key: string): string | null;
  setMetadata(key: string, value: string): void;
  deleteMetadata(key: string): boolean;

  // Diagnóstico y Mantenimiento
  vacuum(): void;
  integrityCheck(): { ok: boolean; details?: string[] };
  getStats(): StorageStats;
  walCheckpoint?(mode?: "PASSIVE" | "FULL" | "RESTART" | "TRUNCATE"): void;
}
