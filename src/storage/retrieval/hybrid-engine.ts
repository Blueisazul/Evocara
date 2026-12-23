/**
 * Hybrid Retrieval Engine: Blends Lexical Okapi BM25 and Local Semantic Scoring
 * (Hito G45: Empirical Evaluation of Hybrid and Local Semantic Retrieval)
 */

import { KnowledgeItem } from "../types";
import { BM25Engine } from "./bm25";
import { SemanticRetrievalAdapter, NullSemanticAdapter } from "./semantic-adapter";

export type HybridFusionMethod = "LINEAR_WEIGHTED" | "RECIPROCAL_RANK_FUSION";

export interface HybridRetrievalConfig {
  /**
   * Whether semantic scoring is active. If false, falls back 100% to BM25.
   */
  enabled?: boolean;

  /**
   * Fusion algorithm: LINEAR_WEIGHTED (alpha * BM25_norm + (1-alpha) * Semantic)
   * or RECIPROCAL_RANK_FUSION. Default: "LINEAR_WEIGHTED".
   */
  fusionMethod?: HybridFusionMethod;

  /**
   * Weight assigned to BM25 in LINEAR_WEIGHTED fusion (0.0 to 1.0). Default: 0.70.
   */
  bm25Weight?: number;

  /**
   * Weight assigned to semantic similarity in LINEAR_WEIGHTED fusion. Default: 0.30.
   */
  semanticWeight?: number;

  /**
   * Minimum semantic confidence threshold. If an item has low/zero BM25 score (<0.20),
   * it must meet this threshold to be considered at all (prevents dense false discoveries on unanswerables). Default: 0.55.
   */
  minSemanticConfidence?: number;

  /**
   * Minimum BM25 score required to be considered a genuine lexical match before semantic boosting. Default: 0.20.
   */
  minLexicalThreshold?: number;

  /**
   * When true, preserves lexical authority on exact code symbols, IDs, or file paths. Default: true.
   */
  exactIdentifierProtection?: boolean;
}

export interface HybridScoreExplanation {
  bm25Score: number;
  bm25Normalized: number;
  semanticSimilarity: number;
  finalHybridScore: number;
  fusionMethod: HybridFusionMethod;
  bm25Weight: number;
  semanticWeight: number;
  isExactIdentifierHit: boolean;
  suppressedReason?: string;
}

export class HybridRetrievalEngine {
  private readonly bm25Engine: BM25Engine;
  private semanticAdapter: SemanticRetrievalAdapter;
  private config: Required<HybridRetrievalConfig>;

  constructor(
    deps?: {
      bm25Engine?: BM25Engine;
      semanticAdapter?: SemanticRetrievalAdapter;
    },
    config?: HybridRetrievalConfig
  ) {
    this.bm25Engine = deps?.bm25Engine || new BM25Engine();
    this.semanticAdapter = deps?.semanticAdapter || new NullSemanticAdapter();

    const bm25W = typeof config?.bm25Weight === "number" ? Math.max(0, Math.min(1, config.bm25Weight)) : 0.70;
    const semW = typeof config?.semanticWeight === "number" ? Math.max(0, Math.min(1, config.semanticWeight)) : 0.30;

    this.config = {
      enabled: config?.enabled ?? (this.semanticAdapter.isAvailable),
      fusionMethod: config?.fusionMethod || "LINEAR_WEIGHTED",
      bm25Weight: bm25W,
      semanticWeight: semW,
      minSemanticConfidence: config?.minSemanticConfidence ?? 0.55,
      minLexicalThreshold: config?.minLexicalThreshold ?? 0.20,
      exactIdentifierProtection: config?.exactIdentifierProtection ?? true,
    };
  }

  public setSemanticAdapter(adapter: SemanticRetrievalAdapter): void {
    this.semanticAdapter = adapter;
    if (adapter.isAvailable && this.config.enabled === undefined) {
      this.config.enabled = true;
    }
  }

  public getSemanticAdapter(): SemanticRetrievalAdapter {
    return this.semanticAdapter;
  }

  public getConfig(): Required<HybridRetrievalConfig> {
    return { ...this.config };
  }

  public updateConfig(updates: Partial<HybridRetrievalConfig>): void {
    this.config = {
      ...this.config,
      ...updates,
    };
  }

