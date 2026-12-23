/**
 * Cryptographically Signed Federated Policy Governance (Hito G50)
 *
 * Implements policy schema v1.0.0, offline policy import/export,
 * local trust store, deterministic ed25519 signing/verification,
 * and fail-closed hierarchical precedence resolution (GLOBAL > TEAM > PROJECT > LOCAL).
 */

import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import {
  EffectivePolicy,
  EvocaraPolicyDocument,
  EvocaraPolicyRules,
  PolicyScope,
  PolicyValidationResult,
  TrustStoreEntry,
  TuningMode,
} from "../types";

export const DEFAULT_POLICY_RULES: Required<EvocaraPolicyRules> = {
  maxBudgetWords: 2500,
  maxBudgetTokens: 3500,
  autoTuneAllowed: true,
  defaultTuningMode: "BALANCED" as TuningMode,
  allowTelemetry: true,
  federationOptIn: true,
  federatedRetentionDays: 30,
  maxSessionHistoryDays: 90,
  maxAuditLogDays: 180,
  requireSignedPolicies: false,
  allowUnsanitizedPacks: false, // Critical invariant: must default to false
  strictProjectIsolation: true,
};

export const POLICY_SCOPE_PRECEDENCE: Record<PolicyScope, number> = {
  GLOBAL: 4,
  TEAM: 3,
  PROJECT: 2,
  LOCAL: 1,
};

export class PolicyGovernanceManager {
  private readonly policiesDir: string;
  private readonly trustStorePath: string;

  constructor(openmemoryDir: string) {
    this.policiesDir = path.join(openmemoryDir, "policies");
    this.trustStorePath = path.join(this.policiesDir, "trust-store.json");
    this.ensureStructure();
  }

  private ensureStructure(): void {
    if (!fs.existsSync(this.policiesDir)) {
      fs.mkdirSync(this.policiesDir, { recursive: true });
    }
    if (!fs.existsSync(this.trustStorePath)) {
      const initialStore: TrustStoreEntry[] = [];
      fs.writeFileSync(this.trustStorePath, JSON.stringify(initialStore, null, 2), "utf8");
    }
  }

  /**
   * Deterministic canonical JSON serialization (sorted keys, no spaces).
   */
  public static canonicalize(obj: any): string {
    if (obj === null || typeof obj !== "object") {
      return JSON.stringify(obj);
    }
    if (Array.isArray(obj)) {
      return "[" + obj.map((item) => PolicyGovernanceManager.canonicalize(item)).join(",") + "]";
    }
    const keys = Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort();
    const pairs = keys.map(
      (k) => JSON.stringify(k) + ":" + PolicyGovernanceManager.canonicalize(obj[k])
    );
    return "{" + pairs.join(",") + "}";
  }

  /**
   * Generate an asymmetric Ed25519 keypair for offline signing and verification.
   */
  public static generateKeyPair(): {
    keyId: string;
    publicKeyPem: string;
    privateKeyPem: string;
  } {
    const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519", {
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    const keyId = crypto
      .createHash("sha256")
      .update(publicKey)
      .digest("hex")
      .slice(0, 16);

    return {
      keyId,
      publicKeyPem: publicKey,
      privateKeyPem: privateKey,
    };
  }

  /**
   * Sign a policy document using private key PEM.
   */
  public static signPolicy(
    unsignedDoc: Omit<EvocaraPolicyDocument, "signature">,
    privateKeyPem: string
  ): EvocaraPolicyDocument {
    const canonical = PolicyGovernanceManager.canonicalize(unsignedDoc);
    const signatureBuffer = crypto.sign(null, Buffer.from(canonical, "utf8"), privateKeyPem);
    const signature = signatureBuffer.toString("base64");

    return {
      ...unsignedDoc,
      signature,
    };
  }

  /**
   * Verify digital signature of a policy document against its issuer's public key.
   */
  public static verifyPolicySignature(doc: EvocaraPolicyDocument): boolean {
    if (!doc.signature || !doc.issuer?.publicKeyPem) {
      return false;
    }

    try {
      const unsignedCopy: any = { ...doc };
      delete unsignedCopy.signature;

      const canonical = PolicyGovernanceManager.canonicalize(unsignedCopy);
      return crypto.verify(
        null,
        Buffer.from(canonical, "utf8"),
        doc.issuer.publicKeyPem,
        Buffer.from(doc.signature, "base64")
      );
    } catch {
      return false;
    }
  }

  /**
   * Read all trusted keys from trust store.
   */
  public listTrustedKeys(): TrustStoreEntry[] {
    try {
      if (!fs.existsSync(this.trustStorePath)) return [];
      const content = fs.readFileSync(this.trustStorePath, "utf8");
      return JSON.parse(content) as TrustStoreEntry[];
    } catch {
      return [];
    }
  }

  /**
   * Add a trusted key to the local trust store.
   */
  public addTrustedKey(entry: TrustStoreEntry): void {
    const keys = this.listTrustedKeys().filter((k) => k.keyId !== entry.keyId);
    keys.push(entry);
    fs.writeFileSync(this.trustStorePath, JSON.stringify(keys, null, 2), "utf8");
  }

