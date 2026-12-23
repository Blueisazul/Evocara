# Architecture Baseline — Evocara v1.0.0 LTS
## Estado Técnico Real, Arquitectura Objetivo y Límites Modulares

---

### 1. Resumen de Clasificación Arquitectónica

Para evitar ambigüedades entre especificaciones deseadas y código verificado en producción, cada componente se clasifica con rigor técnico:

| Estado | Significado Operativo |
|---|---|
| **`VERIFIED_IN_CODE`** | Implementado en `src/`, compilable con TypeScript, cubierto por tests y verificado empíricamente. |
| **`REPORTED_IMPLEMENTED`** | Registrado en informes previos con pruebas históricas vigentes. |
| **`DESIGNED_PENDING`** | Especificado en ADRs o contratos, pero sin implementación de código completa. |
| **`EXPERIMENTAL`** | Funcionalidad en fase de prueba en `.work/experiments/` o sujeta a cambios mayores. |
| **`PROPOSED`** | Propuesta técnica en evaluación para fases futuras del roadmap. |
| **`DISCARDED`** | Descartado explícitamente por violar principios de alcance (e.g. Hito G57). |

---

### 2. Capas Arquitectónicas y Componentes Reales

```
                      ┌─────────────────────────────────────────┐
                      │          Clientes y Consumidores        │
                      │  Claude Code · Cursor · Cline · OpenCode│
                      └────────────────────┬────────────────────┘
                                           │
                      ┌────────────────────▼────────────────────┐
                      │            Capa de Interfaz             │
                      │   MCP Server (Curado 8 / Completo 29)   │
                      │   CLI Dual (evocara / openmemory)       │
                      │   Subpath Exports (10 contratos)        │
                      └────────────────────┬────────────────────┘
                                           │
                      ┌────────────────────▼────────────────────┐
                      │        Capa de Adaptadores y TMS        │
                      │   OpenCode · Cline · Claude · AntiGrav  │
                      │   Memory Sanitizer & Security Fence     │
                      └────────────────────┬────────────────────┘
                                           │
                      ┌────────────────────▼────────────────────┐
                      │    Fachada y Coordinación de Memoria    │
                      │              StorageEngine              │
                      │   ├── KnowledgeTMSSubsystem (R6)        │
                      │   ├── WorkstreamTaskSubsystem (R6)      │
                      │   ├── ADRGovernanceSubsystem            │
                      │   └── SessionRegistrySubsystem          │
                      └─────────────┬───────────────────┬───────┘
                                    │                   │
            ┌───────────────────────▼──────┐     ┌──────▼───────────────────────┐
            │     Capa de Recuperación     │     │     Capa de Persistencia     │
            │   MiniSearch Adapter (BM25)  │     │   JSON File Adapter (Default)│
            │   Hybrid Retrieval Engine    │     │   Node-SQLite Adapter (Opt-in│
            │   Deterministic Vector Mode  │     │   Schema Migrations 001      │
            └──────────────────────────────┘     └──────────────────────────────┘
```

---

### 3. Inventario Detallado por Componente

#### A. Capa de Interfaz y Consumo
- **MCP Server (`src/mcp.ts`):** `VERIFIED_IN_CODE`. Soporta perfil dual:
  - *Perfil Curado (8 herramientas):* `evocara_query`, `evocara_store`, `evocara_get_context`, `evocara_record_decision`, `evocara_get_decisions`, `evocara_task_update`, `evocara_session_status`, `evocara_handoff`.
  - *Perfil de Compatibilidad (29 herramientas):* Mantiene compatibilidad regresiva completa con alias `openmemory_*`.
- **CLI Dual (`src/cli.ts`):** `VERIFIED_IN_CODE`. Admite tanto `evocara` como `openmemory` en línea de comandos.
- **Subpath Exports (`package.json`):** `VERIFIED_IN_CODE`. 10 subpaths verificados en smoke tests de consumo externo:
  1. `.` (`evocara`)
  2. `./storage`
  3. `./stage-engine`
  4. `./master-prompt`
  5. `./installer`
  6. `./plugin`
  7. `./mcp`
  8. `./cli`
  9. `./adapters`
  10. `./package.json`

#### B. Capa de Adaptadores e Interfaz MCP (`src/adapters/` y `src/mcp.ts`)
- **OpenCode Adapter (`src/adapters/opencode-adapter.ts`):** `VERIFIED_IN_CODE`. Sanitización e inyección contextual bidireccional.
- **Claude Code Adapter (`src/adapters/claude-code-adapter.ts`):** `VERIFIED_IN_CODE`.
- **Cline Adapter (`src/adapters/cline-adapter.ts`):** `VERIFIED_IN_CODE`. (Soporte con limitación conocida documentada de autoApprove).
- **Antigravity Adapter (`src/adapters/antigravity-adapter.ts`):** `VERIFIED_IN_CODE`.
- **Memory Sanitizer (`src/adapters/memory-sanitizer.ts`):** `VERIFIED_IN_CODE`. Filtra inyecciones de prompts en memorias no confiables.
- **Servidor MCP (`src/mcp.ts`):** `VERIFIED_IN_CODE` y `VERIFIED_BY_TEST`. Implementa guardián estricto en runtime en `CallToolRequestSchema` que confina la ejecución al catálogo anunciado según el perfil activo (`curated` vs `full`), protege contra manipulación de prefijos, provee auto-enrollment transparente en mutaciones curadas y aplica aislamiento hermético por proyecto (WO-EVO-22/25).
- **Contratos Públicos Congelados:** Formalizados canónicamente en `Workflow/09_PUBLIC_CONTRACTS_V1.md`.

