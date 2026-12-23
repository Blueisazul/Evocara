# Matriz del Contrato MCP (MCP Contract Matrix) — Evocara

- **Fecha:** 7 de noviembre de 2026
- **Versión Objetivo:** v1.0.0 LTS (Certificación WO-EVO-08-LTS)
- **Estado de Contrato:** `FROZEN_LTS` (Congelación de Contratos Públicos)
- **Versión de Especificación MCP:** MCP 2024-11-05 (`@modelcontextprotocol/sdk`)
- **Total de Herramientas en Catálogo Completo:** 88 operaciones canónicas
- **Herramientas en Perfil Curado:** 8 operaciones lógicas esenciales (`PUBLIC_STABLE`)
- **Herramientas Exclusivas de Perfil Completo:** 80 operaciones avanzadas (`PUBLIC_COMPATIBILITY`)
- **Aliases Heredados no Listados (Legacy Handlers):** 6 operaciones adicionales (`PUBLIC_COMPATIBILITY`)
- **Total de Definiciones Literales en Código (`src/mcp.ts`):** 96 (8 en `CURATED_MCP_TOOLS` + 88 en `fullTools`)
- **Total de Operaciones Invocables en `tools/call`:** 94 operaciones (88 canónicas + 6 aliases heredados)

---

## 1. Principios Contractuales, Gobernanza y Niveles de Estabilidad

### 1.1. Niveles de Estabilidad de Contratos (API & MCP Tiers)

Evocara v1.0 LTS clasifica formalmente sus contratos de interfaz pública en cinco niveles:

| Nivel de Estabilidad | Alcance y Contratos | Garantía LTS | Política de Cambio |
|---|---|---|---|
| **`PUBLIC_STABLE`** | • 8 Herramientas MCP del Perfil Curado (`evocara_*` / `openmemory_*`)<br>• Métodos del núcleo de `StorageEngine`: WorkstreamState (`getWorkstream`, `updateWorkstream`), ScopedContextPack (`getContextPack`), KnowledgeTMS (`recordKnowledge`, `queryKnowledge`, `getKnowledgeItem`), Sessions (`registerSession`, `getSession`, `listSessions`), ADRs (`saveAdr`, `getAdr`, `listAdrs`), SQLite Wal Checkpointing (`walCheckpoint`).<br>• CLI binarios: `evocara` y `openmemory`. | Contrato inmutable durante todo el ciclo de vida v1.x LTS. Cero breaking changes. | Solo adiciones retrocompatibles en minor (`1.x.0`) o parches de seguridad/corrección (`1.0.x`). |
| **`PUBLIC_COMPATIBILITY`** | • 80 Herramientas MCP avanzadas del perfil `full` (federación, consenso, auditoría, migración sandbox, linaje, etc.).<br>• Dual Aliases (`openmemory_*` delegando a `evocara_*`).<br>• 6 Handlers legacy no listados en `tools/list` (`claim_task`, `update_task`, `delegate_task`, etc.). | Preservación de firmas, semántica y ejecución en `tools/call`. La resolución se delega internamente a subsistemas desacoplados (`FederationSubsystem`). | No se eliminarán durante v1.x. Si alguna capacidad se marca para discontinuación, requerirá al menos 1 minor LTS de advertencia. |
| **`INTERNAL`** | • Subsistemas modulares (`src/storage/subsystems/*`): `ADRGovernanceSubsystem`, `SessionRegistrySubsystem`, `KnowledgeTMSSubsystem`, `WorkstreamTaskSubsystem`, `FederationSubsystem`.<br>• Clases internas: `PersistenceEngine`, `EventLogger`, adapters y helpers internos. | Sin garantía de estabilidad externa. Diseñados para consumo privado de `StorageEngine`. | Sujetos a refactorización y optimización interna sin alterar contratos públicos. |
| **`EXPERIMENTAL`** | • Características bajo feature flags o adaptadores en evaluación continua (e.g. semantic embeddings vectoriales externos). | Sin garantía de estabilidad. | Pueden evolucionar o retirarse en revisiones menores. |
| **`DEPRECATED`** | • Módulos heredados marcados como stubs (e.g. `src/storage/domains/federated-capability-registry.ts`). | Mantenidos como stubs pasivos no funcionales o redirigidos para evitar SyntaxError o import failures. | Programados para remoción definitiva en v2.0.0. |

### 1.2. Política de Versionado SemVer y Deprecación para v1.0 LTS
- **SemVer 2.0.0 Estricto:** Evocara sigue `MAJOR.MINOR.PATCH`.
  - `PATCH` (1.0.x): Corrección de defectos, mejoras de rendimiento, parches de seguridad, sin alterar esquemas ni contratos.
  - `MINOR` (1.x.0): Nuevas capacidades opcionales, extensiones de esquemas hacia adelante sin romper compatibilidad existente.
  - `MAJOR` (2.0.0): Rompimiento planificado de contratos obsoletos o cambios estructurales profundos.
