# Evocara Supply Chain Security & Release Attestation Policy

## 1. Executive Summary

This document establishes the official **Supply Chain Security & Release Attestation Policy** for Evocara (formerly OpenMemory). It defines verifiable requirements for artifact provenance, cryptographic integrity, package hygiene, lockfile-based reproducibility, and keyless signing using Sigstore/Cosign and SLSA (Supply-chain Levels for Software Artifacts) v1.0 provenance standards.

The canonical repository for the project is:
`https://github.com/Blueisazul/Evocara.git`

---

## 2. Release Candidate Identity & Baseline Hashes

The candidate release artifact certified in `WO-EVO-10` and validated in `WO-EVO-11` is:

- **Package Identity**: `evocara@1.0.0` (LTS)
- **Canonical Repository**: `https://github.com/Blueisazul/Evocara`
- **Tarball Path**: `.work/artifacts/evocara-1.0.0.tgz`
- **File Size**: `621,349` bytes
- **SHA-256 (Tarball)**: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`
- **CycloneDX 1.5 SBOM**: `.work/artifacts/evocara-1.0.0.cdx.json`
- **SHA-256 (SBOM)**: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046`
- **Tracked Components**: Exactly 97 production components (`@modelcontextprotocol/sdk@1.30.1`, `minisearch@7.2.0`, `zod@3.25.76`).
- **SLSA v1.0 Provenance Manifest**: `.work/artifacts/evocara-1.0.0-manifest.json`
- **Packaged Contents**: Exactly 220 files (compiled `dist/` subpath exports, `.opencode/`, `mcp_config.json`, `AGENTS.md`, `README.md`, `LICENSE`, `package.json`).
- **Security Sanitization**: 0 leaks detected across forbidden patterns (`.env`, `.pem`, `.key`, `id_rsa`, `.db`, `.sqlite`, `.lock`, `.tmp`, `.work/`, `node_modules/`, `.git/`).

---

## 3. Local Verification Runbook & Reproducibility

Operators and CI workers can verify the release candidate locally and in hermetic environments:

```bash
# 1. Reproducible dependency installation via versioned lockfile
npm ci --prefer-offline

# 2. Compile TypeScript source
npm run build

# 3. Verify type contracts
npx tsc --noEmit

# 4. Validate package hygiene and export integrity
node scripts/ci-verify-package.js

# 5. Validate CycloneDX SBOM bindings
node scripts/generate-sbom.js --validate

# 6. Validate SLSA Release Manifest bindings
node scripts/generate-release-manifest.js --validate
```

### Reproducibility Policy:
1. `package-lock.json` is versioned in the Git repository to enforce bit-for-bit identical dependency resolution via `npm ci`.
2. `package-lock.json` is automatically excluded from the published npm package tarball by npm core specification during `npm pack`.
3. Downstream library consumers resolve dependencies flexibly per `package.json` semver ranges (`^1.30.1`, `^7.2.0`, `^3.23.0`).

---

## 4. SLSA Provenance Level Assessment

In strict accordance with OpenSSF supply chain governance, **SLSA Level 3 is NOT declared on local development environments**:

| SLSA Level | Requirements | Local State | CI/CD Pipeline State |
| :--- | :--- | :--- | :--- |
| **SLSA 1** | Build process documented; provenance generated. | **ACHIEVED** (Local hashes, manifests, and test runs documented). | **ACHIEVED** |
| **SLSA 2** | Version-controlled source; hosted build service; signed provenance. | **PARTIAL** (Git controlled, but running on local developer host). | **ACHIEVED** |
| **SLSA 3** | Isolated build environment; unforgeable provenance; non-falsifiable OIDC identity; hermetic dependencies. | **NOT ATTAINABLE LOCALLY** (Workstation filesystem is mutable). | **READY VIA WORKFLOW** (`.github/workflows/release-attestation.yml`). |

> [!IMPORTANT]
> A valid SLSA Level 3 attestation requires execution inside an ephemeral, tamper-resistant GitHub Actions runner with cryptographic OIDC identity token exchange. Declaring SLSA Level 3 on local builds is explicitly forbidden. Local artifacts hold declared provenance and candidate verification.

---

## 5. Automated CI/CD Attestation Pipeline

The automated signing and attestation pipeline is configured in `.github/workflows/release-attestation.yml`:

```yaml
permissions:
  contents: read
  id-token: write
  attestations: write
```

### 5.1 Pipeline Steps
1. **Clean Checkout**: Immutable checkout pinned to the release tag (`actions/checkout@v4`).
2. **Deterministic Build**: Node.js 22.15.0 LTS with `npm ci` and `npm run build`.
3. **Full Harness Regression**: Executes safe test runner suites via `node scripts/safe-test-runner.js`.
4. **Tarball Packaging**: `npm pack` generating `.work/artifacts/evocara-1.0.0.tgz`.
5. **Keyless Signing**: Cosign signs the blob using ephemeral OIDC tokens issued by GitHub's OIDC provider (Fulcio CA & Rekor transparency log).
6. **SLSA Attestation**: `actions/attest-build-provenance@v2` generates a non-forgeable in-toto predicate attached to the GitHub release.

### 5.2 Verification of Signed Artifacts

Once signed by CI/CD, downstream consumers verify the artifact using:

```bash
# Verify Cosign signature against GitHub OIDC workflow identity
cosign verify-blob \
  --certificate evocara-1.0.0.tgz.pem \
  --signature evocara-1.0.0.tgz.sig \
  --certificate-identity-regexp "^https://github.com/Blueisazul/Evocara/" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  evocara-1.0.0.tgz

# Verify SLSA provenance via GitHub CLI
gh attestation verify evocara-1.0.0.tgz --repo Blueisazul/Evocara
```

---

## 6. External Governance & Authorization Gate

1. **Read-Only Local Governance**: Local environment operates under strict read-only governance (zero git push, zero npm publish, zero remote tagging).
2. **Human Authorization Gate**: Triggering the remote OIDC keyless signing workflow and npm distribution requires explicit human authorization.