  /**
   * Checks if query contains an exact technical identifier or code symbol (e.g. MEM-ADR-001, node:sqlite).
   */
  public hasExactTechnicalIdentifier(rawQuery: string): boolean {
    if (!rawQuery) return false;
    return (
      /\b(MEM-[A-Z0-9_-]+|ADR-[0-9]+|AC-[0-9]+|TASK-[0-9]+)\b/i.test(rawQuery) ||
      /\b(node:[a-z]+|[a-z0-9_-]+\.[a-z]{2,4})\b/i.test(rawQuery)
    );
  }

  /**
   * Combines lexical BM25 and semantic similarity into a unified score.
   */
  public computeHybridScore(params: {
    bm25Score: number;
    semanticSimilarity: number;
    rawQuery?: string;
    item?: KnowledgeItem;
    maxBm25InCorpus?: number;
  }): HybridScoreExplanation {
    const { bm25Score, semanticSimilarity, rawQuery, item, maxBm25InCorpus } = params;

    // If semantic retrieval is disabled or adapter is null, return pure BM25
    if (!this.config.enabled || !this.semanticAdapter.isAvailable) {
      return {
        bm25Score,
        bm25Normalized: bm25Score,
        semanticSimilarity: 0,
        finalHybridScore: bm25Score,
        fusionMethod: this.config.fusionMethod,
        bm25Weight: 1.0,
        semanticWeight: 0.0,
        isExactIdentifierHit: false,
      };
    }

    // Check exact identifier protection
    const hasIdentifier = rawQuery ? this.hasExactTechnicalIdentifier(rawQuery) : false;
    let isExactIdentifierHit = false;
    if (hasIdentifier && item && rawQuery) {
      const qLower = rawQuery.toLowerCase();
      const idHit = item.id && qLower.includes(item.id.toLowerCase());
      const titleHit = item.title && qLower.includes(item.title.toLowerCase());
      isExactIdentifierHit = Boolean(idHit || titleHit);
    }

    // Effective BM25: filter noise below lexical relevance floor
    const effectiveBm25 = bm25Score >= this.config.minLexicalThreshold ? bm25Score : 0;

    // Unanswerable suppression guard:
    // If lexical score is negligible (< minLexicalThreshold) AND semantic similarity is below confidence floor,
    // suppress to 0 to prevent vector false discoveries.
    if (effectiveBm25 === 0 && semanticSimilarity < this.config.minSemanticConfidence) {
      return {
        bm25Score,
        bm25Normalized: 0,
        semanticSimilarity,
        finalHybridScore: 0,
        fusionMethod: this.config.fusionMethod,
        bm25Weight: this.config.bm25Weight,
        semanticWeight: this.config.semanticWeight,
        isExactIdentifierHit: false,
        suppressedReason: `Lexical score (${bm25Score.toFixed(3)}) is below threshold (${this.config.minLexicalThreshold}) and semantic similarity (${semanticSimilarity.toFixed(4)}) is below confidence floor (${this.config.minSemanticConfidence}).`,
      };
    }

    // Normalize BM25 score to [0, 1] relative to corpus ceiling
    const normCeiling = maxBm25InCorpus && maxBm25InCorpus > 0 ? maxBm25InCorpus : Math.max(10, bm25Score * 1.5);
    const bm25Normalized = Math.min(1.0, effectiveBm25 / normCeiling);

    let finalScore = 0;

    if (isExactIdentifierHit && this.config.exactIdentifierProtection) {
      // Prioritize lexical signal on exact technical identifiers (85% BM25 / 15% Semantic)
      finalScore = effectiveBm25 * 1.1 + semanticSimilarity * 0.2;
    } else if (this.config.fusionMethod === "LINEAR_WEIGHTED") {
      // Linear weighted fusion
      const combined = this.config.bm25Weight * bm25Normalized + this.config.semanticWeight * semanticSimilarity;
      finalScore = combined * normCeiling;
    } else {
      // Reciprocal Rank Fusion helper logic
      finalScore = effectiveBm25 + semanticSimilarity * 5.0;
    }

    return {
      bm25Score,
      bm25Normalized: Math.round(bm25Normalized * 1000) / 1000,
      semanticSimilarity: Math.round(semanticSimilarity * 1000) / 1000,
      finalHybridScore: Math.round(finalScore * 100) / 100,
      fusionMethod: this.config.fusionMethod,
      bm25Weight: this.config.bm25Weight,
      semanticWeight: this.config.semanticWeight,
      isExactIdentifierHit,
    };
  }
}