- **Ventana de Deprecación:** Ningún contrato `PUBLIC_STABLE` ni `PUBLIC_COMPATIBILITY` será retirado en la serie 1.x. Toda intención de cambio breaking en v2.0 se anunciará con al menos 6 meses de anticipación y advertencias de deprecación visibles en logs y diagnósticos.

### 1.3. Descubrimiento (`tools/list`) vs. Ejecución (`tools/call`)
Existe una distinción conceptual y funcional estricta en la arquitectura MCP de Evocara:

| Mecanismo | Responsabilidad | Comportamiento |
|---|---|---|
| **`tools/list`** | **Descubrimiento y Visibilidad** | Filtra qué herramientas se publicitan al cliente LLM en el handshake inicial para preservar la ventana de contexto. En `profile: "curated"` expone 8 herramientas (16 en modo dual). En `profile: "full"` expone 88 herramientas (176 en modo dual). |
| **`tools/call`** | **Despacho y Ejecución** | Despacha la llamada al handler correspondiente. **NO restringe la ejecución según el perfil activo**. Cualquier cliente puede invocar directamente cualquiera de las 94 operaciones lógicas implementadas (utilizando nombre canónico `evocara_*` o alias `openmemory_*`), garantizando compatibilidad retrospectiva 100%. |

> [!IMPORTANT]
> **El perfil curado NO es un mecanismo de seguridad ni de control de acceso (autorización).** Su función es puramente de optimización de carga cognitiva y economía de tokens. Evocara no impone restricciones de permisos a través de perfiles MCP. La autorización a nivel de sesión se valida dentro de los métodos individuales de `StorageEngine` cuando corresponde (por ejemplo, validando `sessionId` y `agentId`).

---

## 2. Reconciliación Metodológica Exhaustiva de Cifras: 8, 42, 80, 88, 94, 95, 96 y 176

Para eliminar cualquier ambigüedad en los informes técnicos y documentos del repositorio:

1. **8 Herramientas Curadas:** Definidas en el array [`CURATED_MCP_TOOLS`](file:///C:/OpenMemory/OpenMemory/src/mcp.ts#L105). Representan el núcleo esencial de memoria persistente local-first.
2. **80 Herramientas Exclusivas del Catálogo Completo:** El conjunto de herramientas avanzadas presentes en el perfil `full` que no forman parte del perfil curado ($88 - 8 = 80$, cubriendo federación, gobernanza, consenso, auditoría, linaje y migraciones).
3. **88 Herramientas Canónicas del Catálogo Completo:** Definidas en el array local `fullTools` dentro de `createMCPServer` ([`src/mcp.ts#L314`](file:///C:/OpenMemory/OpenMemory/src/mcp.ts#L314)). Incluyen las 8 herramientas curadas y las 80 herramientas avanzadas ($8 + 80 = 88$).
4. **42 Herramientas (Cifra Histórica del Hito G27):** En el hito G27 (cuando se introdujo el perfilado curado de 8 herramientas), el catálogo completo contaba inicialmente con 42 herramientas. Posteriormente, la evolución de los hitos G40 a G56 incorporó 46 herramientas adicionales de Workstream, orquestación DAG, libro mayor de políticas y consenso Ed25519, elevando el catálogo completo de 42 a 88 herramientas. Algunas menciones históricas en tablas antiguas hacían referencia a esta cifra previa de G27.
5. **6 Aliases Heredados no Anunciados:** En el switch de `CallToolRequestSchema`, existen 6 casos legacy que aceptan nombres antiguos de tareas y linaje y los delegan transparentemente sin anunciarse en `tools/list`:
   - `openmemory_claim_task` (delega a `openmemory_claim_coordination_task`)
   - `openmemory_update_task` (delega a `openmemory_update_coordination_task`)
   - `openmemory_delegate_task` (delega a `openmemory_delegate_coordination_task`)
   - `openmemory_delegate_coordination_task` (variante de compatibilidad)
   - `openmemory_sync_task_graph` (sincronización de grafo de tareas)
   - `openmemory_explain_lineage` (delega a `openmemory_explain_provenance`)
6. **94 Operaciones Lógicas Invocables en `tools/call`:** La suma de las 88 herramientas canónicas y los 6 aliases heredados ($88 + 6 = 94$).
7. **95 Casos `case` en `CallToolRequestSchema`:** 94 casos con prefijo `openmemory_*` + 1 caso explícito `evocara_query_knowledge` = 95 declaraciones `case`. Todas las demás llamadas `evocara_*` son normalizadas dinámicamente mediante `request.params.name.replace(/^evocara_/, "openmemory_")`.
8. **96 Definiciones Físicas Literales en Código:** La suma física de los objetos `{ name: "openmemory_...", ... }` declarados en código fuente TypeScript (8 en `CURATED_MCP_TOOLS` + 88 en `fullTools` = 96).
9. **16 y 176 Herramientas Anunciadas en Modo Dual (`prefix: "dual"`):** En modo dual, cada herramienta se anuncia dos veces (con prefijo canónico `evocara_*` y con prefijo heredado `openmemory_*`):
   - Modo Curado Dual: $8 \times 2 = 16$.
   - Modo Completo Dual: $88 \times 2 = 176$.
10. **Prueba Automatizada de Reconciliación:** La suite de prueba [.work/experiments/test-mcp-inventory-reconciliation.js](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-inventory-reconciliation.js) valida automáticamente la correspondencia matemática de todas estas cifras directamente contra el código compilado y el AST de `src/mcp.ts`.

---

## 3. Estado de Certificación e Interoperabilidad con Clientes MCP

### 3.1. Matriz de Validación y Clasificación por Cliente

En el marco de la certificación `WO-EVO-08-LTS`, la interoperabilidad de Evocara se evaluó frente a los clientes MCP de referencia distinguiendo con rigor entre cliente real en ejecución y arnés protocolar:

| Cliente MCP | Configuración Canónica Generada | Estado de Certificación | Estado en Entorno Local | Modo de Transporte / Perfil | Evidencia de Validación |
|---|---|:---:|:---:|---|---|
| **OpenCode** | [`docs/examples/mcp-clients/opencode.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/opencode.json) | **`PASS_REAL_CLIENT`** | **INSTALLED** (v1.19.0) | STDIO real (`node dist/src/cli.js mcp --profile=curated`) | CLI OpenCode v1.19.0 ejecutó con éxito el flujo E2E contra Evocara sobre JSON y SQLite (`.work/test-consumer-integration-e2e.ts`). |
| **Claude Desktop** | [`docs/examples/mcp-clients/claude_desktop_config.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/claude_desktop_config.json) | **`PASS_PROTOCOL_HARNESS`** | **NOT_INSTALLED** | STDIO JSON-RPC 2.0 estándar / `profile: curated` | Validado 6/6 en suite cruzada [test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts). Binario interactivo de escritorio ausente en el entorno del sistema. |
| **Cursor** | [`docs/examples/mcp-clients/cursor_mcp.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/cursor_mcp.json) | **`PASS_PROTOCOL_HARNESS`** | **NOT_INSTALLED** | STDIO JSON-RPC 2.0 estándar / `profile: curated` | Validado 6/6 en suite cruzada [test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts). Directorio residual detectado en `%APPDATA%\Cursor`, binario `cursor` no presente en PATH ni en AppData. |
| **Cline** | [`docs/examples/mcp-clients/cline_mcp_settings.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/cline_mcp_settings.json) | **`PASS_PROTOCOL_HARNESS`** | **NOT_INSTALLED** | STDIO JSON-RPC 2.0 estándar / `profile: curated` | Validado 6/6 en suite cruzada [test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts). Extensión no instalada en VS Code ni disponible como CLI independiente. |

### 3.2. Escenarios de Certificación Protocolar Aprobados (6/6 PASS - 100%)
La suite automatizada [.work/experiments/test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts) ejecutó los siguientes 5 escenarios con el SDK oficial `@modelcontextprotocol/sdk/client/index.js` y `StdioClientTransport`:
1. **Escenario 1A:** Handshake inicial en perfil curado (`--profile=curated`). Descubrimiento exacto de 8 herramientas esenciales (`openmemory_*`).
2. **Escenario 1B:** Handshake en perfil catálogo completo (`--profile=full`). Descubrimiento de 88 herramientas canónicas.
3. **Escenario 2:** Persistencia intersesión y procedencia entre procesos independientes. Registro de sesión, grabación de decisión (`openmemory_record_knowledge`), cierre ordenado de transporte, reconexión de un nuevo cliente sobre el mismo almacén y recuperación íntegra de la decisión y metadatos bi-temporales.
4. **Escenario 3:** Continuidad operativa, WorkstreamState y ScopedContextPack. Inicialización de Workstream, registro de ADR, ensamblado de ScopedContextPack con aislamiento de prioridades (Prioridad 1: Workstream, Prioridad 2: Decisión activa).
5. **Escenario 4:** Ciclo de vida y cierre limpio de transporte. Cierre sin procesos huérfanos ni contención de descriptores de archivos (`EBUSY`), eliminación atómica y limpia del directorio temporal sin bloqueos residuales.
6. **Escenario 5:** Paridad de alias duales (`evocara_*` y `openmemory_*`) e invocación desacoplada en `tools/call`. Ejecución exitosa de herramientas del catálogo completo (`openmemory_health_summary`) en servidores inicializados con `--profile=curated`.

---

## 4. Métricas de Reducción de Carga: Bytes vs. Tokens

Las mediciones del handshake `tools/list` son:

| Configuración | Herramientas Anunciadas | Carga JSON (Bytes) | Caracteres | Tokens Estimados (~4 chars/token) |
|---|:---:|:---:|:---:|:---:|
| **Curated (openmemory — Default)** | **8** | **5.576 B** | 5.576 | **~1.394** |
| Curated (evocara) | 8 | 5.552 B | 5.552 | ~1.388 |
| **Curated (dual)** | **16** | **11.117 B** | 11.117 | **~2.780** |
| Full (openmemory) | 88 | 44.142 B | 44.141 | ~11.036 |
| Full (evocara) | 88 | 43.878 B | 43.877 | ~10.970 |
| **Full (dual — Baseline Anterior)** | **176** | **88.009 B** | 88.007 | **~22.002** |

> [!NOTE]
> La métrica de **93,66% de reducción** corresponde exactamente a la medición en **bytes** del payload serializado JSON (de 88.009 bytes a 5.576 bytes). El recuento de tokens es una **estimación proporcional** basada en la heurística estándar de la industria ($\approx 4$ caracteres por token para esquemas JSON en inglés), no una medición obtenida con un tokenizador BPE específico (como cl100k_base o tiktoken).

---

## 5. Tabla Completa de Contratos de Herramientas (88 Operaciones Canónicas)
| `evocara_analyze_knowledge_tms` | `openmemory_analyze_knowledge_tms` | `analyze_knowledge_tms` | **LOW** | **curated** | `researchId, itemId` | Perform deterministic graph analysis of Truth Maintenance System (TMS) items, relations, contradictions, and lifecycle distribution |
| `evocara_get_adr` | `openmemory_get_adr` | `get_adr` | **LOW** | **curated** | `adrId` | Query and retrieve Architectural Decision Records (ADRs) by ID or list all accepted and proposed project decisions |
| `evocara_get_handoff` | `openmemory_get_handoff` | `get_handoff` | **LOW** | **curated** | *Ninguno* | Get cross-session continuity handoff narrative (handoff.md) |
| `evocara_query_knowledge` | `openmemory_query_knowledge` | `query_knowledge` | **LOW** | **curated** | `query, category, itemType, classification, researchId, repository, relatedAdrId, asOfValidTime, asOfSystemTime, strictTemporal, explain` | Query indexed research knowledge by text keyword, category, itemType, classification, or repo provenance |
| `evocara_record_knowledge` | `openmemory_record_knowledge` | `record_knowledge` | **LOW** | **curated** | `id, topic, category, summary, status, sessionId, agentId, relatedAdrId, supersedesItemId, evaluationRationale, evidenceReference, effectiveDate, recordedAt, items` | Record synthesized research knowledge (sources, repos, findings, conclusions) atomically into OpenMemory |
| `evocara_save_adr` | `openmemory_save_adr` | `save_adr` | **MEDIUM** | **curated** | `title, status, date, context, decision, consequences, agentId, sessionId` | Create or update an Architecture Decision Record (ADR) in MADR format atomically with mandatory session authorization |
| `evocara_status` | `openmemory_status` | `status` | **LOW** | **curated** | *Ninguno* | Get consolidated OpenMemory project context summary (phase, goal, tasks, ADRs, handoff) |
| `evocara_update_handoff` | `openmemory_update_handoff` | `update_handoff` | **MEDIUM** | **curated** | `activeGoal, activePhase, progressSummary, nextSteps, agentId, sessionId` | Update the cross-session handoff narrative with active goal, phase status, completed tasks, and next steps |
| `evocara_analyze_bottlenecks` | `openmemory_analyze_bottlenecks` | `analyze_bottlenecks` | **LOW** | **full** | `workflowId, executionId` | Analyze causal risks, agent saturation, critical path, and invariant bottlenecks for a workflow |
| `evocara_analyze_contracts` | `openmemory_analyze_contracts` | `analyze_contracts` | **LOW** | **full** | `oldContent, newContent, contractType, contractId` | Analyze technical contracts and detect semantic diffs (OpenAPI, Protobuf, TypeScript AST) |
| `evocara_apply_adaptation` | `openmemory_apply_adaptation` | `apply_adaptation` | **MEDIUM** | **full** | `adaptationId, approvedBy` | Apply an approved workflow adaptation with low-risk validation and rollback snapshot creation |
| `evocara_approve_phase` | `openmemory_approve_phase` | `approve_phase` | **LOW** | **full** | `phaseId, notes` | Human Gate: Approve completion of current Roadmap Phase and advance to next Roadmap Phase |
| `evocara_approve_stage` | `openmemory_approve_stage` | `approve_stage` | **LOW** | **full** | `notes` | Human Gate: Approve phase completion and advance state machine to the next phase |
| `evocara_assemble_cross_context` | `openmemory_assemble_cross_context` | `assemble_cross_context` | **LOW** | **full** | `requestingAgentId, queryTopic` | Synthesize and assemble cross-agent context summary with optional topic relevance scoring (active sessions, ADRs, research knowledge, handoff continuity) |
| `evocara_audit_knowledge_schemas` | `openmemory_audit_knowledge_schemas` | `audit_knowledge_schemas` | **LOW** | **full** | *Ninguno* | Audit Knowledge TMS integrity, bi-temporal windows, relational graphs, unparseable files, and schema drift against canonical v4 schema |
| `evocara_audit_workstream` | `openmemory_audit_workstream` | `audit_workstream` | **LOW** | **full** | `projectId` | Validate the integrity of the WorkstreamState contract and detect broken decision references, superseded decisions, tasks lacking evidence, dependency cycles, or handoff drift |
| `evocara_candidate_integrity` | `openmemory_candidate_integrity` | `candidate_integrity` | **LOW** | **full** | `tarballPath, expectedSha256` | Verify cryptographic integrity and presence of candidate release artifact (.tgz) |
| `evocara_cast_threshold_vote` | `openmemory_cast_threshold_vote` | `cast_threshold_vote` | **LOW** | **full** | `processId, participantId, workspaceId, position, reason, privateKeyPem` | Cast an Ed25519-signed threshold vote on a pending policy promotion consensus process |
| `evocara_claim_coordination_task` | `openmemory_claim_coordination_task` | `claim_coordination_task` | **LOW** | **full** | `taskId, agentId, sessionId` | Atomically claim a PENDING coordination task using advisory locking and session ownership authorization |
| `evocara_cleanup_locks` | `openmemory_cleanup_locks` | `cleanup_locks` | **HIGH** | **full** | *Ninguno* | Clean up expired advisory lock files and orphan temporary locks under .openmemory/locks/ |
| `evocara_compact_event_logs` | `openmemory_compact_event_logs` | `compact_event_logs` | **LOW** | **full** | `maxSizeBytes, maxEvents, maxArchiveFiles, preserveEssentialEvents` | Deterministically compact events.jsonl operational log while preserving essential audit trail events |
| `evocara_compact_session` | `openmemory_compact_session` | `compact_session` | **LOW** | **full** | `sessionId, agentId, projectId, targetTaskId, activeGoal, maxWords, maxTokens` | Execute automated pre-compaction session checkpoint and ScopedContextPack assembly before session compaction |
| `evocara_complete_stage` | `openmemory_complete_stage` | `complete_stage` | **LOW** | **full** | `summary, activitiesDone, evidenceProduced, pendingItems` | Submit phase completion report, verify DoD, enter AWAITING_APPROVAL status, and request human gate approval |
| `evocara_create_backup` | `openmemory_create_backup` | `create_backup` | **MEDIUM** | **full** | `label` | Create an atomic snapshot backup of critical state files under .openmemory/backups/ |
| `evocara_create_coordination_task` | `openmemory_create_coordination_task` | `create_coordination_task` | **MEDIUM** | **full** | `title, description, createdAgentId, assignedAgentId, dependsOn` | Create a multi-agent coordination task in the task registry |
| `evocara_create_knowledge_relation` | `openmemory_create_knowledge_relation` | `create_knowledge_relation` | **MEDIUM** | **full** | `researchId, relationType, sourceItemId, targetItemId, targetResearchRecordId, rationale, agentId, sessionId` | Establish a directional semantic relation between two KnowledgeItems (SUPPORTS, CONTRADICTS, SUPERSEDES, DERIVED_FROM, QUALIFIES) |
| `evocara_define_workflow` | `openmemory_define_workflow` | `define_workflow` | **LOW** | **full** | `workflowId, title, globalGoal, participatingWorkspaces, tasks` | Define a declarative multiagent workflow with tasks, dependencies, and invariants |
| `evocara_diagnostics_detail` | `openmemory_diagnostics_detail` | `diagnostics_detail` | **LOW** | **full** | `rootDir` | Get detailed subsystem diagnostic check results, cycle detection, and failure states (read-only) |
| `evocara_evaluate_threshold_consensus` | `openmemory_evaluate_threshold_consensus` | `evaluate_threshold_consensus` | **LOW** | **full** | `processId` | Evaluate threshold consensus process and generate composite multi-signature certificate if approved |
| `evocara_execute_sandbox_migration` | `openmemory_execute_sandbox_migration` | `execute_sandbox_migration` | **MEDIUM** | **full** | `planId, approvedBy` | Prepare and execute cross-repo contract migration plan in an isolated temporary sandbox |
| `evocara_explain_continuity` | `openmemory_explain_continuity` | `explain_continuity` | **LOW** | **full** | `synthesisId` | Explain provenance, justifications, and uncertainty of synthesized federated decisions and alerts |
| `evocara_finalize_policy_promotion` | `openmemory_finalize_policy_promotion` | `finalize_policy_promotion` | **LOW** | **full** | `dossierId, certificateId, promotedBy` | Finalize promotion of a policy dossier using an approved consensus certificate, preventing self-promotion |
| `evocara_get_architectural_alerts` | `openmemory_get_architectural_alerts` | `get_architectural_alerts` | **LOW** | **full** | `status` | Get active architectural alerts from subscribed project decision changes |
| `evocara_get_consensus_status` | `openmemory_get_consensus_status` | `get_consensus_status` | **LOW** | **full** | `proposalId, status` | Get status and details of consensus proposals and evaluated resolutions |
| `evocara_get_context_pack` | `openmemory_get_context_pack` | `get_context_pack` | **LOW** | **full** | `projectId, targetTaskId, activeGoal, maxWords, maxTokens, includeSupplementalKnowledge, maxSupplementalItems, minScore, asOfValidTime, asOfSystemTime` | Build a deterministic, budget-bounded ScopedContextPack (v1) for a specific task (targetTaskId) or goal (activeGoal), combining Priority 1 operational workstream state, Priority 2 active decisions (KnowledgeTMS & ADRs), and Priority 3 supplemental BM25 knowledge with explicit inclusion/exclusion provenance |
| `evocara_get_contract_impact` | `openmemory_get_contract_impact` | `get_contract_impact` | **LOW** | **full** | `contractId, oldContent, newContent, contractType` | Assess cross-project federated impact of contract breaking changes on accepted architectural decisions |
| `evocara_get_event_retention_policy` | `openmemory_get_event_retention_policy` | `get_event_retention_policy` | **LOW** | **full** | *Ninguno* | Inspect current event log retention policy, thresholds, and essential event definitions |
| `evocara_get_migration_plan` | `openmemory_get_migration_plan` | `get_migration_plan` | **LOW** | **full** | `planId` | Inspect cross-repository contract migration plans and verification requirements |
| `evocara_get_phase_report` | `openmemory_get_phase_report` | `get_phase_report` | **LOW** | **full** | *Ninguno* | Retrieve current phase completion report and DoD details |
| `evocara_get_roadmap` | `openmemory_get_roadmap` | `get_roadmap` | **LOW** | **full** | *Ninguno* | Get current Roadmap state, active Phase, and list of all phases in the project roadmap |
| `evocara_get_session_checkpoint` | `openmemory_get_session_checkpoint` | `get_session_checkpoint` | **LOW** | **full** | `sessionId, checkpointId` | Retrieve or audit a persisted session checkpoint by sessionId or checkpointId |
| `evocara_get_stage` | `openmemory_get_stage` | `get_stage` | **LOW** | **full** | *Ninguno* | Get active Master Prompt stage engine status, current phase, DoD criteria, allowed/prohibited activities, and approval state |
| `evocara_get_topology` | `openmemory_get_topology` | `get_topology` | **LOW** | **full** | `format` | Inspect local multi-workspace and multi-project memory topology, federation links, shared decisions, and health status |
| `evocara_get_workflow_status` | `openmemory_get_workflow_status` | `get_workflow_status` | **LOW** | **full** | `executionId` | Retrieve live execution status, task progression, and invariant results of a workflow run |
| `evocara_get_workflow_telemetry` | `openmemory_get_workflow_telemetry` | `get_workflow_telemetry` | **LOW** | **full** | `executionId, workspaceId` | Retrieve local resilience telemetry metrics and failure recovery statistics |
| `evocara_get_workstream` | `openmemory_get_workstream` | `get_workstream` | **LOW** | **full** | `projectId, asOfValidTime, asOfSystemTime, includeHandoff` | Retrieve and deterministically reconstruct the active WorkstreamState contract (goal, acceptance criteria, active decisions, completed tasks with evidence, pending tasks, blockers, and next action) with fail-closed project isolation |
| `evocara_health_summary` | `openmemory_health_summary` | `health_summary` | **LOW** | **full** | `rootDir` | Get consolidated operational health summary across storage, SQLite lifecycle, locks, health coordinator, and promotions |
| `evocara_inspect_locks` | `openmemory_inspect_locks` | `inspect_locks` | **LOW** | **full** | *Ninguno* | Inspect active, stale, and dead-process advisory locks with sanitized tokens (read-only) |
| `evocara_list_agents` | `openmemory_list_agents` | `list_agents` | **LOW** | **full** | `role, workspaceId` | List registered agents filtered by role or workspace |
| `evocara_list_coordination_tasks` | `openmemory_list_coordination_tasks` | `list_coordination_tasks` | **LOW** | **full** | `status, assignedAgentId, createdAgentId` | List multi-agent coordination tasks with optional filters |
| `evocara_list_federated_decisions` | `openmemory_list_federated_decisions` | `list_federated_decisions` | **LOW** | **full** | *Ninguno* | List cross-project shared decisions and conflict status |
| `evocara_list_policy_proposals` | `openmemory_list_policy_proposals` | `list_policy_proposals` | **LOW** | **full** | `workspaceId, scope, status` | List synthesized policy proposals with governance status, confidence scores, and evidence sources |
| `evocara_list_sessions` | `openmemory_list_sessions` | `list_sessions` | **LOW** | **full** | `agentId, status` | List registered agent sessions with optional filtering by agentId or status |
| `evocara_list_workspaces` | `openmemory_list_workspaces` | `list_workspaces` | **LOW** | **full** | *Ninguno* | List registered local workspaces, connected projects, and repositories |
| `evocara_migrate_knowledge_schemas` | `openmemory_migrate_knowledge_schemas` | `migrate_knowledge_schemas` | **HIGH** | **full** | `dryRun, pruneDanglingRelations, fixInvertedIntervals, quarantineCorruptFiles, rollbackBackupId` | Declarative migration of research records to canonical v4 schema with pre-migration atomic backup, rollback, and optional reconciliation |
| `evocara_plan_workflow` | `openmemory_plan_workflow` | `plan_workflow` | **LOW** | **full** | `workflowId` | Compute deterministic topological execution plan and critical path for a workflow |
| `evocara_prepare_policy_promotion` | `openmemory_prepare_policy_promotion` | `prepare_policy_promotion` | **LOW** | **full** | `proposalId, targetScope, initiatorAgentId` | Prepare a formal policy promotion dossier from a synthesized policy proposal |
| `evocara_promotion_status` | `openmemory_promotion_status` | `promotion_status` | **LOW** | **full** | `consumerPath` | Query current or last transactional promotion state, interruption status, and backup metadata |
| `evocara_propose_consensus` | `openmemory_propose_consensus` | `propose_consensus` | **LOW** | **full** | `title, description, targetConflictOrDecisionId, agentId` | Create a weighted multiagent consensus proposal to resolve architectural divergence or conflicts |
| `evocara_query_semantic_index` | `openmemory_query_semantic_index` | `query_semantic_index` | **LOW** | **full** | `query, limit, category` | Query local-first semantic index with hybrid BM25 score fusion and exact identifier protection |
| `evocara_recommend_adaptations` | `openmemory_recommend_adaptations` | `recommend_adaptations` | **LOW** | **full** | `workflowId, executionId, mode` | Generate deterministic adaptation proposals (agent rebalancing, budget tuning) for a workflow |
| `evocara_reconcile_sessions` | `openmemory_reconcile_sessions` | `reconcile_sessions` | **LOW** | **full** | `thresholdMs, thresholdHours, dryRun, confirm, agentId` | Explicitly identify and reconcile stale active sessions exceeding inactivity threshold under Single Writer governance |
| `evocara_register_agent` | `openmemory_register_agent` | `register_agent` | **LOW** | **full** | `agentId, role, workspaceId, capabilities` | Register specialized agent record (ARCHITECT, DEVELOPER, REVIEWER, SRE, COORDINATOR) with capabilities and limits |
| `evocara_register_session` | `openmemory_register_session` | `register_session` | **LOW** | **full** | `agentId, id, status, metadata` | Register or update an active/historical agent session in the session registry |
| `evocara_reject_phase` | `openmemory_reject_phase` | `reject_phase` | **LOW** | **full** | `phaseId, reason` | Human Gate: Reject completion of Roadmap Phase and keep in rework mode |
| `evocara_reject_stage` | `openmemory_reject_stage` | `reject_stage` | **LOW** | **full** | `reason` | Human Gate: Reject phase transition and return state to phase rework |
| `evocara_request_approval` | `openmemory_request_approval` | `request_approval` | **LOW** | **full** | *Ninguno* | Request explicit user approval gate to transition to the next phase |
| `evocara_resolve_low_risk_conflict` | `openmemory_resolve_low_risk_conflict` | `resolve_low_risk_conflict` | **LOW** | **full** | `conflictId, autoResolutionEnabled, actorId` | Attempt governed automatic resolution for a low-criticality workflow conflict |
| `evocara_resume_session` | `openmemory_resume_session` | `resume_session` | **LOW** | **full** | `sessionId, agentId, projectId, maxWords, maxTokens` | Resume an agent session from its latest verified checkpoint and canonical WorkstreamState |
| `evocara_resume_workflow` | `openmemory_resume_workflow` | `resume_workflow` | **LOW** | **full** | `executionId` | Resume an interrupted workflow execution from its last verified checkpoint without repeating work |
| `evocara_rollback_adaptation` | `openmemory_rollback_adaptation` | `rollback_adaptation` | **HIGH** | **full** | `adaptationId` | Rollback an applied workflow adaptation bit-for-bit to its pre-adaptation state |
| `evocara_rollback_sandbox_migration` | `openmemory_rollback_sandbox_migration` | `rollback_sandbox_migration` | **HIGH** | **full** | `executionId` | Execute verified rollback of a sandbox migration and confirm bit-exact hash restoration |
| `evocara_rotate_event_logs` | `openmemory_rotate_event_logs` | `rotate_event_logs` | **LOW** | **full** | `maxSizeBytes, maxArchiveFiles` | Safely rotate events.jsonl log files with max archives threshold enforcement |
| `evocara_run_diagnostics` | `openmemory_run_diagnostics` | `run_diagnostics` | **LOW** | **full** | `repair` | Run storage engine health check, cleanup orphaned temp files, and self-heal corrupted state |
| `evocara_run_policy_drift_audit` | `openmemory_run_policy_drift_audit` | `run_policy_drift_audit` | **LOW** | **full** | `auditType, targetScope, targetWorkspaceId, auditorAgentId` | Audit active workflows, agents, tasks, and budgets against promoted policies with epistemic status classification |
| `evocara_save_oss_evaluation` | `openmemory_save_oss_evaluation` | `save_oss_evaluation` | **MEDIUM** | **full** | `capabilityName, decision, investigatedAlternatives, customBuildJustification, approvedByHuman` | Record Open Source Software (OSS) evaluation matrix evidence before designing/building custom solution |
| `evocara_sqlite_checkpoint` | `openmemory_sqlite_checkpoint` | `sqlite_checkpoint` | **LOW** | **full** | `dbPath, mode` | Performs safe SQLite WAL checkpoint (PRAGMA wal_checkpoint(TRUNCATE-FULL-PASSIVE)) on a managed or workspace database |
| `evocara_start_stage` | `openmemory_start_stage` | `start_stage` | **MEDIUM** | **full** | `phaseId` | Initialize or resume a specific stage in the 12-phase Master Prompt operational cycle |
| `evocara_start_workflow` | `openmemory_start_workflow` | `start_workflow` | **MEDIUM** | **full** | `workflowId` | Initiate execution of a declarative workflow across specialized agents |
| `evocara_synchronize_policy_ledger` | `openmemory_synchronize_policy_ledger` | `synchronize_policy_ledger` | **LOW** | **full** | `incomingBlocks` | Synchronize policy ledger blocks from peer workspaces with cryptographic validation and fork detection |
| `evocara_synthesize_continuity` | `openmemory_synthesize_continuity` | `synthesize_continuity` | **LOW** | **full** | `asOfValidTime, lastCheckpointId, fullReconstruction` | Synthesize operational continuity across federated workspaces, active/superseded decisions, contracts, and alerts |
| `evocara_synthesize_policies` | `openmemory_synthesize_policies` | `synthesize_policies` | **LOW** | **full** | `workspaceId, scope, minObservations` | Synthesize candidate policy proposals from historical consensus, conflicts, and resilience telemetry without self-approving |
| `evocara_transition_knowledge_lifecycle` | `openmemory_transition_knowledge_lifecycle` | `transition_knowledge_lifecycle` | **LOW** | **full** | `researchId, itemId, targetState, actorId, sessionId, actorRole, evaluationRationale, acceptanceBasis, evidenceReference` | Transition a KnowledgeItem lifecycle state (CREATED -> VALIDATED -> ACCEPTED -> SUPERSEDED - DEPRECATED) under TMS governance |
| `evocara_update_coordination_task` | `openmemory_update_coordination_task` | `update_coordination_task` | **MEDIUM** | **full** | `taskId, status, agentId, sessionId, resultSummary` | Update coordination task status with mandatory ownership authorization |
| `evocara_update_workstream` | `openmemory_update_workstream` | `update_workstream` | **MEDIUM** | **full** | `projectId, workstreamId, isInit, activeGoal, acceptanceCriteria, tasks, completeTasks, supersedeTasks, cancelTasks, blockers, resolveBlockers, decisionRefs, removeDecisionRefs, syncHandoff, agentId, sessionId` | Initialize or atomically update the project WorkstreamState contract (goal, acceptance criteria, tasks, verifiable completion evidence, blockers, decision references) with idempotent semantics and fail-closed project isolation |
| `evocara_verify_policy_lineage` | `openmemory_verify_policy_lineage` | `verify_policy_lineage` | **LOW** | **full** | `policyId` | Cryptographically verify append-only policy lineage ledger integrity and block hashes |
| `evocara_vote_adr` | `openmemory_vote_adr` | `vote_adr` | **LOW** | **full** | `adrId, agentId, sessionId, decision, rationale` | Cast a vote on an Architecture Decision Record (ADR) under multi-agent consensus governance and session authorization |
| `evocara_vote_consensus` | `openmemory_vote_consensus` | `vote_consensus` | **LOW** | **full** | `proposalId, position, rationale, agentId` | Cast an authorized weighted vote on an open consensus proposal |
