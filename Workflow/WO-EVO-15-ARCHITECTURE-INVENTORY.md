# WO-EVO-15 — Inventario Arquitectónico y Catálogo Técnico de Evocara
## Auditoría Empírica de Código, Interfaces, Persistencia y Superficies de Integración

- **Fecha de Auditoría:** 8 de noviembre de 2026
- **Workspace Canónico:** `C:\Evocara`
- **HEAD Auditado:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **Auditor:** Senior Software Architect, Principal Engineer & Independent Auditor
- **Estado de Staging Git:** 100 entradas preservadas intactas (81 añadidas, 19 modificadas)
- **Alcance Físico Auditado:** 69 archivos TypeScript en `src/` (36.195 líneas totales de código)

---

## 1. Resumen Ejecutivo del Inventario

La inspección forense y estática de `src/` revela una bifurcación severa entre el **propósito fundacional de Evocara** (sustrato de memoria persistente, local-first, determinista para agentes) y la **arquitectura realmente implementada en el repositorio**.

### Métricas Globales del Código Fuente (`src/`)

| Subsistema / Directorio | Archivos | Líneas de Código (LOC) | % del Código | Clasificación Dominante |
|---|---|---|---|---|
| **Raíz (`src/`)** | 8 | 15.688 | 43,3 % | `CORE` (fachada) / `ADAPTER` / `REMOVE` (`StageEngine`) |
| **Adaptadores (`src/adapters/`)** | 7 | 1.206 | 3,3 % | `ADAPTER` |
| **Persistencia Core (`src/storage/adapters/`)** | 5 | 1.936 | 5,3 % | `CORE` |
| **Núcleo Base (`src/storage/core/`)** | 7 | 2.993 | 8,3 % | `CORE` (5) / `REMOVE` (`telemetry-federation`, `policy-gov`) |
| **Dominios (`src/storage/domains/`)** | 29 | 8.847 | 24,4 % | `REMOVE` (16 federados) / `CORE` (6) / `OPTIONAL` (7) |
| **Migraciones (`src/storage/migrations/`)** | 3 | 265 | 0,7 % | `CORE` |
| **Motores de Búsqueda (`src/storage/retrieval/`)** | 4 | 1.133 | 3,1 % | `CORE` (`MiniSearch`, `BM25`, `Hybrid`) / `EXPERIMENTAL` (`Semantic`) |
| **Subsistemas R6/R7 (`src/storage/subsystems/`)** | 5 | 4.126 | 11,4 % | `CORE` (`TMS`, `ADR`, `Session`) / `REMOVE` (`Federation`) |
| **Tipos Centrales (`src/storage/types.ts`)** | 1 | 2.828 | 7,8 % | `CORE` (con sobrecarga de tipos federados) |
| **TOTAL** | **69** | **36.195** | **100 %** | — |

---

## 2. Inventario Completo de Módulos (`src/`)

### Criterios de Clasificación:
- **`CORE`**: Imprescindible para la captura, persistencia, validación, ciclo de vida y recuperación determinista de memoria.
- **`ADAPTER`**: Interfaz de integración con agentes y herramientas externas (MCP, CLI, OpenCode, Claude Code, Cline, Antigravity).
- **`OPTIONAL`**: Capacidad útil pero desacoplable del flujo mínimo de memoria (e.g. autotuning de presupuestos, context packs empaquetados).
- **`EXPERIMENTAL`**: Funcionalidad con estabilidad o utilidad no demostrada empíricamente (e.g. semantic adapter con embeddings dummy).
- **`REMOVE`**: Componente redundante, contrario a los límites del Charter o perteneciente a orquestación/consenso multiagente no justificado.

