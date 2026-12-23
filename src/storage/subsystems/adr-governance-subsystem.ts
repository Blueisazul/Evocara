import * as fs from "fs";
import * as path from "path";
import { ADRRecord, ADRVote } from "../types";
import { ADRGovernance } from "../domains/adr-governance";
import { validateDomainId, assertSecureFileName } from "../core/path-security";

/**
 * ADR Governance Subsystem Dependencies Contract (WO-EVO-02)
 * Explicit, typed, decoupled contract defining all state, lock, persistence, and event services
 * required by the ADR Core domain.
 */
export interface IADRSubsystemDependencies {
  /** Physical directory path where ADR markdown files reside (.openmemory/adrs) */
  adrsDir: string;

  /** Validates session ownership fail-closed */
  validateSessionOwnership: (agentId: string, sessionId: string, operationName: string) => void;

  /** Ensures storage structure and directories exist on disk */
  ensureStorageStructure?: () => void;

  /** Executes an operation within state transaction lock */
  withStateLock: <T>(operation: () => T, agentId?: string) => T;

  /** Acquires an advisory lock for a resourceKey */
  tryAcquireLock: (resourceKey: string, agentId: string, ttlMs?: number) => boolean;

  /** Releases an advisory lock for a resourceKey */
  releaseLock: (resourceKey: string, agentId: string) => boolean;

  /** Writes a file atomically to prevent corruption on crash */
  atomicWriteFileSync: (targetPath: string, content: string) => void;

  /** Structured event logger */
  logEvent: (
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string
  ) => void;

  /** Filesystem read operations (optional override for testing, defaults to node:fs) */
  existsSync?: (path: string) => boolean;
  readFileSync?: (path: string, encoding: "utf-8") => string;
  readdirSync?: (path: string) => string[];

  /** Pure domain governance logic for ADRs */
  adrGovernance?: ADRGovernance;
}

/**
 * ADRGovernanceSubsystem (WO-EVO-02)
 * Encapsulates the ADR Core domain (lifecycle, atomic persistence, markdown formatting,
 * multi-agent voting, consensus evaluation, and event emission) with explicit dependency injection.
 */
export class ADRGovernanceSubsystem {
  private adrsDir: string;
  private validateSessionOwnership: (agentId: string, sessionId: string, operationName: string) => void;
  private ensureStorageStructure: () => void;
  private withStateLock: <T>(operation: () => T, agentId?: string) => T;
  private tryAcquireLock: (resourceKey: string, agentId: string, ttlMs?: number) => boolean;
  private releaseLock: (resourceKey: string, agentId: string) => boolean;
  private atomicWriteFileSync: (targetPath: string, content: string) => void;
  private logEvent: (
    eventType: string,
    payload: Record<string, unknown>,
    agentId?: string,
    sessionId?: string
  ) => void;
  private existsSync: (path: string) => boolean;
  private readFileSync: (path: string, encoding: "utf-8") => string;
  private readdirSync: (path: string) => string[];
  private adrGovernance: ADRGovernance;

  constructor(deps: IADRSubsystemDependencies) {
    this.adrsDir = deps.adrsDir;
    this.validateSessionOwnership = deps.validateSessionOwnership;
    this.ensureStorageStructure = deps.ensureStorageStructure || (() => {});
    this.withStateLock = deps.withStateLock;
    this.tryAcquireLock = deps.tryAcquireLock;
    this.releaseLock = deps.releaseLock;
    this.atomicWriteFileSync = deps.atomicWriteFileSync;
    this.logEvent = deps.logEvent;
    this.existsSync = deps.existsSync || fs.existsSync;
    this.readFileSync = deps.readFileSync || ((p: string, enc: "utf-8") => fs.readFileSync(p, enc));
    this.readdirSync = deps.readdirSync || ((p: string) => fs.readdirSync(p) as string[]);
    this.adrGovernance = deps.adrGovernance || new ADRGovernance();
  }

  /**
   * Internal ADR Writer (F3.4 & F12.6)
   * Writes formatted Markdown ADR file with embedded JSON metadata block.
   */
  private internalSaveADR(adr: Omit<ADRRecord, "id"> & { id?: string }): ADRRecord {
    this.ensureStorageStructure();

    let id = adr.id;
    if (!id) {
      const existing = this.listADRs();
      const existingIds = existing.map((a) => a.id);
      id = this.adrGovernance.generateNextId(existingIds);
    } else if (!id.startsWith("ADR-")) {
      id = `ADR-${id.padStart(3, "0")}`;
    }

    const cleanSection = (text: string) => text.replace(/<!-- ADRData:[\s\S]*?-->/g, "").trim();
    const defaultStatus = adr.votes && adr.votes.length > 0 ? "IN_REVIEW" : "PROPOSED";

    const record: ADRRecord = {
      id,
      title: adr.title,
      status: adr.status || defaultStatus,
      date: adr.date || new Date().toISOString().split("T")[0],
      context: cleanSection(adr.context),
      decision: cleanSection(adr.decision),
      consequences: adr.consequences ? cleanSection(adr.consequences) : undefined,
      proposedByAgentId: adr.proposedByAgentId,
      requiredVotes: adr.requiredVotes !== undefined && adr.requiredVotes > 0 ? adr.requiredVotes : 2,
      votes: adr.votes || [],
    };

    const markdown = this.adrGovernance.formatADRMarkdown(record);
    const filePath = assertSecureFileName(this.adrsDir, `${record.id}.md`);
    this.atomicWriteFileSync(filePath, markdown);

    return record;
  }

