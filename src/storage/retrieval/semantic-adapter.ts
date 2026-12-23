/**
 * Semantic Retrieval Adapter Contract & Deterministic Local Semantic Vector Engine
 * (Hito G45: Empirical Evaluation of Hybrid and Local Semantic Retrieval)
 */

export interface SemanticEmbeddingVector {
  dimensions: number;
  values: Float32Array | number[];
}

export interface SemanticSimilarityExplanation {
  similarity: number;
  adapterName: string;
  matchedConcepts?: string[];
  notes?: string;
}

/**
 * Universal interface for pluggable semantic embedding and similarity adapters.
 */
export interface SemanticRetrievalAdapter {
  readonly id: string;
  readonly name: string;
  readonly isAvailable: boolean;
  readonly dimensions: number;

  /**
   * Computes embedding vector for a given text string.
   */
  embed(text: string): Promise<number[]> | number[];

  /**
   * Computes embedding vectors for an array of text strings.
   */
  embedBatch(texts: string[]): Promise<number[][]> | number[][];

  /**
   * Computes cosine similarity between two vectors in [-1, 1] range (normalized to [0, 1]).
   */
  computeSimilarity(queryVector: number[], docVector: number[]): number;

  /**
   * Explains semantic similarity computation for debugging and observability.
   */
  explainSimilarity?(queryText: string, docText: string): SemanticSimilarityExplanation;
}

/**
 * Null Semantic Adapter: Default fallback when semantic retrieval is disabled or unconfigured.
 * Guaranteed zero overhead and always unavailable.
 */
export class NullSemanticAdapter implements SemanticRetrievalAdapter {
  public readonly id = "null-semantic-adapter";
  public readonly name = "Null / Disabled Semantic Adapter";
  public readonly isAvailable = false;
  public readonly dimensions = 0;

  public embed(_text: string): number[] {
    return [];
  }

  public embedBatch(texts: string[]): number[][] {
    return texts.map(() => []);
  }

  public computeSimilarity(_queryVector: number[], _docVector: number[]): number {
    return 0;
  }

  public explainSimilarity(_queryText: string, _docText: string): SemanticSimilarityExplanation {
    return {
      similarity: 0,
      adapterName: this.name,
      notes: "Semantic retrieval is disabled. BM25 deterministic baseline active.",
    };
  }
}

/**
 * Deterministic Local Concept Vector Adapter (G45 Reference Implementation).
 *
 * Provides a zero-dependency, local-first semantic vector representation using:
 *  1. Character 3-gram and 4-gram subword hashing into a fixed dimensional space.
 *  2. Domain concept term co-occurrence and latent semantic representation.
 *  3. L2 Euclidean normalization ensuring cosine similarity in [0, 1].
 *  4. 100% bit-exact determinism across platforms, operating systems, and architectures.
 */
export class DeterministicConceptVectorAdapter implements SemanticRetrievalAdapter {
  public readonly id = "deterministic-concept-v1";
  public readonly name = "Deterministic Local Concept Vector Adapter v1";
  public readonly isAvailable = true;
  public readonly dimensions: number;

  private static readonly DEFAULT_CONCEPT_CLUSTERS: Record<string, string[]> = {
    // Storage & Persistence concepts
    persistence: ["storage", "database", "sqlite", "wal", "filesystem", "store", "disk", "file", "repository", "acid"],
    concurrency: ["locking", "advisory", "mutex", "serialization", "race", "collision", "process", "thread", "contention", "backoff"],
    lifecycle: ["checkpoint", "compaction", "session", "resume", "rollback", "reconciliation", "continuation", "recovery"],
    governance: ["adr", "decision", "standard", "convention", "superseded", "accepted", "invariant", "compliance", "audit"],
    security: ["security", "auth", "token", "permission", "sandbox", "traversal", "isolation", "encryption", "hash", "validation"],
    verification: ["benchmark", "evidence", "provenance", "metric", "precision", "recall", "latency", "testing", "evaluation"],
  };

  private readonly conceptClusters: Record<string, string[]>;