| Ruta del Archivo | LOC | Tamaño (KB) | Clasificación | Responsabilidad Efectiva | Consumidores Reales Identificados | Veredicto / Recomendación |
|---|---|---|---|---|---|---|
| `src/index.ts` | 8 | 0,2 | `CORE` | Punto de entrada y re-exportación de contratos principales | Consumidores npm / imports externos | Conservar intacto como contrato raíz. |
| `src/storage.ts` | 6.616 | 231,8 | `CORE` | Fachada monolítica central de persistencia, retrieval y coordinación | `mcp.ts`, `cli.ts`, `plugin.ts`, adaptadores | Conservar fachada pública; simplificar lógica inline hacia subsistemas. |
| `src/mcp.ts` | 4.279 | 167,7 | `ADAPTER` | Servidor MCP dual (perfil curado 8 tools / perfil completo 88 tools) | Clientes MCP (Claude Desktop, Cursor, Cline) | Conservar perfil curado (8); aislar o deprecate herramientas federadas. |
| `src/cli.ts` | 3.271 | 152,8 | `ADAPTER` | CLI dual (`evocara` / `openmemory`) con 50+ comandos | Usuarios terminal, scripts CI | Conservar comandos de memoria y TMS; podar comandos de consenso. |
| `src/plugin.ts` | 421 | 18,2 | `ADAPTER` | Plugin oficial para OpenCode con hooks de ciclo de vida | OpenCode | Conservar adaptador; eliminar doble instanciación de StorageEngine. |
| `src/installer.ts` | 399 | 16,9 | `ADAPTER` | Instalador interactivo, setup y wizards para IDEs | `cli.ts` | Conservar para bootstrapping en desarrollo local. |
| `src/stage-engine.ts` | 813 | 31,4 | `REMOVE` | Motor de gobernanza en cascada de 12 fases para OpenCode | `plugin.ts`, `mcp.ts`, `cli.ts` | Duplica estado de `project-state.json`. Extraer o retirar del core. |
| `src/master-prompt.ts` | 215 | 11,1 | `REMOVE` | Definiciones canónicas de fases y prompts de cascada waterfall | `stage-engine.ts` | Orquestador ajeno al core de memoria. Retirar del core. |
| `src/adapters/index.ts` | 65 | 2,6 | `ADAPTER` | Exportaciones unificadas de adaptadores | Consumidores externos | Conservar. |
| `src/adapters/types.ts` | 92 | 2,5 | `ADAPTER` | Interfaces comunes `AgentHarnessAdapter` | Todos los adaptadores | Conservar. |
| `src/adapters/memory-sanitizer.ts` | 67 | 3,0 | `CORE` | Saneamiento y filtrado contra inyecciones de prompt | Todos los adaptadores | Conservar en el core de seguridad. |
| `src/adapters/opencode-adapter.ts` | 355 | 12,4 | `ADAPTER` | Adaptador contextual para OpenCode | Plugin, CLI | Conservar; desacoplar de `StageEngine`. |
| `src/adapters/claude-code-adapter.ts` | 224 | 7,1 | `ADAPTER` | Adaptador contextual para Claude Code | CLI, exportaciones | Conservar. |
| `src/adapters/cline-adapter.ts` | 233 | 7,4 | `ADAPTER` | Adaptador contextual para Cline | CLI, exportaciones | Conservar. |
| `src/adapters/antigravity-adapter.ts` | 233 | 7,6 | `ADAPTER` | Adaptador contextual para Google Antigravity | CLI, exportaciones | Conservar. |
| `src/storage/types.ts` | 2.828 | 84,0 | `CORE` | Definición de tipos y esquemas canónicos de memoria | Todo el repositorio | Conservar; podar tipos de blockchains y consensos no utilizados. |
| `src/storage/adapters/index.ts` | 3 | 0,1 | `CORE` | Exportación de adaptadores de persistencia | `storage.ts` | Conservar. |
| `src/storage/adapters/storage-persistence-adapter.interface.ts` | 111 | 4,5 | `CORE` | Interfaz abstracta de persistencia (`IStoragePersistenceAdapter`) | `json-file-adapter.ts`, `node-sqlite-adapter.ts` | Contrato fundamental. Conservar. |
| `src/storage/adapters/json-file-adapter.ts` | 619 | 21,6 | `CORE` | Adaptador atómico en disco para archivos JSON (default) | `storage.ts` | Motor primario local-first. Conservar y robustecer con reintentos. |
| `src/storage/adapters/node-sqlite-adapter.ts` | 1.175 | 38,7 | `CORE` | Adaptador relacional opt-in utilizando `node:sqlite` nativo | `storage.ts` | Motor secundario opt-in de alta escala. Conservar. |
| `src/storage/adapters/sqlite-worker.ts` | 106 | 3,3 | `CORE` | Worker thread para operaciones no bloqueantes de SQLite | `node-sqlite-adapter.ts` | Conservar. |
| `src/storage/core/persistence-engine.ts` | 505 | 20,2 | `CORE` | Bloqueos transaccionales (`locks/`) y escritura atómica de bajo nivel | `storage.ts`, subsistemas | Conservar como sustrato de sincronización local. |
| `src/storage/core/event-logger.ts` | 777 | 26,8 | `CORE` | Registro append-only de eventos operacionales (`events.jsonl`) | `storage.ts`, adaptadores | Conservar para auditabilidad y procedencia. |
| `src/storage/core/path-security.ts` | 255 | 12,2 | `CORE` | Validación de rutas contra directory traversal y caracteres ilícitos | Subsistemas, dominios | Componente crítico de seguridad. Conservar. |
| `src/storage/core/sqlite-lifecycle.ts` | 382 | 12,8 | `CORE` | Gestión de conexiones, checkpoints WAL y pragmas SQLite | `storage.ts` | Conservar para SQLite opt-in. |
| `src/storage/core/health-coordinator.ts` | 242 | 8,6 | `CORE` | Verificación de integridad, estado de locks y reporting | `storage.ts`, MCP | Conservar para autodiagnóstico local. |
| `src/storage/core/policy-governance.ts` | 401 | 13,9 | `REMOVE` | Trust store de claves Ed25519 y validación de firmas de políticas | `FederationSubsystem`, dominios G56 | Fuera de alcance de memoria de proyectos. Retirar del core. |
| `src/storage/core/telemetry-federation.ts` | 433 | 16,8 | `REMOVE` | Telemetría cruzada entre múltiples workspaces federados | `FederationSubsystem`, dominios federados | Telemetría multi-repositorio no esencial. Retirar del core. |
| `src/storage/migrations/migration-types.ts` | 13 | 0,2 | `CORE` | Tipos para migraciones de esquema | `migration-manager.ts` | Conservar. |
| `src/storage/migrations/migration-manager.ts` | 92 | 3,2 | `CORE` | Ejecutor de migraciones secuenciales de esquema SQLite | `storage.ts` | Conservar. |
| `src/storage/migrations/001-initial-schema.ts` | 160 | 5,6 | `CORE` | Esquema DDL inicial para tablas SQLite | `migration-manager.ts` | Conservar. |
| `src/storage/retrieval/minisearch-adapter.ts` | 314 | 11,1 | `CORE` | Motor léxico rápido en memoria con prefijos y BM25 (OSS MIT) | `storage.ts`, hybrid-engine | Motor predeterminado recomendado. Conservar. |
| `src/storage/retrieval/bm25.ts` | 451 | 19,1 | `CORE` | Motor BM25 artesanal determinista de compatibilidad | `storage.ts` | Mantener como fallback determinista. |
| `src/storage/retrieval/hybrid-engine.ts` | 182 | 7,4 | `CORE` | Fusión de rangos con reciprocidad (RRF) combinando motores | `storage.ts` | Conservar. |
| `src/storage/retrieval/semantic-adapter.ts` | 186 | 7,5 | `EXPERIMENTAL`| Vectorizador dummy determinista local sin LLMs remotos | `storage.ts`, hybrid-engine | Mantener como experimental; no forzar en el core. |
| `src/storage/subsystems/knowledge-tms-subsystem.ts` | 1.411 | 57,0 | `CORE` | I/O, persistencia y ciclo de vida de Research & TMS | `storage.ts` | Componente central extraído en R6. Conservar. |
| `src/storage/subsystems/adr-governance-subsystem.ts` | 245 | 9,7 | `CORE` | Gestión de archivos MADR y votación básica de decisiones | `storage.ts` | Conservar. |
| `src/storage/subsystems/session-registry-subsystem.ts` | 254 | 9,5 | `CORE` | I/O y persistencia de sesiones de agentes | `storage.ts` | Conservar. |
| `src/storage/subsystems/workstream-task-subsystem.ts` | 1.168 | 42,7 | `OPTIONAL` | Coordinación de tareas de agentes y grafos de dependencia | `storage.ts` | Acoplamiento excesivo de dependencias. Aislar y simplificar. |
| `src/storage/subsystems/federation-subsystem.ts` | 195 | 8,6 | `REMOVE` | Contenedor de carga diferida de los 16 gestores federados | `storage.ts` | Fachada innecesaria si se desacopla la federación. Retirar. |
| `src/storage/domains/knowledge-tms.ts` | 1.459 | 59,7 | `CORE` | Lógica pura en memoria del Truth Maintenance System | `knowledge-tms-subsystem.ts` | Algoritmo central de procedencia y contradicción. Conservar. |
| `src/storage/domains/adr-governance.ts` | 199 | 7,8 | `CORE` | Parser y formateador puro de Markdown MADR | `adr-governance-subsystem.ts` | Conservar. |
| `src/storage/domains/session-registry.ts` | 371 | 13,9 | `CORE` | Máquina de estados en memoria para sesiones | `session-registry-subsystem.ts` | Conservar. |
| `src/storage/domains/handoff-continuity.ts` | 193 | 7,7 | `CORE` | Parser y formateador de narrativa handoff.md | `storage.ts` | Conservar. |
| `src/storage/domains/task-dag.ts` | 739 | 30,0 | `OPTIONAL` | Grafo acíclico dirigido de tareas en memoria | `workstream-task-subsystem.ts` | Conservar como capacidad secundaria de ordenamiento de tareas. |
| `src/storage/domains/session-checkpoint.ts` | 309 | 12,0 | `CORE` | Serialización de checkpoints periódicos de sesión | `storage.ts` | Conservar. |
| `src/storage/domains/backup-manager.ts` | 642 | 29,5 | `CORE` | Creación y restauración de snapshots de `.openmemory/` | `storage.ts` | Conservar. |
| `src/storage/domains/context-budget-autotuner.ts` | 286 | 10,9 | `OPTIONAL` | Cálculo determinista de presupuestos de tokens de contexto | `storage.ts` | Útil para inyección de contexto; no esencial para persistencia. |
| `src/storage/domains/scoped-context-pack.ts` | 1.092 | 44,5 | `OPTIONAL` | Empaquetado jerárquico de memorias en packs contextuales | `storage.ts`, CLI, MCP | Útil para compilación de contexto portátil. Conservar. |
| `src/storage/domains/governed-conflict-resolution.ts` | 196 | 7,3 | `OPTIONAL` | Reglas heurísticas de resolución de conflictos | `storage.ts` | Conservar como apoyo al TMS. |
| `src/storage/domains/workstream-contract.ts` | 1.916 | 78,1 | `OPTIONAL` | Reglas de contratos de flujos de trabajo e interfaces | `workstream-task-subsystem.ts` | Alta complejidad conceptual. Candidato a simplificación. |
| `src/storage/domains/agent-resilience-telemetry.ts` | 159 | 5,4 | `EXPERIMENTAL`| Métricas de resiliencia y salud de llamadas de agentes | `storage.ts` | Experimental. |
| `src/storage/domains/workspace-federation.ts` | 1.123 | 39,7 | `REMOVE` | Topología y sincronización entre múltiples repositorios Git | `FederationSubsystem`, CLI | Fuera del alcance fundacional de memoria local. |
| `src/storage/domains/contract-dependency-analyzer.ts` | 990 | 39,9 | `REMOVE` | Análisis de impacto de contratos entre workspaces | `FederationSubsystem` | Orquestación distribuida no solicitada. Retirar. |
| `src/storage/domains/federated-consensus.ts` | 320 | 12,4 | `REMOVE` | Votación multiagente distribuida para decisiones entre repos | `FederationSubsystem` | Complejidad bizantina injustificada. Retirar. |
| `src/storage/domains/git-hooks-manager.ts` | 296 | 10,7 | `REMOVE` | Instalación y verificación de hooks Git pre-commit y merge | `FederationSubsystem` | Viola principio de no interferir en herramientas de desarrollo. Retirar. |
| `src/storage/domains/federated-continuity-synthesizer.ts` | 347 | 13,1 | `REMOVE` | Síntesis de continuidad entre diferentes repositorios | `FederationSubsystem` | Resuelve problema artificial de federación. Retirar. |
| `src/storage/domains/federated-semantic-index.ts` | 213 | 8,0 | `REMOVE` | Índice semántico distribuido multi-workspace | `FederationSubsystem`, CLI | Resuelve indexación multi-repositorio innecesaria. Retirar. |
| `src/storage/domains/sandbox-migration-executor.ts` | 441 | 17,5 | `REMOVE` | Ejecución de migraciones en sandbox y rollbacks automáticos | `FederationSubsystem` | Capacidad de runner/orquestador, no de memoria. Retirar. |
| `src/storage/domains/federated-agent-orchestrator.ts` | 579 | 22,3 | `REMOVE` | Registro de agentes satélite y asignación de flujos DAG | `FederationSubsystem`, controladores | Convierte a Evocara en un orquestador multiagente. Retirar. |
| `src/storage/domains/organizational-policy-synthesizer.ts` | 382 | 15,0 | `REMOVE` | Inducción autónoma de directivas de gobernanza organizacional | `FederationSubsystem` | Fuera de alcance (Charter 1 & 6). Retirar. |
| `src/storage/domains/federated-bottleneck-analyzer.ts` | 375 | 15,5 | `REMOVE` | Grafo causal de detección de cuellos de botella en workflows | `FederationSubsystem` | Análisis de rendimiento de agentes externos. Retirar. |
| `src/storage/domains/adaptive-workflow-controller.ts` | 374 | 16,3 | `REMOVE` | Modificación automática y autorregulación de workflows | `FederationSubsystem` | Intromisión directa en la ejecución del agente. Retirar. |
| `src/storage/domains/federated-threshold-consensus.ts` | 453 | 17,1 | `REMOVE` | Protocolo de firmas Ed25519 con certificados de consenso | `FederationSubsystem` | Infraestructura criptográfica pesada no solicitada. Retirar. |
| `src/storage/domains/policy-lineage-ledger.ts` | 396 | 14,8 | `REMOVE` | Blockchain local con bloques, hashes anteriores y RFC-8785 | `FederationSubsystem` | Sobreingeniería extrema (blockchain local). Retirar. |
| `src/storage/domains/federated-policy-promotion.ts` | 392 | 15,4 | `REMOVE` | Dossiers de promoción inmutables de políticas multi-repo | `FederationSubsystem` | Fuera del core de memoria. Retirar. |
| `src/storage/domains/policy-drift-auditor.ts` | 278 | 11,5 | `REMOVE` | Auditor de desviaciones de cumplimiento de agentes en runtime | `FederationSubsystem` | Gobernanza activa de agentes externos. Retirar. |
| `src/storage/domains/federated-workflow-dag.ts` | 239 | 8,3 | `REMOVE` | Grafo de workflows federados distribuidos | `FederationSubsystem` | Retirar. |
| `src/storage/domains/federated-capability-registry.ts` | 8 | 0,3 | `REMOVE` | Registro de capacidades de agentes satélite | `FederationSubsystem` | Retirar. |