  /**
   * Remove a trusted key from trust store by keyId.
   */
  public removeTrustedKey(keyId: string): boolean {
    const keys = this.listTrustedKeys();
    const filtered = keys.filter((k) => k.keyId !== keyId);
    if (filtered.length === keys.length) return false;
    fs.writeFileSync(this.trustStorePath, JSON.stringify(filtered, null, 2), "utf8");
    return true;
  }

  /**
   * Validate a policy document against integrity, schema, expiration, signature, and trust store.
   */
  public validatePolicy(doc: EvocaraPolicyDocument, nowIso?: string): PolicyValidationResult {
    const errors: string[] = [];
    const now = nowIso ? new Date(nowIso) : new Date();

    if (doc.schemaVersion !== "1.0.0") {
      errors.push(`Unsupported schemaVersion '${doc.schemaVersion}'. Expected '1.0.0'.`);
    }

    if (!doc.policyId || typeof doc.policyId !== "string") {
      errors.push("Missing or invalid policyId.");
    }

    if (!["GLOBAL", "TEAM", "PROJECT", "LOCAL"].includes(doc.scope)) {
      errors.push(`Invalid policy scope '${doc.scope}'.`);
    }

    if (!doc.rules || typeof doc.rules !== "object") {
      errors.push("Missing policy rules object.");
    }

    // Check expiration
    let isExpired = false;
    if (doc.expiresAt) {
      const expDate = new Date(doc.expiresAt);
      if (isNaN(expDate.getTime()) || expDate.getTime() <= now.getTime()) {
        isExpired = true;
        errors.push(`Policy expired at ${doc.expiresAt}.`);
      }
    }

    // Check digital signature
    let signatureVerified = false;
    if (doc.signature) {
      signatureVerified = PolicyGovernanceManager.verifyPolicySignature(doc);
      if (!signatureVerified) {
        errors.push("Cryptographic signature verification failed (tampered or invalid key).");
      }
    }

    // Check trust store
    let isTrustedIssuer = false;
    if (doc.issuer?.id || doc.issuer?.publicKeyPem) {
      const trustedKeys = this.listTrustedKeys();
      const match = trustedKeys.find(
        (k) =>
          (k.keyId === doc.issuer.id || k.publicKeyPem.trim() === doc.issuer.publicKeyPem?.trim()) &&
          k.trustedScopes.includes(doc.scope)
      );
      if (match) {
        isTrustedIssuer = true;
      }
    }

    return {
      valid: errors.length === 0,
      policyId: doc.policyId || "unknown",
      errors,
      signatureVerified,
      isExpired,
      isTrustedIssuer,
    };
  }

  /**
   * Import a policy into the local storage.
   */
  public importPolicy(doc: EvocaraPolicyDocument): PolicyValidationResult {
    const validation = this.validatePolicy(doc);
    if (!validation.valid) {
      return validation;
    }

    const safePolicyId = doc.policyId.replace(/[^a-zA-Z0-9_\-]/g, "_");
    const targetFile = path.join(this.policiesDir, `${safePolicyId}.json`);
    fs.writeFileSync(targetFile, JSON.stringify(doc, null, 2), "utf8");
    return validation;
  }

  /**
   * Export a policy by policyId.
   */
  public exportPolicy(policyId: string): EvocaraPolicyDocument | null {
    const safePolicyId = policyId.replace(/[^a-zA-Z0-9_\-]/g, "_");
    const targetFile = path.join(this.policiesDir, `${safePolicyId}.json`);
    if (!fs.existsSync(targetFile)) {
      return null;
    }
    try {
      const raw = fs.readFileSync(targetFile, "utf8");
      return JSON.parse(raw) as EvocaraPolicyDocument;
    } catch {
      return null;
    }
  }

  /**
   * List all stored policies.
   */
  public listPolicies(): EvocaraPolicyDocument[] {
    if (!fs.existsSync(this.policiesDir)) return [];
    const files = fs.readdirSync(this.policiesDir);
    const policies: EvocaraPolicyDocument[] = [];

    for (const file of files) {
      if (file.endsWith(".json") && file !== "trust-store.json") {
        try {
          const raw = fs.readFileSync(path.join(this.policiesDir, file), "utf8");
          const parsed = JSON.parse(raw);
          if (parsed && parsed.policyId && parsed.scope) {
            policies.push(parsed as EvocaraPolicyDocument);
          }
        } catch {
          // ignore unparseable or corrupted individual policy files
        }
      }
    }

    return policies;
  }

