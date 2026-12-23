# Informe Técnico de Ejecución — Fase R7: Poda y Aislamiento de Complejidad Bizantina y Federación (WO-EVO-07-PRUNING)

- **Identificador de Work Order:** `WO-EVO-07-PRUNING`
- **Fase del Roadmap:** `Fase R7` — Pruning & Ecosystem Decoupling
- **Fecha de Ejecución:** 7 de noviembre de 2026
- **Arquitecto / Agente Ejecutor:** Antigravity (Advanced Agentic Coding)
- **Workspace Canónico:** `C:\OpenMemory`
- **Repositorio de Trabajo:** `C:\OpenMemory\OpenMemory`
- **Rama:** `master` (HEAD: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`)
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Estado de la Work Order:** `COMPLETED`
- **Estado de Fase R7:** `COMPLETED`
- **Siguiente Fase:** `Fase R8 (WO-EVO-08-LTS)` — `PROPOSED` (A la espera de autorización humana)

---

## 1. RESUMEN EJECUTIVO

Bajo la autorización conferida para la ejecución de **`WO-EVO-07-PRUNING`**, se ha completado satisfactoriamente el saneamiento, aislamiento y desacoplamiento de la complejidad federada y consenso bizantino en Evocara.

### 1.1. Diagnóstico del Problema Previo
En el estado anterior a R7, la clase monolítica `StorageEngine` instanciaba obligatoria y síncronamente en su constructor **16 domain managers federados**:
`PolicyGovernanceManager`, `WorkspaceFederationManager`, `ContractDependencyAnalyzer`, `FederatedConsensusManager`, `GitHooksManager`, `FederatedContinuitySynthesizer`, `FederatedSemanticIndexManager`, `SandboxMigrationExecutor`, `FederatedAgentOrchestrator`, `OrganizationalPolicySynthesizer`, `FederatedBottleneckAnalyzer`, `AdaptiveWorkflowController`, `FederatedThresholdConsensusManager`, `PolicyLineageLedger`, `FederatedPolicyPromotionManager` y `PolicyDriftAuditor`.

Como consecuencia directa:
1. Cada constructor ejecutaba llamadas `ensureStructure()` que creaban incondicionalmente **15 a 17 directorios especializados** en `.openmemory/` (`consensus`, `contracts`, `federation`, `migrations`, `orchestrator`, `policies`, `policy-audit`, `policy-ledger`, `policy-promotion`, `policy-proposals`, `semantic-index`, `threshold-consensus`, `adaptations`, `bottlenecks`, etc.).
2. Incluso cuando un consumidor utilizaba Evocara exclusivamente para memoria persistente local, sesiones, ADRs o Workstream, el arranque consumía CPU, I/O y descriptores de archivo en subsistemas distribuidos no solicitados.
3. El archivo `src/storage/domains/federated-capability-registry.ts` permanecía vacío (0 bytes), sin implementación ni consumidores reales, generando ruido arquitectónico.

### 1.2. Solución Arquitectónica Implementada
Conforme a la evaluación de alternativas documentada formalmente en **ADR-EVO-12**:
1. **Selección de Alternativa B (Aislamiento Interno y Carga Lazy On-Demand) + Alternativa C (Poda Controlada de Stubs):** Se descartó la creación de un paquete npm separado (`@evocara/federation`, Alternativa A) por introducir sobrecarga accidental de monorepo, versionado cruzado y publicación sin demanda real.
2. **Creación de `FederationSubsystem` (`src/storage/subsystems/federation-subsystem.ts`):** Encapsula los 16 managers federados bajo inyección explícita `IFederationSubsystemDependencies` (`openmemoryDir`, `getSemanticAdapter`), con **cero importaciones o referencias a `StorageEngine`** (cero dependencias circulares).
3. **Desacoplamiento Total del Arranque:** El constructor de `StorageEngine` no instancia ningún manager federado ni crea ningún directorio federado. `isFederationActive()` reporta `false` durante toda la operativa de memoria local.
4. **Preservación Contractual del 100%:** Los 16 miembros de fachada en `StorageEngine` se implementaron como getters lazy que instancian `FederationSubsystem` y el manager solicitado exclusivamente en su primer acceso legítimo, garantizando compatibilidad total con el perfil MCP `full` y el CLI avanzado.
5. **Poda de Stubs Inertes:** `src/storage/domains/federated-capability-registry.ts` fue documentado formalmente como stub inerte bajo `DEPRECATED_CANDIDATE`, preservando los invariantes de auditoría.
6. **Cero Dependencias Externas Adicionales:** Se verificó el cumplimiento estricto con `OSS_INTEGRATION_REGISTRY.md` y `OSS_ECOSYSTEM_EVALUATION.md` (`NO_ADDITIONAL_OSS_DEPENDENCY_REQUIRED`).

---

## 2. INVENTARIO TÉCNICO Y CLASIFICACIÓN DE MÓDULOS

Se realizó una auditoría dirigida sobre todos los componentes vinculados a federación, consenso y orquestación satélite:

| Componente / Archivo | LOC | Métodos | Invocadores en Core | Invocadores en MCP Curado | Invocadores en CLI / MCP Full | Clasificación R7 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| `federated-consensus.ts` (`FederatedConsensusManager`) | 360 | 6 | **0 (NONE)** | **0 (NONE)** | `propose_consensus`, `vote_consensus`, `consensus_status` | `OPTIONAL_EXTENSION` |
| `federated-threshold-consensus.ts` (`FederatedThresholdConsensusManager`) | 514 | 8 | **0 (NONE)** | **0 (NONE)** | `cast_threshold_vote`, `evaluate_threshold_consensus` | `OPTIONAL_EXTENSION` |
| `policy-lineage-ledger.ts` (`PolicyLineageLedger`) | 438 | 9 | **0 (NONE)** | **0 (NONE)** | `verify_policy_lineage`, `synchronize_policy_ledger` | `OPTIONAL_EXTENSION` |
| `policy-governance.ts` (`PolicyGovernanceManager`) | 451 | 8 | **0 (NONE)** | **0 (NONE)** | `evocara policy` (CLI), `onboardProject` (Local) | `OPTIONAL_EXTENSION` |
| `organizational-policy-synthesizer.ts` (`OrganizationalPolicySynthesizer`) | 424 | 6 | **0 (NONE)** | **0 (NONE)** | `synthesize_policies`, `list_policy_proposals` | `OPTIONAL_EXTENSION` |
| `federated-policy-promotion.ts` (`FederatedPolicyPromotionManager`) | 438 | 6 | **0 (NONE)** | **0 (NONE)** | `prepare_policy_promotion`, `finalize_policy_promotion` | `OPTIONAL_EXTENSION` |
| `policy-drift-auditor.ts` (`PolicyDriftAuditor`) | 301 | 3 | **0 (NONE)** | **0 (NONE)** | `run_policy_drift_audit` | `OPTIONAL_EXTENSION` |
| `federated-agent-orchestrator.ts` (`FederatedAgentOrchestrator`) | 658 | 15 | **0 (NONE)** | **0 (NONE)** | `register_agent`, `define_workflow`, `plan_workflow`, `start_workflow` | `OPTIONAL_EXTENSION` |
| `adaptive-workflow-controller.ts` (`AdaptiveWorkflowController`) | 418 | 7 | **0 (NONE)** | **0 (NONE)** | `recommend_adaptations`, `apply_adaptation`, `rollback_adaptation` | `OPTIONAL_EXTENSION` |
| `federated-bottleneck-analyzer.ts` (`FederatedBottleneckAnalyzer`) | 418 | 5 | **0 (NONE)** | **0 (NONE)** | `analyze_bottlenecks` | `OPTIONAL_EXTENSION` |
| `federated-workflow-dag.ts` (`FederatedWorkflowDAG`) | 277 | 4 | **0 (NONE)** | **0 (NONE)** | Métodos estáticos de evaluación de invariantes | `OPTIONAL_EXTENSION` |
| `workspace-federation.ts` (`WorkspaceFederationManager`) | 1227 | 14 | **0 (NONE)** | **0 (NONE)** | `list_workspaces`, `get_topology`, `federation` (CLI) | `OPTIONAL_EXTENSION` |
| `contract-dependency-analyzer.ts` (`ContractDependencyAnalyzer`) | 1092 | 5 | **0 (NONE)** | **0 (NONE)** | `analyze_contracts`, `get_contract_impact` | `OPTIONAL_EXTENSION` |
| `sandbox-migration-executor.ts` (`SandboxMigrationExecutor`) | 508 | 8 | **0 (NONE)** | **0 (NONE)** | `execute_sandbox_migration`, `rollback_sandbox_migration` | `OPTIONAL_EXTENSION` |
| `federated-continuity-synthesizer.ts` (`FederatedContinuitySynthesizer`) | 381 | 3 | **0 (NONE)** | **0 (NONE)** | `synthesize_continuity`, `explain_continuity` | `OPTIONAL_EXTENSION` |
| `federated-semantic-index.ts` (`FederatedSemanticIndexManager`) | 245 | 9 | **0 (NONE)** | **0 (NONE)** | `query_semantic_index` | `OPTIONAL_EXTENSION` |
| `git-hooks-manager.ts` (`GitHooksManager`) | 337 | 9 | **0 (NONE)** | **0 (NONE)** | `git-hooks` (CLI), `get_migration_plan` | `OPTIONAL_EXTENSION` |
| `agent-resilience-telemetry.ts` (`AgentResilienceTelemetry`) | 177 | 3 | **0 (NONE)** | **0 (NONE)** | Usado internamente por `FederatedBottleneckAnalyzer` | `OPTIONAL_EXTENSION` |
| `context-budget-autotuner.ts` (`ContextBudgetAutoTuner`) | 317 | 1 | **0 (NONE)** | **0 (NONE)** | Herramienta de sintonización de tokens G50 | `OPTIONAL_EXTENSION` |
| `governed-conflict-resolution.ts` (`GovernedConflictResolutionEngine`) | 216 | 5 | **0 (NONE)** | **0 (NONE)** | `resolve_low_risk_conflict` | `OPTIONAL_EXTENSION` |
| `telemetry-federation.ts` (`TelemetryFederationManager`) | 475 | 4 | **0 (NONE)** | **0 (NONE)** | Métodos estáticos agregadores de métricas | `OPTIONAL_EXTENSION` |
| `federated-capability-registry.ts` | 1 | 0 | **0 (NONE)** | **0 (NONE)** | Inexistente / Ninguno | `DEPRECATED_CANDIDATE` |

---

## 3. DECISIÓN ARQUITECTÓNICA (ADR-EVO-12)

Se incorporó formalmente la decisión **ADR-EVO-12** en `docs/architecture/ARCHITECTURE_DECISION_REGISTER.md`.

### 3.1. Evaluación de Alternativas
- **Alternativa A (Paquete npm independiente `@evocara/federation`):**
  * *Inconvenientes:* Requiere configuración de monorepo (Lerna/Nx/Turborepo), sincronización de versiones, publicación dual en registros npm, gestión de dependencias circulares en compilación y mantenimiento fragmentado.
  * *Veredicto:* **RECHAZADA** por desproporción entre coste de mantenimiento y beneficio real para consumidores locales.
- **Alternativa B (Aislamiento Interno y Carga Lazy On-Demand):**
  * *Ventajas:* Conserva la simplicidad del paquete único `evocara@0.4.0`. Elimina el 100% del coste de arranque en flujos de memoria local. Suprime la creación de directorios basura. Preserva de manera idéntica la interfaz y tipos TypeScript para herramientas avanzadas de MCP y CLI.
  * *Veredicto:* **SELECCIONADA E IMPLEMENTADA**.
- **Alternativa C (Poda destructiva total):**
  * *Inconvenientes:* Rompe contratos de herramientas ya certificadas en hitos G51-G56 en el perfil `full` de MCP.
  * *Veredicto:* **COMBINADA PARCIALMENTE** mediante la poda de stubs vacíos como `federated-capability-registry.ts`.

---

## 4. DETALLES DE IMPLEMENTACIÓN TÉCNICA

### 4.1. Creación de `src/storage/subsystems/federation-subsystem.ts`
Se implementó la clase `FederationSubsystem` con inyección de dependencias estricta:
```typescript
export interface IFederationSubsystemDependencies {
  openmemoryDir: string;
  getSemanticAdapter?: () => SemanticRetrievalAdapter;
}

export class FederationSubsystem {
  // 16 campos privados instanciados bajo demanda mediante getters dedicados
  public get policyGovernance(): PolicyGovernanceManager { ... }
  public get workspaceFederation(): WorkspaceFederationManager { ... }
  public get contractAnalyzer(): ContractDependencyAnalyzer { ... }
  public get federatedConsensus(): FederatedConsensusManager { ... }
  public get gitHooks(): GitHooksManager { ... }
  public get continuitySynthesizer(): FederatedContinuitySynthesizer { ... }
  public get semanticIndex(): FederatedSemanticIndexManager { ... }
  public get migrationExecutor(): SandboxMigrationExecutor { ... }
  public get orchestrator(): FederatedAgentOrchestrator { ... }
  public get policySynthesizer(): OrganizationalPolicySynthesizer { ... }
  public get bottleneckAnalyzer(): FederatedBottleneckAnalyzer { ... }
  public get adaptiveWorkflowController(): AdaptiveWorkflowController { ... }
  public get policyConsensus(): FederatedThresholdConsensusManager { ... }
  public get policyLedger(): PolicyLineageLedger { ... }
  public get policyPromotion(): FederatedPolicyPromotionManager { ... }
  public get policyDriftAuditor(): PolicyDriftAuditor { ... }
  public getActiveManagers(): string[] { ... }
}
```
**Invariante de Desacoplamiento:** Cero importaciones de `StorageEngine`. Cero referencias circulares.

### 4.2. Refactorización de `StorageEngine` (`src/storage.ts`)
1. **Propiedades de Fachada Reemplazadas por Getters:**
   Las 16 declaraciones `public readonly <manager>` fueron sustituidas por getters `public get <manager>()` que delegan en `this.federationSubsystem.<manager>`.
2. **Método de Diagnóstico de Estado:**
   Se incorporó `public isFederationActive(): boolean` para comprobar si el subsistema federado ha sido inicializado o permanece dormido.
3. **Limpieza del Constructor:**
   Se eliminaron las 16 instanciaciones síncronas que saturaban el constructor.
4. **Saneamiento de `ensureStorageStructure()`:**
   Se eliminó la creación forzada de directorios `.openmemory/policies` y `.openmemory/federation`. Cada manager federado crea su estructura estrictamente cuando es instanciado. En `onboardProject()`, se asegura `policies` de manera localizada antes de emitir la directiva local.

### 4.3. Comparativa de Directorios en Inicialización Limpia
Prueba empírica de inicialización sobre un directorio temporal completamente nuevo:

| Estado | Directorios creados en `.openmemory/` al construir `StorageEngine` |
|---|---|
| **Antes de R7** | 24 directorios: `adrs`, `backups`, `knowledge`, `locks`, `logs`, `sessions`, `tasks`, `adaptations`, `bottlenecks`, `conflicts`, `consensus`, `continuity`, `contracts`, `federation`, `migrations`, `orchestrator`, `policies`, `policy-audit`, `policy-ledger`, `policy-promotion`, `policy-proposals`, `semantic-index`, `telemetry`, `threshold-consensus`. |
| **Después de R7** | **7 directorios estrictamente locales:** `adrs`, `backups`, `knowledge`, `locks`, `logs`, `sessions`, `tasks`. **0 directorios federados.** `isFederationActive() === false`. |

---

## 5. EVIDENCIA EXPERIMENTAL Y VALIDACIÓN DE REGRESIÓN

### 5.1. Suite de Certificación R7 (`test-r7-pruning-and-federation-isolation.js`)
Se diseñó e implementó una suite automatizada de certificación de aislamiento ejecutada con Node.js nativo:

```
=== WO-EVO-07-PRUNING CERTIFICATION SUITE ===
[PASS] 1. StorageEngine initializes with ZERO federated overhead (isFederationActive === false)
[PASS] 2. Zero federated directories created in .openmemory/ on clean construction
[PASS] 3. Full local memory operations execute with zero federated activation
[PASS] 4. FederationSubsystem source has zero imports or references to StorageEngine
[PASS] 5. FederationSubsystem instantiates standalone via pure DI without StorageEngine
[PASS] 6. StorageEngine activates federation strictly upon accessing federated facade
[PASS] 7. All 16 federated facade getters and managers remain accessible and typed
[PASS] 8. Inactive federated-capability-registry stub is inert and documented
[PASS] 9. Certified historical artifacts (5/5) SHA-256 and InventoryHub absence preserved

======================================================
R7 PRUNING VALIDATION SUMMARY: 9/9 PASS (100.0%)
======================================================
```

### 5.2. Verificación de Suites de Regresión del Núcleo y Subsistemas
Se ejecutaron todas las baterías de validación previas para garantizar ausencia de regresión:

| Suite de Pruebas | Archivo de Ejecución | Resultado | Detalle |
|---|---|:---:|---|
| **WorkstreamTask Post-Extracción** | `test-workstream-task-post-extraction-validation.js` | **5/5 PASS (100%)** | Contratos de tareas, claim y handoff intactos. |
| **KnowledgeTMS Post-Extracción** | `test-knowledge-post-extraction-validation.js` | **5/5 PASS (100%)** | TMS bi-temporal, categorías y relaciones intactas. |
| **SessionRegistry Post-Extracción** | `test-session-post-extraction-validation.js` | **18/18 PASS (100%)** | Ciclo de vida y reconciliación de sesiones intactos. |
| **ADRGovernance Post-Extracción** | `test-adr-post-extraction-validation.js` | **28/28 PASS (100%)** | Registro, votación y consenso de ADRs intactos. |
| **MCP Curated Profile** | `test-mcp-curated-profile.js` | **24/24 PASS (100%)** | Catálogo curado de 8 herramientas por defecto intacto. |
| **G40 Workstream State Contract** | `test-g40-workstream-state-contract.js` | **12/12 PASS (100%)** | Invariantes de estado operativo e idempotencia. |
| **G41 Scoped Context Packs** | `test-g41-scoped-context-packs.js` | **19/19 PASS (100%)** | Ensamblado contextual y filtrado de obsoletos. |
| **G42 Automated Session Checkpoint**| `test-g42-automated-session-checkpoint.js` | **21/21 PASS (100%)** | Checkpointing atómico antes de compactación. |
| **G43 Task Delegation & DAG** | `test-g43-multi-session-delegation.js` | **20/20 PASS (100%)** | Delegación multiagente y ciclo de vida DAG. |
| **G44 Multiprocess Coordination** | `test-g44-multiprocess-coordination.js` | **15/15 PASS (100%)** | Locks consultivos interproceso y recuperación. |
| **G47 Lifecycle Certification** | `test-g47-lifecycle-certification.js` | **13/13 PASS (100%)** | Certificación de agentes y estados terminales. |
| **G51 Workspace Federation** | `test-g51-workspace-federation.js` | **10/10 PASS (100%)** | Activación lazy y relaciones de federación. |
| **G52 Federated E2E** | `test-g52-federated-e2e.js` | **16/16 PASS (100%)** | Consenso Ed25519 y alertas federadas. |
| **G56 Governance Drift E2E** | `test-g56-governance-drift-e2e.js` | **15/15 PASS (100%)** | Promoción, consenso threshold y lineage ledger. |
| **Spike Plugin Test** | `npm test` (`run-spike-tests.ts`) | **6/6 PASS (100%)** | Ciclo de vida de eventos y compactación de sesión. |
| **Consumer Integration E2E STDIO**| `.work/test-consumer-integration-e2e.ts` | **100% PASS** | OpenCode STDIO continuo sobre JSON y SQLite. |
| **Compilación TypeScript** | `npm run build` & `npx tsc --noEmit` | **0 ERRORES** | Tipado estricto verificado sin advertencias. |

### 5.3. Integridad Criptográfica de Artefactos Certificados (SHA-256)
Se comprobó la coincidencia exacta de los hashes SHA-256 de los 5 artefactos históricos certificados de v0.4.0:

```
[PASS] .work/artifacts/evocara-0.4.0.tgz
       Hash: 70f31da7e822bfa8ece60395212e009cac9d39761d02af0325d6c3ee3b8a730a
[PASS] .work/artifacts/evocara-0.4.0.cdx.json
       Hash: 6621e53a415cc7406c02bfcbf55a769c19e5591c338656baa876e23fe23bb0dc
[PASS] .work/artifacts/evocara-0.4.0-manifest.json
       Hash: 5edeb88fd07cffa85c803fe1bd347205c019a91c6dbdca83d0e8859d76ed5108
[PASS] .work/backups/pre-wo-evo-02/snapshot.zip
       Hash: 1c6a7b74dac21c9910a7fa462db7d8337cbae5f2cfefeb2e988b173f4876953d
[PASS] .work/backups/pre-sqlite-migration/snapshot.zip
       Hash: 243db8bc001c07ce03d12f44cdfff8f1ddf4cc6450d5222c057ecd3123aa10d3
```

- **Verificación de Invariante de Seguridad:** `InventoryHub/inventory-data.json` permanece estrictamente ausente (`false`).
- **Verificación de Invariante de Exclusión:** `C:/OpenMemory/.git/info/exclude` contiene `*` preservando el workspace raíz limpio.
- **Verificación de Invariante de Stub:** `src/storage/domains/federated-capability-registry.ts` existe como archivo stub documentado (`true`).

---

## 6. ACTUALIZACIÓN DE GOBERNANZA DOCUMENTAL

Se actualizaron conforme a los estándares de gobernanza:
1. **`APPROVED_WORK_ORDERS.md`:** Registrada `WO-EVO-07-PRUNING` como `COMPLETED` con su evidencia completa de validación. `WO-EVO-08-LTS` se mantiene en estado `PROPOSED`.
2. **`ROADMAP.md`:** Actualizado el marco normativo (Fases R0–R7 `COMPLETED`; Fase R8 `PROPOSED`).
3. **`ARCHITECTURE_DECISION_REGISTER.md`:** Incorporada la decisión **ADR-EVO-12** justificando el aislamiento interno y carga lazy on-demand mediante `FederationSubsystem`, marcando como resueltos los planteamientos de ADR-EVO-06 y ADR-EVO-07.
4. **`CONTINUITY_HANDOFF.md`:** Documentado el estado tras R7, la estructura de subsistemas, los 0 commits git pendientes (HEAD en `5f91441`) y las directrices para la futura Fase R8.

---

## 7. PREPARACIÓN Y CONDICIONES PARA FASE R8 (`WO-EVO-08-LTS`)

La Fase R7 queda formally cerrada. El repositorio se encuentra en un estado arquitectónicamente higiénico, modular y robusto:
- **Núcleo local-first purificado:** Operaciones de memoria de agentes sin dependencias ni sobrecargas de consenso.
- **Subsistemas modulares de StorageEngine:**
  1. `ADRGovernanceSubsystem`
  2. `SessionRegistrySubsystem`
  3. `KnowledgeTMSSubsystem`
  4. `WorkstreamTaskSubsystem`
  5. `FederationSubsystem` (extensión aislada bajo demanda)
- **Cero dependencias npm adicionales** (`package.json` intacto en v0.4.0).
- **Cero modificaciones no autorizadas** fuera del alcance de R7.

**CONDICIÓN DE CONTINUIDAD:**
El agente ejecutor **NO** iniciará la Fase R8 (`WO-EVO-08-LTS`), no publicará versiones ni ejecutará git commits sin instrucción humana expresa.