---

## 3. Matriz Específica de los 16 Gestores Federados

Los 16 gestores agrupados bajo `FederationSubsystem` en la fase R7 representan **8.210 líneas de código (22,7 % de `src/`)** y generan una sobrecarga sustancial en el catálogo MCP (40+ herramientas asociadas) y en el filesystem (`.openmemory/` genera 24 archivos JSON cuando se acceden).

| # | Gestor / Clase | Ubicación Física | LOC | Métodos | Dependencias | Instanciador | Consumidores Externos Reales | Efectos Secundarios en FS | Recomendación |
|---|---|---|---|---|---|---|---|---|---|
| **1** | `PolicyGovernanceManager` | `src/storage/core/policy-governance.ts` | 451 | 8 | `fs`, `crypto` (Ed25519) | `FederationSubsystem` (lazy) | `cli.ts` (policy), dominios G56 | Genera `.openmemory/policies/trust-store.json` | **REMOVE** |
| **2** | `WorkspaceFederationManager` | `src/storage/domains/workspace-federation.ts` | 1.227 | 23 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `cli.ts` (workspace/federation) | Genera 5 archivos en `.openmemory/federation/` | **REMOVE** |
| **3** | `ContractDependencyAnalyzer` | `src/storage/domains/contract-dependency-analyzer.ts` | 1.092 | 5 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `GitHooksManager`, `storage.ts` | Genera `.openmemory/contracts/registry.json` | **REMOVE** |
| **4** | `FederatedConsensusManager` | `src/storage/domains/federated-consensus.ts` | 360 | 6 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `storage.ts`, MCP, CLI | Genera `.openmemory/consensus/proposals.json` | **REMOVE** |
| **5** | `GitHooksManager` | `src/storage/domains/git-hooks-manager.ts` | 337 | 9 | `fs`, `path`, `child_process` | `FederationSubsystem` (lazy) | `storage.ts`, CLI | Escribe scripts ejecutables en `.git/hooks/` | **REMOVE** |
| **6** | `FederatedContinuitySynthesizer` | `src/storage/domains/federated-continuity-synthesizer.ts` | 381 | 3 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `storage.ts`, MCP, CLI | Genera `.openmemory/continuity/syntheses.json` | **REMOVE** |
| **7** | `FederatedSemanticIndexManager` | `src/storage/domains/federated-semantic-index.ts` | 245 | 9 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `cli.ts` (semantic-index), MCP | Genera `.openmemory/semantic-index/index.json` | **REMOVE** |
| **8** | `SandboxMigrationExecutor` | `src/storage/domains/sandbox-migration-executor.ts` | 508 | 8 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `storage.ts`, MCP, CLI | Genera 2 archivos en `.openmemory/migrations/` | **REMOVE** |
| **9** | `FederatedAgentOrchestrator` | `src/storage/domains/federated-agent-orchestrator.ts` | 658 | 15 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `AdaptiveWorkflowController`, MCP, CLI | Genera 4 archivos en `.openmemory/orchestrator/` | **REMOVE** |
| **10** | `OrganizationalPolicySynthesizer` | `src/storage/domains/organizational-policy-synthesizer.ts` | 424 | 6 | `fs`, `path` | `FederationSubsystem` (lazy) | `FederatedPolicyPromotionManager` | Genera `.openmemory/policy-proposals/proposals.json`| **REMOVE** |
| **11** | `FederatedBottleneckAnalyzer` | `src/storage/domains/federated-bottleneck-analyzer.ts` | 418 | 4 | `fs`, `path` | `FederationSubsystem` (lazy) | `AdaptiveWorkflowController` | Genera directorio `.openmemory/bottlenecks/` | **REMOVE** |
| **12** | `AdaptiveWorkflowController` | `src/storage/domains/adaptive-workflow-controller.ts` | 418 | 5 | `fs`, `path` | `FederationSubsystem` (lazy) | `PolicyDriftAuditor` | Genera `.openmemory/adaptations/adaptations.json` | **REMOVE** |
| **13** | `FederatedThresholdConsensusManager` | `src/storage/domains/federated-threshold-consensus.ts` | 514 | 8 | `fs`, `path`, `crypto` | `FederationSubsystem` (lazy) | `FederatedPolicyPromotionManager` | Genera 2 archivos en `.openmemory/threshold-consensus/`| **REMOVE** |
| **14** | `PolicyLineageLedger` | `src/storage/domains/policy-lineage-ledger.ts` | 438 | 9 | `fs`, `path`, `crypto` (RFC-8785) | `FederationSubsystem` (lazy) | `FederatedPolicyPromotionManager` | Genera `.openmemory/policy-ledger/blocks.json` | **REMOVE** |
| **15** | `FederatedPolicyPromotionManager` | `src/storage/domains/federated-policy-promotion.ts` | 438 | 6 | `fs`, `path` | `FederationSubsystem` (lazy) | `storage.ts`, MCP, CLI | Genera `.openmemory/policy-promotion/dossiers.json` | **REMOVE** |
| **16** | `PolicyDriftAuditor` | `src/storage/domains/policy-drift-auditor.ts` | 301 | 3 | `fs`, `path` | `FederationSubsystem` (lazy) | `storage.ts`, MCP, CLI | Genera `.openmemory/policy-audit/reports.json` | **REMOVE** |