#### C. Núcleo de Memoria y Descomposición R6/R7 (`src/storage/`)
- **`StorageEngine` (`src/storage.ts`):** `VERIFIED_IN_CODE`. Fachada canónica de memoria persistente. Delega a subsistemas especializados de TMS, tareas, ADRs y sesiones. Ha sido depurado de métodos proxy federados bajo ADR-EVO-14.
- **`KnowledgeTMSSubsystem` (`src/storage/subsystems/knowledge-tms-subsystem.ts`):** `VERIFIED_IN_CODE`. Administra el Truth Maintenance System, relaciones de justificación, supersedencia y detección de contradicciones.
- **`WorkstreamTaskSubsystem` (`src/storage/subsystems/workstream-task-subsystem.ts`):** `VERIFIED_IN_CODE`. Gestiona tareas, dependencias DAG y sincronización de estado de flujos locales.
- **`ADRGovernanceSubsystem` (`src/storage/subsystems/adr-governance-subsystem.ts`):** `VERIFIED_IN_CODE`. Evaluación y registro formal de Architectural Decision Records.
- **`SessionRegistrySubsystem` (`src/storage/subsystems/session-registry-subsystem.ts`):** `VERIFIED_IN_CODE`. Registro de sesiones de agentes y control de checkpoints.
- **`FederationSubsystem` y Gestores Federados:** `DISCARDED_AND_ARCHIVED`. Desincorporados definitivamente del runtime en WO-EVO-21 bajo ADR-EVO-14. El código histórico (23 archivos, 6.628 LOC) reside de forma no ejecutable en `archive/federated-domains/`.
- **`StageEngine` (`src/stage-engine.ts`):** `VERIFIED_IN_CODE`. Adaptador de flujo y cascada para OpenCode. Bajo ADR-EVO-15 consume `StorageEngine` por inyección de dependencias (eliminando instancias duplicadas) y persiste exclusivamente en la Fuente Única de Verdad (`.openmemory/project-state.json`), habiéndose purgado y descontinuado `stage-state.json`.

#### D. Capa de Recuperación (`src/storage/retrieval/`)
- **MiniSearch Adapter (`src/storage/retrieval/minisearch-adapter.ts`):** `VERIFIED_IN_CODE` y `VERIFIED_BY_TEST`. Motor léxico en memoria universal activo para persistencia JSON y SQLite (WO-EVO-22), con tolerancia a fallos tipográficos, normalización de diacríticos y acentos en español, ponderación de ciclo de vida TMS y ranking determinista.
- **BM25 Clásico (`src/storage/retrieval/bm25.ts`):** `VERIFIED_IN_CODE`. Mantenido como motor determinista alternativo y generador de explicaciones en `explainQueryKnowledgeItems`.
- **Hybrid Retrieval Engine (`src/storage/retrieval/hybrid-engine.ts`):** `VERIFIED_IN_CODE`. Fusión de rangos con reciprocidad (RRF).
- **Semantic Adapter (`src/storage/retrieval/semantic-adapter.ts`):** `VERIFIED_IN_CODE`. Vectorización determinista local sin LLMs remotos.
- **Aislamiento Multi-Proyecto (`src/storage/core/path-security.ts`):** `VERIFIED_IN_CODE` y `VERIFIED_BY_TEST`. Validación formal de project ID con `validateDomainId(..., "project")`, eliminación de listas estáticas (`knownDomains`) y confinamiento estricto por proyecto fail-closed.

#### E. Capa de Persistencia (`src/storage/adapters/`)
- **JSON File Adapter (`src/storage/adapters/json-file-adapter.ts`):** `VERIFIED_IN_CODE`. Almacenamiento predeterminado, serialización atómica y formateo legible.
- **Node-SQLite Adapter (`src/storage/adapters/node-sqlite-adapter.ts`):** `VERIFIED_IN_CODE`. Motor relacional opt-in utilizando `node:sqlite` nativo (sin dependencias C++ externas).
- **Migration Manager (`src/storage/migrations/`):** `VERIFIED_IN_CODE`. Esquema 001 inicial y gestor de versiones de persistencia.

---

### 4. Elementos Descartados o Postergados

1. **Hito G57 (Autonomous Coding Orchestrator):** `DISCARDED`. Descartado por ADR-EVO-01. Evocara no ejecuta código ni implementa bucles de control autónomo.
2. **Consenso Bizantino Activo en Runtime Local:** `DISCARDED_FROM_CORE`. Aislado en `FederationSubsystem` como módulo diferido opcional (ADR-EVO-06 / ADR-EVO-12).
3. **Servicios de Telemetría Propietaria en la Nube:** `DISCARDED`.
4. **Reescritura de MiniSearch a Código Propietario:** `DISCARDED`. Adoptada la librería madura OSS con licencia MIT (ADR-EVO-03).