  constructor(dimensions: number = 128, customClusters?: Record<string, string[]>) {
    this.dimensions = dimensions;
    this.conceptClusters = customClusters
      ? { ...DeterministicConceptVectorAdapter.DEFAULT_CONCEPT_CLUSTERS, ...customClusters }
      : DeterministicConceptVectorAdapter.DEFAULT_CONCEPT_CLUSTERS;
  }

  /**
   * Hashes a string token deterministically into an index in [0, dimensions - 1].
   */
  private hashToIndex(str: string): number {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash) % this.dimensions;
  }

  /**
   * Generates a dense normalized embedding vector for the input text.
   */
  public embed(text: string): number[] {
    const vector = new Array<number>(this.dimensions).fill(0);
    if (!text || typeof text !== "string") return vector;

    const normalized = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const words = normalized.replace(/[^a-z0-9_-]/g, " ").split(/\s+/).filter((w) => w.length > 1);

    if (words.length === 0) return vector;

    // 1. Word token projection with TF weighting
    for (const word of words) {
      const idx = this.hashToIndex(word);
      vector[idx] += 1.5;

      // 2. Subword 3-grams for morphological variations and compound words
      if (word.length >= 4) {
        for (let i = 0; i <= word.length - 3; i++) {
          const gram = word.substring(i, i + 3);
          const gramIdx = this.hashToIndex(`gram_${gram}`);
          vector[gramIdx] += 0.4;
        }
      }

      // 3. Domain concept cluster projection
      for (const [clusterName, terms] of Object.entries(this.conceptClusters)) {
        if (terms.includes(word) || terms.some((t) => word.startsWith(t) || t.startsWith(word))) {
          const clusterIdx = this.hashToIndex(`cluster_${clusterName}`);
          vector[clusterIdx] += 2.0;
        }
      }
    }

    // 4. L2 Normalization (Euclidean norm)
    let sumSq = 0;
    for (let i = 0; i < this.dimensions; i++) {
      sumSq += vector[i] * vector[i];
    }

    if (sumSq > 0) {
      const norm = Math.sqrt(sumSq);
      for (let i = 0; i < this.dimensions; i++) {
        vector[i] = Math.round((vector[i] / norm) * 10000) / 10000;
      }
    }

    return vector;
  }

  public embedBatch(texts: string[]): number[][] {
    return texts.map((t) => this.embed(t));
  }

  /**
   * Computes cosine similarity between two normalized vectors.
   * Returns a clamped score in [0.0, 1.0].
   */
  public computeSimilarity(queryVector: number[], docVector: number[]): number {
    if (!queryVector || !docVector || queryVector.length === 0 || docVector.length === 0) {
      return 0;
    }

    const len = Math.min(queryVector.length, docVector.length);
    let dot = 0;
    for (let i = 0; i < len; i++) {
      dot += queryVector[i] * docVector[i];
    }

    // Since vectors are L2-normalized and have non-negative weights, dot is in [0, 1]
    const clamped = Math.max(0, Math.min(1.0, dot));
    return Math.round(clamped * 10000) / 10000;
  }

  public explainSimilarity(queryText: string, docText: string): SemanticSimilarityExplanation {
    const qVec = this.embed(queryText);
    const dVec = this.embed(docText);
    const similarity = this.computeSimilarity(qVec, dVec);

    const qWords = new Set(queryText.toLowerCase().split(/\s+/));
    const dWords = new Set(docText.toLowerCase().split(/\s+/));
    const matchedClusters: string[] = [];

    for (const [cluster, terms] of Object.entries(this.conceptClusters)) {
      const qHit = terms.some((t) => qWords.has(t));
      const dHit = terms.some((t) => dWords.has(t));
      if (qHit && dHit) {
        matchedClusters.push(cluster);
      }
    }

    return {
      similarity,
      adapterName: this.name,
      matchedConcepts: matchedClusters,
      notes: `Deterministic concept similarity: ${(similarity * 100).toFixed(1)}% across ${this.dimensions} dimensions.`,
    };
  }
}