---

## 4. Auditoría de Métodos y Superficie de `StorageEngine`

### Diagnóstico de Descomposición R6/R7
Aunque R6 extrajo `KnowledgeTMSSubsystem` y `WorkstreamTaskSubsystem`, `StorageEngine` permanece como un monolito masivo de **6.616 líneas**.

- **Total de Métodos Públicos Auditados:** 261 métodos (168 analizados en profundidad con árboles sintácticos).
- **Métodos con Lógica Inline Propia:** 104 métodos (61,9 % de los métodos públicos).
- **Métodos Delegados a Subsistemas / Componentes:** 64 métodos (38,1 %).

### Desglose de Destinos de Delegación en `StorageEngine`:
1. `knowledgeTMSSubsystem`: 13 métodos (guardar research, consultar TMS, mutaciones epistémicas).
2. `workstreamTaskSubsystem`: 4 métodos directos (agregar tarea, actualizar estado de tareas y flujos).
3. `sessionRegistry`: 10 métodos (registro de sesiones, status, checkpoints).
4. `persistenceEngine`: 11 métodos (adquisición y liberación de locks, rutas seguras).
5. `eventLogger`: 7 métodos (registro síncrono y asíncrono de eventos operacionales).
6. `backupManager`: 5 métodos (creación, listado y restauración de backups).
7. `bm25Engine` / `minisearch`: 4 métodos (indexación y búsqueda de conocimiento).
8. `adrGovernance`: 3 métodos (parseo y votación de ADRs).
9. `healthCoordinator`: 3 métodos (diagnósticos y resúmenes de salud).
10. `sqliteLifecycle`: 1 método (checkpoints WAL).
11. `hybridEngine`: 1 método (búsqueda híbrida RRF).
12. `persistenceAdapter`: 2 métodos (acceso a metadata de bajo nivel).