  /**
   * Compute effective policy applying hierarchical precedence and fail-closed security invariants:
   * Order: GLOBAL > TEAM > PROJECT > LOCAL
   */
  public getEffectivePolicy(nowIso?: string): EffectivePolicy {
    const precedenceSummary: string[] = [];
    const effectiveRules: Required<EvocaraPolicyRules> = { ...DEFAULT_POLICY_RULES };
    const allPolicies = this.listPolicies();

    // Filter valid and non-expired policies
    const validPolicies: EvocaraPolicyDocument[] = [];
    for (const policy of allPolicies) {
      const val = this.validatePolicy(policy, nowIso);
      if (val.valid) {
        validPolicies.push(policy);
      } else {
        precedenceSummary.push(
          `Excluded invalid/expired policy '${policy.policyId}': ${val.errors.join("; ")}`
        );
      }
    }

    // Sort policies by scope precedence (GLOBAL first, then TEAM, PROJECT, LOCAL)
    validPolicies.sort(
      (a, b) => POLICY_SCOPE_PRECEDENCE[b.scope] - POLICY_SCOPE_PRECEDENCE[a.scope]
    );

    const activeList: Array<{
      policyId: string;
      scope: PolicyScope;
      name: string;
      issuerId: string;
    }> = [];

    for (const policy of validPolicies) {
      activeList.push({
        policyId: policy.policyId,
        scope: policy.scope,
        name: policy.name,
        issuerId: policy.issuer.id,
      });

      const rules = policy.rules;
      precedenceSummary.push(
        `Applying policy '${policy.name}' (${policy.policyId}, scope: ${policy.scope})`
      );

      // Precedence Logic:
      // 1. Budget limits: Upper bound (minimum of limits)
      if (rules.maxBudgetWords !== undefined && Number.isFinite(rules.maxBudgetWords)) {
        if (rules.maxBudgetWords < effectiveRules.maxBudgetWords) {
          effectiveRules.maxBudgetWords = rules.maxBudgetWords;
          precedenceSummary.push(`- Constrained maxBudgetWords to ${rules.maxBudgetWords}`);
        }
      }
      if (rules.maxBudgetTokens !== undefined && Number.isFinite(rules.maxBudgetTokens)) {
        if (rules.maxBudgetTokens < effectiveRules.maxBudgetTokens) {
          effectiveRules.maxBudgetTokens = rules.maxBudgetTokens;
          precedenceSummary.push(`- Constrained maxBudgetTokens to ${rules.maxBudgetTokens}`);
        }
      }

      // 2. autoTuneAllowed: if disabled at higher scope, cannot be re-enabled
      if (rules.autoTuneAllowed !== undefined) {
        if (!rules.autoTuneAllowed) {
          effectiveRules.autoTuneAllowed = false;
          precedenceSummary.push("- Disabled autoTuneAllowed");
        }
      }

      // 3. defaultTuningMode: inherited unless overridden by local preference
      if (rules.defaultTuningMode !== undefined) {
        effectiveRules.defaultTuningMode = rules.defaultTuningMode;
      }

      // 4. allowTelemetry: if higher scope forbids it, cannot be enabled (fail-closed)
      if (rules.allowTelemetry !== undefined) {
        if (!rules.allowTelemetry) {
          effectiveRules.allowTelemetry = false;
          precedenceSummary.push("- Disabled allowTelemetry (fail-closed constraint)");
        }
      }

      // 5. federationOptIn: similarly restricted
      if (rules.federationOptIn !== undefined) {
        if (!rules.federationOptIn) {
          effectiveRules.federationOptIn = false;
        }
      }

      // 6. Retention days: constrained to stricter (lower) bound
      if (rules.federatedRetentionDays !== undefined) {
        effectiveRules.federatedRetentionDays = Math.min(
          effectiveRules.federatedRetentionDays,
          rules.federatedRetentionDays
        );
      }
      if (rules.maxSessionHistoryDays !== undefined) {
        effectiveRules.maxSessionHistoryDays = Math.min(
          effectiveRules.maxSessionHistoryDays,
          rules.maxSessionHistoryDays
        );
      }
      if (rules.maxAuditLogDays !== undefined) {
        effectiveRules.maxAuditLogDays = Math.min(
          effectiveRules.maxAuditLogDays,
          rules.maxAuditLogDays
        );
      }

      // 7. Security invariants:
      // requireSignedPolicies: if enabled anywhere in chain, must be enforced
      if (rules.requireSignedPolicies === true) {
        effectiveRules.requireSignedPolicies = true;
        precedenceSummary.push("- Enforced requireSignedPolicies");
      }

      // allowUnsanitizedPacks: strictly false unless explicitly granted at GLOBAL scope with verified signature
      if (rules.allowUnsanitizedPacks === true) {
        if (policy.scope === "GLOBAL" && policy.signature) {
          effectiveRules.allowUnsanitizedPacks = true;
          precedenceSummary.push(
            "- CAUTION: allowUnsanitizedPacks enabled by signed GLOBAL policy"
          );
        } else {
          precedenceSummary.push(
            `- REJECTED: allowUnsanitizedPacks cannot be enabled by scope ${policy.scope}`
          );
        }
      }

      // strictProjectIsolation: if true anywhere, remains true
      if (rules.strictProjectIsolation === true) {
        effectiveRules.strictProjectIsolation = true;
      }
    }

    return {
      resolvedAt: new Date().toISOString(),
      activePolicies: activeList,
      rules: effectiveRules,
      precedenceSummary,
    };
  }
}
