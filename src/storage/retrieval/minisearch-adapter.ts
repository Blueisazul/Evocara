import MiniSearch, { SearchOptions, Options as MiniSearchOptions } from "minisearch";
import { KnowledgeItem, KnowledgeLifecycleState } from "../types";
import { BM25_STOPWORDS, stemWord } from "./bm25";

export interface EvocaraSearchDocument {
  id: string;
  title: string;
  tags: string;
  classification: string;
  content: string;
  topic?: string;
  researchId?: string;
  lifecycleState: string;
  timestamp: string;
  _rawItem: KnowledgeItem;
}

export interface MiniSearchRetrievalOptions {
  fuzzy?: boolean | ((term: string) => boolean | number);
  prefix?: boolean | ((term: string) => boolean);
  boost?: Record<string, number>;
  minScore?: number;
  limit?: number;
  category?: string;
  includeObsolete?: boolean;
}

export interface MiniSearchResultMatch {
  item: KnowledgeItem;
  researchId?: string;
  topic?: string;
  score: number;
  rawScore: number;
  terms: string[];
  match: Record<string, string[]>;
}

/**
 * Levenshtein distance calculation for controlled fuzzy matching (typo tolerance)
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Modern High-Performance MiniSearch Retrieval Adapter (WO-EVO-03)
 *
 * Implements an in-memory inverted index using MiniSearch's radix-tree data structure,
 * configuring explicit field boosts, tokenization, stemming, typo tolerance and
 * TMS lifecycle state multiplier weighting for Evocara KnowledgeItems.
 */
export class MiniSearchRetrievalAdapter {
  private miniSearch: MiniSearch<EvocaraSearchDocument>;
  private readonly miniSearchOptions: MiniSearchOptions<EvocaraSearchDocument>;
  private readonly itemMap: Map<string, KnowledgeItem> = new Map();
  private readonly metaMap: Map<string, { researchId?: string; topic?: string }> = new Map();

  constructor(customOptions?: Partial<MiniSearchOptions<EvocaraSearchDocument>>) {
    this.miniSearchOptions = {
      idField: "id",
      fields: ["title", "tags", "classification", "content", "topic"],
      storeFields: ["id", "researchId", "topic", "lifecycleState", "timestamp"],
      searchOptions: {
        boost: {
          title: 3.5,
          tags: 2.5,
          classification: 2.0,
          content: 1.2,
          topic: 0.5,
        },
        fuzzy: (term: string) => (term.length >= 4 ? 0.2 : false),
        prefix: (term: string) => term.length >= 4,
        combineWith: "OR",
      },
      tokenize: (text: string) => {
        if (!text || typeof text !== "string") return [];
        const normalized = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        return normalized
          .replace(/[^a-z0-9_-]/g, " ")
          .split(/\s+/)
          .filter((t) => t.length > 1 && !BM25_STOPWORDS.has(t));
      },
      processTerm: (term: string) => stemWord(term),
      ...customOptions,
    };
    this.miniSearch = new MiniSearch<EvocaraSearchDocument>(this.miniSearchOptions);
  }

  /**
   * Serializes current in-memory index state into a portable JSON blob.
   */
  public exportIndexBlob(): string {
    return JSON.stringify({
      version: 1,
      timestamp: new Date().toISOString(),
      index: this.miniSearch.toJSON(),
      items: Array.from(this.itemMap.values()),
      metas: Array.from(this.metaMap.entries()),
    });
  }