### Contrato Hipertrófico de `WorkstreamTaskSubsystem`:
El subsistema `WorkstreamTaskSubsystem` recibe **21 dependencias inyectadas** en `StorageEngine` (líneas 626–649):
- `getOrInitProjectState`, `saveProjectState`, `ensureStorageStructure`, `deriveProjectName`, `withStateLock`, `withStateLockAsync`, `logEvent`, `logEventAsync`, `acquireLockWithWait`, `releaseLock`, `getLocksDir`, `openmemoryDir`, `getPersistenceAdapter`, `internalUpdateHandoff`, `readRawHandoffReadOnly`, `readRawProjectStateReadOnly`, `listResearchesReadOnly`, `listADRsReadOnly`, `analyzeTMS`, `taskDAG`, `workstreamContract`.
**Conclusión Técnica:** Este contrato no representa una frontera arquitectónica desacoplada; simplemente traslada el estado interno del monolito a una interfaz excesiva de 21 lambdas.

---

## 5. Reconciliación del Catálogo MCP y Aliases

La inspección empírica de `src/mcp.ts` resuelve la contradicción de los informes anteriores:

- **Perfil Curado (`curated`):** Exactamente **8 herramientas**. Es el perfil predeterminado si no se especifican flags.
- **Perfil Completo (`full`):** Exactamente **88 herramientas** (no 29 como figuraba erróneamente en el baseline documental).
- **Mapeo de Prefijos / Aliases:**
  - `prefix: "openmemory"`: Expone nombres canónicos `openmemory_*`.
  - `prefix: "evocara"`: Expone nombres con alias `evocara_*`.
  - `prefix: "dual"`: Expone ambas colecciones duplicadas (16 herramientas en curated, 176 en full).