  /**
   * Parse ADR Markdown file into ADRRecord structure
   */
  public parseADRMarkdown(content: string, filename: string): ADRRecord {
    return this.adrGovernance.parseADRMarkdown(content, filename);
  }

  /**
   * Create or update an Architecture Decision Record (ADR) atomically with mandatory session ownership authorization (F3.4 & F12.6)
   */
  public saveADR(
    adr: Omit<ADRRecord, "id"> & { id?: string },
    agentId: string,
    sessionId: string
  ): ADRRecord {
    this.validateSessionOwnership(agentId, sessionId, "saveADR");
    this.adrGovernance.validateDirectStatusMutation(adr.status);

    return this.withStateLock(() => {
      const adrData = { ...adr, proposedByAgentId: adr.proposedByAgentId || agentId };
      const saved = this.internalSaveADR(adrData);
      this.logEvent("adr.saved", { adrId: saved.id, title: saved.title, status: saved.status, agentId, sessionId }, agentId, sessionId);
      return saved;
    }, agentId);
  }

  /**
   * Evaluate multi-agent ADR voting consensus deterministically (F9.2)
   */
  public evaluateADRConsensus(adr: ADRRecord): ADRRecord["status"] {
    return this.adrGovernance.evaluateConsensus(adr);
  }

  /**
   * Cast vote on ADR with advisory locking and consensus re-evaluation under mandatory session authorization (F9.2 & F12.6)
   */
  public voteADR(
    adrId: string,
    agentId: string,
    sessionId: string,
    decision: "APPROVE" | "REJECT",
    rationale?: string
  ): ADRRecord {
    this.validateSessionOwnership(agentId, sessionId, "voteADR");

    const normalizedId = adrId.startsWith("ADR-") ? adrId : `ADR-${adrId.padStart(3, "0")}`;
    const resourceKey = `adr_${normalizedId}`;

    const lockAcquired = this.tryAcquireLock(resourceKey, agentId, 5000);
    if (!lockAcquired) {
      throw new Error(`Lock contention: Could not acquire lock for resource '${resourceKey}'`);
    }

    try {
      return this.withStateLock(() => {
        const adr = this.getADR(normalizedId);
        if (!adr) {
          throw new Error(`ADR with id '${normalizedId}' not found`);
        }

        const timestamp = new Date().toISOString();
        const newVote: ADRVote = {
          agentId,
          sessionId,
          decision,
          timestamp,
          rationale: rationale || undefined,
        };

        const { updatedADR, newStatus } = this.adrGovernance.applyVote(adr, newVote);
        const saved = this.internalSaveADR(updatedADR);

        this.logEvent(
          "adr.voted",
          {
            adrId: normalizedId,
            agentId,
            sessionId,
            decision,
            rationale: rationale || null,
            newStatus: saved.status,
          },
          agentId,
          sessionId
        );

        return saved;
      }, agentId);
    } finally {
      this.releaseLock(resourceKey, agentId);
    }
  }

  /**
   * Index and list all ADR records sorted by ID (F3.4-002)
   */
  public listADRs(): ADRRecord[] {
    this.ensureStorageStructure();
    if (!this.existsSync(this.adrsDir)) {
      return [];
    }
    const files = this.readdirSync(this.adrsDir).filter((f: string) => f.endsWith(".md"));
    const records: ADRRecord[] = [];
    for (const file of files) {
      try {
        const raw = this.readFileSync(path.join(this.adrsDir, file), "utf-8");
        records.push(this.adrGovernance.parseADRMarkdown(raw, file));
      } catch (err) {
        console.warn(`[OpenMemory Storage] Failed to parse ADR file ${file}:`, err);
      }
    }
    return records.sort((a, b) => a.id.localeCompare(b.id));
  }

  /**
   * Get single ADR record by ID (F3.4-003)
   */
  public getADR(id: string): ADRRecord | null {
    this.ensureStorageStructure();
    const normalizedId = validateDomainId(id, "adr");
    const filePath = assertSecureFileName(this.adrsDir, `${normalizedId}.md`);
    if (!this.existsSync(filePath)) {
      return null;
    }
    try {
      const raw = this.readFileSync(filePath, "utf-8");
      return this.adrGovernance.parseADRMarkdown(raw, `${normalizedId}.md`);
    } catch (err) {
      return null;
    }
  }

  /**
   * Read-only helper for ADRRecords (Never creates directories or files on disk)
   */
  public listADRsReadOnly(): ADRRecord[] {
    if (!this.existsSync(this.adrsDir)) return [];
    const records: ADRRecord[] = [];
    try {
      const files = this.readdirSync(this.adrsDir).filter((f: string) => f.endsWith(".md"));
      for (const file of files) {
        try {
          const raw = this.readFileSync(path.join(this.adrsDir, file), "utf-8");
          records.push(this.adrGovernance.parseADRMarkdown(raw, file));
        } catch (_) {}
      }
    } catch (_) {}
    return records.sort((a, b) => a.id.localeCompare(b.id));
  }
}

