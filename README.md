# Evocara (formerly OpenMemory)

> Deterministic, local-first operational memory & governance framework for AI developer agents.

**Evocara** is a clean-room, **local-first**, MIT-licensed persistent memory layer for AI-assisted software development. It operates 100% locally with zero mandatory cloud services, zero external LLM/embedding APIs, and zero telemetry.

Evocara (`v1.0.0`) preserves **backwards compatibility** with OpenMemory CLI aliases (`evocara` / `openmemory`) and MCP tool prefixes (`evocara_*` / `openmemory_*`).

---

## Core Architecture & Features

- **Local-First Dual Persistence:**
  - **JSON + Markdown (Default):** Human-readable files in `.openmemory/` with `fsync` + atomic rename retries (`robustAtomicWriteFileSync`) and multi-process advisory locking.
  - **SQLite Opt-In (`node:sqlite`):** Non-blocking Worker Thread with WAL mode, schema migrations, and FTS5 (requires Node.js `>= 22.5.0`, enabled via `OPENMEMORY_STORAGE_BACKEND=sqlite`).
- **Deterministic Local Retrieval:**
  - **MiniSearch (`minisearch`):** In-memory lexical index with typo tolerance, diacritic normalization, and TMS weighting (active for both JSON and SQLite backends).
  - **BM25 & Local Concept Vectors:** Pure TypeScript BM25 (`k1=1.2`, `b=0.75`) and configurable deterministic local concept vectors (`DeterministicConceptVectorAdapter`) with zero external vector databases.
- **Truth Maintenance System (TMS) & Decision Lineage:** Epistemic states, supersession tracking, contradiction detection, and bi-temporal lineage queries.
- **Dynamic Fail-Closed Multi-Project Isolation:** Strict project boundary enforcement based on validated project identifiers (`validateDomainId`) with Path Traversal protection (`PathSecurityError`).
- **Transactional Backups & Crash Recovery:** Atomic two-phase restore with SHA-256 manifest verification covering `openmemory.json`, `project-state.json`, `handoff.md`, `adrs/*.md`, `knowledge/researches/*.json`, and standalone `knowledge/*.json`.
- **Model Context Protocol (MCP) STDIO Server:**
  - **Curated 8-Tool Profile (Default):** Enforced at runtime in `CallToolRequestSchema` via `getEffectiveTools()` (blocks unauthorized tools and prefix spoofing).
  - **Dual Naming Support:** Supports `openmemory_*`, `evocara_*`, and `dual` prefixes.
  - **Full Profile:** Accessible via `--profile full` for legacy/advanced workflows.
- **Multi-Consumer Adapters & Prompt-Injection Sanitizer:**
  - Dedicated adapters for **OpenCode**, **Claude Code**, **Antigravity**, and **Cline** (plus MCP STDIO compatibility for **Cursor**).
  - `sanitizeUntrustedMemory()` fences retrieved memory in `<untrusted_memory_data>` blocks and neutralizes prompt-injection directives.
- **10 Frozen Subpath Exports (`v1.0.0` Contract):** `.`, `./storage`, `./stage-engine`, `./master-prompt`, `./installer`, `./plugin`, `./mcp`, `./cli`, `./adapters`, `./package.json`.

---

## Installation & Quick Start

```bash
# Build from source
npm ci
npm run build

# Run canonical test suites (17 isolated suites)
npm test

# Measure native V8 function coverage (zero external coverage deps)
npm run test:coverage

# Verify production dependency security
npm audit --omit=dev
```

### Supported Platforms & System Requirements

- **Supported Platforms (Mandatory CI Matrix):** **Linux (x64)** and **Windows (x64)**.
- **macOS:** Not part of the mandatory acceptance scope or blocking CI matrix (best-effort compatibility via standard Node.js POSIX APIs).
- **Runtime:** Node.js `>= 20.0.0` (verified on `20.x`, `22.x`, and `24.x`; opt-in `node:sqlite` backend requires Node.js `>= 22.5.0`).
- **Offline Operation:** 100% local-first runtime with zero mandatory cloud services, zero external APIs, and zero telemetry. Can be installed offline from a release tarball (`npm install ./evocara-1.0.0.tgz --offline --no-package-lock`).

### Dual CLI Usage (`evocara` / `openmemory`)

```bash
npx evocara status              # Display project context summary
npx evocara install             # Non-destructive AGENTS.md installation with backup
npx evocara query -q "sqlite"   # Query project knowledge
npx evocara tms analyze         # Analyze Truth Maintenance System (TMS)
npx evocara backup [label]      # Create SHA-256 verified atomic snapshot
npx evocara list-backups        # List available backups
npx evocara restore <backup-id> # Two-phase transactional restore
npx evocara diagnostics         # Run storage diagnostics & auto-recovery
npx evocara version             # Print version information
```

---

## Programmatic Usage

```typescript
import {
  StorageEngine,
  createEvocaraMCPServer,
  installEvocara,
  createAgentAdapter,
  sanitizeUntrustedMemory,
} from "evocara";

const storage = new StorageEngine(process.cwd());
console.log(storage.formatProjectContextSummary());
```

---

## Dual-Brand MCP Curated Matrix (Default Profile)

| Operation | Evocara Prefix | OpenMemory Compatibility Alias |
|---|---|---|
| Project Status | `evocara_status` | `openmemory_status` |
| Query Knowledge | `evocara_query_knowledge` | `openmemory_query_knowledge` |
| Record Knowledge | `evocara_record_knowledge` | `openmemory_record_knowledge` |
| Get ADR | `evocara_get_adr` | `openmemory_get_adr` |
| Save ADR | `evocara_save_adr` | `openmemory_save_adr` |
| Get Handoff | `evocara_get_handoff` | `openmemory_get_handoff` |
| Update Handoff | `evocara_update_handoff` | `openmemory_update_handoff` |
| Analyze TMS | `evocara_analyze_knowledge_tms` | `openmemory_analyze_knowledge_tms` |

---

## License

[MIT License](LICENSE) © 2026 Evocara / OpenMemory Contributors