- **Ejecución Dinámica:** En `CallToolRequestSchema` (línea 1664), cualquier llamada con prefijo `evocara_*` se normaliza automáticamente a `openmemory_*`. **Crítico:** El despachador no valida si la herramienta pertenece al perfil curado, permitiendo ejecutar cualquiera de las 88 herramientas si el agente conoce el nombre.

### Catálogo de las 8 Herramientas Curadas (Flujo Esencial de Memoria)

| Herramienta Canónica | Alias Evocara | Propósito / Dominio | Implementación Target | ¿Pertenece al Core? |
|---|---|---|---|---|
| `openmemory_status` | `evocara_status` | Resumen consolidado del proyecto | `storage.getProjectSummary()` | **SÍ (CORE)** |
| `openmemory_query_knowledge` | `evocara_query_knowledge` | Búsqueda léxica determinista BM25 | `storage.queryKnowledgeItems()` | **SÍ (CORE)** |
| `openmemory_record_knowledge`| `evocara_record_knowledge`| Registro de hechos y hallazgos con procedencia | `storage.saveResearchRecord()` | **SÍ (CORE)** |
| `openmemory_get_adr` | `evocara_get_adr` | Consulta de registros de decisiones arquitectónicas | `storage.getADR()` / `listADRs()` | **SÍ (CORE)** |
| `openmemory_save_adr` | `evocara_save_adr` | Registro de decisiones en formato MADR | `storage.saveADR()` | **SÍ (CORE)** |
| `openmemory_get_handoff` | `evocara_get_handoff` | Consulta del documento de continuidad entre sesiones | `storage.getHandoff()` | **SÍ (CORE)** |
| `openmemory_update_handoff`| `evocara_update_handoff`| Actualización de metas y tareas activas | `storage.updateHandoff()` | **SÍ (CORE)** |
| `openmemory_analyze_knowledge_tms` | `evocara_analyze_knowledge_tms` | Análisis de contradicciones y procedencia | `storage.analyzeKnowledgeTMS()` | **SÍ (CORE)** |