  /**
   * Hydrates in-memory index state from a serialized JSON blob (fast cold-start).
   */
  public importIndexBlob(blob: string): boolean {
    try {
      const data = JSON.parse(blob);
      if (!data || !data.index || !Array.isArray(data.items)) return false;
      this.miniSearch = MiniSearch.loadJSON(JSON.stringify(data.index), this.miniSearchOptions);
      this.itemMap.clear();
      for (const it of data.items) {
        this.itemMap.set(it.id, it);
      }
      this.metaMap.clear();
      if (Array.isArray(data.metas)) {
        for (const [id, meta] of data.metas) {
          this.metaMap.set(id, meta);
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Transforms a KnowledgeItem into an indexed EvocaraSearchDocument.
   */
  private toDocument(
    item: KnowledgeItem,
    researchId?: string,
    topic?: string
  ): EvocaraSearchDocument {
    return {
      id: item.id,
      title: item.title || "",
      tags: Array.isArray(item.tags) ? item.tags.join(" ") : "",
      classification: item.classification || "",
      content: item.content || "",
      topic: topic || "",
      researchId: researchId || "",
      lifecycleState: item.lifecycleState || "LEGACY_UNEVALUATED",
      timestamp: item.provenance?.timestamp || "",
      _rawItem: item,
    };
  }

  /**
   * Index an array of KnowledgeItems.
   */
  public indexItems(
    items: Array<KnowledgeItem & { researchId?: string; topic?: string }>
  ): void {
    const docs: EvocaraSearchDocument[] = [];
    for (const it of items) {
      this.itemMap.set(it.id, it);
      this.metaMap.set(it.id, { researchId: it.researchId, topic: it.topic });
      docs.push(this.toDocument(it, it.researchId, it.topic));
    }
    this.miniSearch.removeAll();
    this.miniSearch.addAll(docs);
  }

  /**
   * Add or update a single item in the index.
   */
  public addOrUpdateItem(item: KnowledgeItem, researchId?: string, topic?: string): void {
    if (this.miniSearch.has(item.id)) {
      this.miniSearch.discard(item.id);
    }
    this.itemMap.set(item.id, item);
    this.metaMap.set(item.id, { researchId, topic });
    this.miniSearch.add(this.toDocument(item, researchId, topic));
  }

  /**
   * Remove an item from the index.
   */
  public removeItem(id: string): void {
    if (this.miniSearch.has(id)) {
      this.miniSearch.discard(id);
    }
    this.itemMap.delete(id);
    this.metaMap.delete(id);
  }

  /**
   * Clears the index.
   */
  public clear(): void {
    this.miniSearch.removeAll();
    this.itemMap.clear();
    this.metaMap.clear();
  }

  /**
   * Return number of indexed documents.
   */
  public get documentCount(): number {
    return this.miniSearch.documentCount;
  }

  /**
   * Executes full-text search with fuzzy typo tolerance, exact phrase boost,
   * TMS lifecycle multipliers, and deterministic tie-breaking.
   */
  public search(query: string, options?: MiniSearchRetrievalOptions): MiniSearchResultMatch[] {
    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return [];
    }

    const cleanRaw = query.toLowerCase().trim();
    const isExplicitHistorical = /\b(superseded|historical|deprecated|legacy|rejected|obsolete|prior|past proposals)\b/i.test(cleanRaw);

    const searchOptions: SearchOptions = {
      boost: options?.boost || {
        title: 3.5,
        tags: 2.5,
        classification: 2.0,
        content: 1.2,
        topic: 0.5,
      },
      fuzzy: options?.fuzzy !== undefined ? options.fuzzy : ((term: string) => (term.length >= 4 ? 0.2 : false)),
      prefix: options?.prefix !== undefined ? options.prefix : ((term: string) => term.length >= 4),
      combineWith: "OR",
    };

    const rawResults = this.miniSearch.search(query, searchOptions);
    const results: MiniSearchResultMatch[] = [];

    for (const r of rawResults) {
      const item = this.itemMap.get(r.id);
      if (!item) continue;

      const meta = this.metaMap.get(r.id);
      const state = item.lifecycleState || "LEGACY_UNEVALUATED";

      // Obsolete check
      const isObsolete = state === "SUPERSEDED" || state === "DEPRECATED";
      if (options?.includeObsolete === false && isObsolete) {
        continue;
      }

      let score = r.score;

      // Exact phrase match bonus
      if (cleanRaw.length > 3) {
        if (item.title && item.title.toLowerCase().includes(cleanRaw)) {
          score *= 1.8;
        } else if (item.content && item.content.toLowerCase().includes(cleanRaw)) {
          score *= 1.3;
        }
      }

      // TMS Lifecycle State Multipliers
      let stateMultiplier = 1.0;
      if (state === "ACCEPTED") stateMultiplier = isExplicitHistorical ? 0.90 : 1.35;
      else if (state === "VALIDATED") stateMultiplier = isExplicitHistorical ? 0.90 : 1.15;
      else if ((state as string) === "PROPOSED") stateMultiplier = isExplicitHistorical ? 1.10 : 0.15;
      else if ((state as string) === "DRAFT") stateMultiplier = isExplicitHistorical ? 0.50 : 0.01;
      else if (state === "CREATED") stateMultiplier = 0.40;
      else if (state === "DEPRECATED") stateMultiplier = isExplicitHistorical ? 1.25 : 0.10;
      else if (state === "SUPERSEDED") stateMultiplier = isExplicitHistorical ? 1.30 : 0.02;

      score *= stateMultiplier;

      // Category alignment bonus
      if (options?.category && cleanRaw) {
        const cat = options.category;
        if (cat === "ARCHITECTURE" && (cleanRaw.includes("architecture") || cleanRaw.includes("adr") || cleanRaw.includes("schema") || cleanRaw.includes("persist") || cleanRaw.includes("storage"))) {
          score *= 1.20;
        } else if (cat === "QA" && (cleanRaw.includes("test") || cleanRaw.includes("bench") || cleanRaw.includes("latency") || cleanRaw.includes("pass"))) {
          score *= 1.20;
        } else if (cat === "REQUIREMENTS" && (cleanRaw.includes("requirement") || cleanRaw.includes("rule") || cleanRaw.includes("alert") || cleanRaw.includes("threshold"))) {
          score *= 1.20;
        }
      }

      const finalScore = Math.round(score * 100) / 100;
      if (options?.minScore !== undefined && finalScore < options.minScore) {
        continue;
      }

      results.push({
        item,
        researchId: meta?.researchId,
        topic: meta?.topic,
        score: finalScore,
        rawScore: Math.round(r.score * 1000) / 1000,
        terms: r.terms,
        match: r.match,
      });
    }

    // Deterministic tie-breaking
    results.sort((a, b) => {
      const scoreDiff = b.score - a.score;
      if (Math.abs(scoreDiff) > 0.001) return scoreDiff;

      const stateRank: Record<string, number> = {
        ACCEPTED: 5,
        VALIDATED: 4,
        CREATED: 3,
        LEGACY_UNEVALUATED: 3,
        DRAFT: 2,
        SUPERSEDED: 1,
        DEPRECATED: 0,
      };
      const rankA = stateRank[a.item.lifecycleState || "LEGACY_UNEVALUATED"] ?? 2;
      const rankB = stateRank[b.item.lifecycleState || "LEGACY_UNEVALUATED"] ?? 2;
      if (rankA !== rankB) return rankB - rankA;

      const timeDiff = (b.item.provenance?.timestamp || "").localeCompare(a.item.provenance?.timestamp || "");
      if (timeDiff !== 0) return timeDiff;

      return a.item.id.localeCompare(b.item.id);
    });

    if (options?.limit && options.limit > 0) {
      return results.slice(0, options.limit);
    }

    return results;
  }
}