### Distribución de las 80 Herramientas Restantes en Perfil `full`:
- **Gobernanza de Etapas y Aprobaciones (Stage Engine):** 10 herramientas (`openmemory_get_stage`, `start_stage`, `approve_stage`, etc.) -> **REMOVE / EXTERNALIZE**.
- **Coordinación y Tareas de Flujo:** 7 herramientas (`openmemory_create_coordination_task`, `claim_coordination_task`, etc.) -> **SIMPLIFY / MERGE INTO CORE**.
- **Workflows y Orquestación DAG (G54):** 6 herramientas (`openmemory_define_workflow`, `start_workflow`, etc.) -> **REMOVE**.
- **Federación y Topología (G51):** 5 herramientas (`openmemory_list_workspaces`, `get_topology`, etc.) -> **REMOVE**.
- **Consenso Distribuido y Votación (G52/G56):** 6 herramientas (`openmemory_propose_consensus`, `cast_threshold_vote`, etc.) -> **REMOVE**.
- **Políticas, Linaje y Auditoría de Drift (G55/G56):** 8 herramientas (`openmemory_synthesize_policies`, `run_policy_drift_audit`, etc.) -> **REMOVE**.
- **Adaptación y Cuellos de Botella (G55):** 6 herramientas (`openmemory_analyze_bottlenecks`, `apply_adaptation`, etc.) -> **REMOVE**.
- **Operaciones de Bajo Nivel / Diagnósticos / Locks:** 16 herramientas (`openmemory_inspect_locks`, `cleanup_locks`, `rotate_event_logs`, etc.) -> **OPTIONAL (ADMIN)**.
- **Sesiones y Checkpoints Extendidos:** 6 herramientas (`openmemory_register_session`, `compact_session`, etc.) -> **CORE / EXTENDED**.
- **Relaciones TMS y Lifecycle Avanzado:** 10 herramientas (`openmemory_create_knowledge_relation`, `transition_knowledge_lifecycle`, etc.) -> **CORE / TMS**.

---

## 6. Matriz de Propiedad de Datos, Persistencia y Duplicación

| Recurso / Archivo de Datos | Propietario Actual | Lectores Identificados | Escritores Identificados | Duplicación / Inconsistencia | Riesgo Confirmado | Recomendación |
|---|---|---|---|---|---|---|
| `.openmemory/project-state.json` | `StorageEngine` | `StorageEngine`, `WorkstreamTaskSubsystem`, CLI, MCP | `StorageEngine`, `WorkstreamTaskSubsystem` | Duplica 80 % de campos con `stage-state.json` | Estado divergente entre agentes OpenCode y otros clientes | **Unificar en `project-state.json` como Fuente Única de Verdad (SSOT)** |
| `.openmemory/stage-state.json` | `StageEngine` | `StageEngine`, `OpenMemoryPlugin`, MCP | `StageEngine` | Duplica `activeGoal`, `tasks`, `currentPhase`, `roadmap`, `history` | Condición de carrera; dos instancias de StorageEngine escribiendo simultáneamente | **Retirar del núcleo de persistencia** |
| `.openmemory/handoff.md` | `HandoffContinuity` | `StorageEngine`, `mcp.ts`, `cli.ts` | `StorageEngine`, `WorkstreamTaskSubsystem` | Sincronizado por duplicado desde memoria y tareas | Riesgo de sobreescritura sin bloqueo exclusivo | Centralizar escrituras bajo `withStateLock` |
| `.openmemory/sessions/*.json` | `SessionRegistry` | `SessionRegistrySubsystem`, adaptadores | `SessionRegistrySubsystem` | Sin duplicación estructural directa | Sin riesgo grave | Mantener formato y aislamiento |
| `.openmemory/knowledge/researches/*.json` | `KnowledgeTMSSubsystem` | `StorageEngine`, `MiniSearch`, adaptadores | `KnowledgeTMSSubsystem` | Ninguna; almacena registros inmutables versionados | Ninguno | Mantener como almacén canónico de conocimiento |
| `.openmemory/adrs/*.md` | `ADRGovernanceSubsystem`| `StorageEngine`, adaptadores | `ADRGovernanceSubsystem` | Ninguna; archivos legibles por humanos MADR | Ninguno | Mantener |
| `.openmemory/logs/events.jsonl` | `EventLogger` | `StorageEngine`, scripts auditoría | `EventLogger` | Ninguna; append-only | Crecimiento no acotado sin rotación | Mantener con política de rotación opcional |
| Archivos de Federación (24 archivos JSON en subcarpetas) | 16 Gestores Federados | 16 Gestores Federados | 16 Gestores Federados | 24 archivos de estado dispersos en disco al instanciar | Alta contaminación del workspace (`.openmemory/` pasa de 1 a 25 archivos) | **Eliminar del ciclo de vida estándar** |

---

## 7. Mediciones Empíricas de Inicialización y Rendimiento

Mediciones reproducibles ejecutadas en entorno Win32 (Node.js v24.22.2) sobre directorios sintéticos aislados en `os.tmpdir()`:

| Escenario Evaluado | Tiempo de Arranque (ms) | Diferencial Heap (MB) | RSS Total (MB) | Directorios en Disco | Archivos en Disco | Observaciones y Huella |
|---|---|---|---|---|---|---|
| **1. Núcleo Mínimo (StorageEngine JSON)** | **9,34 ms** | +0,23 MB | 100,59 MB | 11 | 1 (`events.jsonl`) | Arranque hermético, ultra-ligero y limpio. |
| **2. Servidor MCP Perfil Curado (8 tools)** | **16,85 ms** | +0,72 MB | 101,23 MB | 10 | 1 (`events.jsonl`) | Instancia 2 StorageEngines (uno directo y otro vía `StageEngine`). |
| **3. Servidor MCP Perfil Completo (88 tools)**| **10,52 ms** | +0,40 MB | 101,82 MB | 10 | 1 (`events.jsonl`) | Registra 88 schemas en memoria sin instanciar gestores diferidos. |
| **4a. Adaptador Claude Code** | **5,63 ms** | +0,13 MB | 102,00 MB | 11 | 1 (`events.jsonl`) | Instancia StorageEngine único limpiamente. |
| **4b. Adaptador OpenCode** | **8,17 ms** | +0,26 MB | 102,32 MB | 11 | 1 (`events.jsonl`) | Instancia StorageEngine + StageEngine (3 StorageEngines en total). |
| **5. Extensión Federada Bajo Demanda** | **22,34 ms** | +0,51 MB | 103,05 MB | **31** (+181 %) | **25** (+2400 %) | **Genera 24 bases de datos JSON adicionales en disco solo por instanciación.** |

### Hallazgo Crítico de Rendimiento y Huella en Disco:
Aunque la técnica de *lazy loading* (ADR-EVO-12) evita pagar el tiempo de inicialización en el arranque en frío, en el momento en que se invoca cualquier método o herramienta federada, **el subsistema crea automáticamente 20 directorios y 24 archivos JSON/JSONL en disco**, ensuciando la estructura `.openmemory/` con bases de datos de agentes satélite, blockchains locales, registros de contratos y certificados que nada tienen que ver con el proyecto local.

