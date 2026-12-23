# INFORME TÉCNICO DE EJECUCIÓN — WO-EVO-06-DECOMPOSITION
## Fase R6 · Extracción Modular de KnowledgeTMSSubsystem y Preservación Integral de Contratos

- **Fecha:** 5 de noviembre de 2026
- **Work Order:** `WO-EVO-06-DECOMPOSITION` (Fase R6 — StorageEngine Decomposition, Paso 2)
- **Estado:** `COMPLETED`
- **Prioridad:** `P1`
- **Proyecto:** Evocara (v0.4.0)
- **Workspace Canónico:** `C:\OpenMemory`
- **Repositorio:** `C:\OpenMemory\OpenMemory`
- **Rama:** `master`
- **HEAD:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **Informe de Auditoría Previo:** `docs/audits/EVOCARA_R6_PREPARATION_AND_SESSION_EXTRACTION_REPORT_2026-11-05.md`
- **Referencia Externa de Autorización:** `https://rentry.co/5boq6ny7`

---

## 1. RESUMEN EJECUTIVO

Se ha ejecutado de forma autónoma y rigurosa la orden de trabajo `WO-EVO-06-DECOMPOSITION`, correspondiente al **Paso 2 de la Fase R6 (Descomposición de StorageEngine)**, tras la autorización formal del usuario.

El objetivo central consistió en desacoplar el dominio **Knowledge Truth Maintenance System (TMS)** de la fachada monolítica `src/storage.ts`, extrayéndolo a un subsistema modular autocontenido:

`src/storage/subsystems/knowledge-tms-subsystem.ts`

### Logros Principales:
1. **Extracción y Aislamiento Limpio:** Creación del subsistema `KnowledgeTMSSubsystem` gobernado por la interfaz tipada de Inyección de Dependencias `IKnowledgeSubsystemDependencies`.
2. **Cero Dependencias Circulares:** El subsistema tiene **0 importaciones o referencias directas a `StorageEngine`**. Puede instanciarse y probarse en aislamiento absoluto con *mock dependencies*.
3. **Preservación Estricta de la API Pública:** `StorageEngine` mantiene el 100% de sus métodos públicos, firmas, eventos de telemetría y sincronización con el adaptador SQLite mediante delegación transparente.
4. **Sustancial Reducción de Complejidad en la Fachada:** `src/storage.ts` se redujo de 8.557 líneas a 7.314 líneas (~1.243 líneas extraídas hacia el subsistema).
5. **Verificación Empírica Exhaustiva (100% PASS):**
   - **Baseline de Caracterización:** 20/20 PASS (100.0%) cubriendo todas las operaciones síncronas, asíncronas, de grafo, temporales y de persistencia dual.
   - **Validación Post-Extracción:** 5/5 PASS (100.0%) verificando exportaciones, delegación de fachada, aislamiento standalone con DI pura, seguridad fail-closed e invariantes de cache.
   - **Regresión Completa del Repositorio:** 100% PASS en todas las suites (Spike tests, Session post-extraction 18/18, ADR post-extraction 28/28, Curated MCP 24/24, G56 Threshold Consensus 16/16, SQLite Adapter 10/10, MCP Lifecycle 3/3, E2E Consumer Integration con OpenCode CLI v1.19.0).
   - **Compilación TypeScript:** `npm run build` y `npx tsc --noEmit` con 0 errores.
6. **Invariantes Históricos y de Repositorio Intactos:** 0 commits git (HEAD intacto en `5f91441`), 0 dependencias añadidas a `package.json`, 5/5 artefactos históricos certificados verificados bit a bit por SHA-256, y `InventoryHub/inventory-data.json` confirmado ausente.

---

## 2. DISEÑO ARQUITECTÓNICO DEL SUBSISTEMA

### 2.1. Deslinde de Responsabilidades
- **`src/storage/domains/knowledge-tms.ts` (`KnowledgeTMS`):** Lógica pura de dominio y algoritmos relacionales (validaciones de intervalos temporales, detección de ciclos y contradicciones, evaluación bi-temporal point-in-time y traversal de grafos causales). No interactúa con el sistema de archivos ni locking.
- **`src/storage/subsystems/knowledge-tms-subsystem.ts` (`KnowledgeTMSSubsystem`):** Encapsula el ciclo de vida de persistencia, cache en memoria (`researchCache`), concurrencia (`withStateLock`), autorización de sesión, emisión de telemetría y sincronización con persistencia secundaria SQLite.
- **`StorageEngine`:** Fachada pública que compone los subsistemas e implementa el motor de recuperación léxica (`BM25Engine` / `MiniSearch`), delegando las operaciones de investigación y TMS directamente a `this.knowledgeTMSSubsystem`.

### 2.2. Contrato de Inyección de Dependencias (`IKnowledgeSubsystemDependencies`)

```typescript
export interface IKnowledgeSubsystemDependencies {
  researchesDir: string;
  knowledgeDir: string;
  ensureStorageStructure: () => void;
  validateSessionOwnership: (agentId: string, sessionId: string, operation: string) => void;
  withStateLock: <T>(operation: () => T, agentId?: string) => T;
  withStateLockAsync: <T>(operation: () => Promise<T>, agentId?: string) => Promise<T>;
  getPersistenceAdapter: () => IStoragePersistenceAdapter | null | undefined;
  logEvent: (type: string, payload: Record<string, unknown>, agentId?: string, sessionId?: string) => void;
  logEventAsync: (type: string, payload: Record<string, unknown>, agentId?: string, sessionId?: string) => Promise<void>;
  atomicWriteFileSync: (targetPath: string, content: string) => void;
  onResearchMutation?: (action: "save" | "delete", record?: ResearchRecord) => void;
  deriveProjectName?: () => string;
  knowledgeTMS?: KnowledgeTMS;
  queryKnowledgeItems?: (filter?: ResearchFilter) => {
    item: KnowledgeItem;
    researchId: string;
    topic: string;
    score?: number;
  }[];
}
```

### 2.3. Métodos Encapsulados en `KnowledgeTMSSubsystem`
| Método | Tipo | Responsabilidad |
|---|:---:|---|
| `saveResearch` / `saveResearchAsync` | Mutante | Guardado atómico con Noise Policy (<10 items, <10KB), Secret Scrubbing y autorización de sesión |
| `getResearch` / `getResearchAsync` | Lectura | Consulta de investigaciones con fallback a SQLite y cache invalidation |
| `listResearches` / `listResearchesAsync` | Lectura | Búsqueda filtrada de investigaciones ordenada por `updatedAt DESC` |
| `deleteResearch` / `deleteResearchAsync` | Mutante | Eliminación atómica en disco y SQLite con invalidación de cache |
| `formatKnowledgeIndexSummary` | Lectura | Resumen sintético de alto impacto para inyección pasiva en contexto de agentes |
| `updateKnowledgeLifecycle` / `...Async` | Mutante | Transición formal de estados de ciclo de vida con preservación de procedencia |
| `supersedeKnowledgeDecision` | Mutante | Supersesión atómica de decisiones con relaciones bi-temporales y prevención de ciclos |
| `addKnowledgeRelation` | Mutante | Creación de relaciones semánticas de grafo (`SUPPORTS`, `CONTRADICTS`, `SUPERSEDES`, etc.) |
| `getKnowledgeRelations` | Lectura | Consulta de relaciones semánticas multidominio |
| `deleteKnowledgeRelation` | Mutante | Eliminación atómica de relaciones |
| `deleteKnowledgeItem` | Mutante | Eliminación de items de conocimiento y poda de relaciones huérfanas |
| `analyzeKnowledgeTMS` | Lectura | Análisis global de consistencia, conflictos y degradación relacional |
| `queryKnowledgePointInTime` | Lectura | Reconstrucción bi-temporal de estado a un instante temporal específico |
| `correctKnowledgeRetroactive` | Mutante | Corrección no destructiva de validez temporal preservando auditoría de transacciones |
| `explainDecisionLineage` | Lectura | Reconstrucción causal recursiva del grafo con aislamiento estricto de proyectos |
| `auditKnowledgeIntegrity` | Lectura | Auditoría exhaustiva de integridad estructural, archivos corruptos y cuarentena |
| `listResearchesReadOnly` | Lectura | Helper estricto de lectura con garantía de cero mutaciones en disco |
| `clearResearchCache` | Utilidad | Vaciado de la memoria caché de investigaciones |

---

## 3. EVIDENCIA DE PRUEBAS Y VALIDACIÓN REPRODUCIBLE

### 3.1. Suite de Caracterización Baseline (`test-knowledge-characterization-baseline.js`)
Ejecutada antes y después de la extracción modular:

```text
=== KNOWLEDGE & TMS CHARACTERIZATION TEST BASELINE ===
[PASS] 1. saveResearch: Saves valid research record with generated ID and items
[PASS] 2. saveResearch: Enforces noise policy limit of maximum 10 items
[PASS] 3. getResearch: Retrieves research record by canonical ID
[PASS] 4. getResearch: Returns null for unknown ID
[PASS] 5. listResearches: Lists research records filtered by category
[PASS] 6. updateKnowledgeLifecycle: Transitions lifecycle state and logs event
[PASS] 7. supersedeKnowledgeDecision: Atomically supersedes decision with bi-temporal links
[PASS] 8. addKnowledgeRelation: Adds valid semantic relation between items
[PASS] 9. getKnowledgeRelations: Lists knowledge relations for research record
[PASS] 10. queryKnowledgePointInTime: Reconstructs state point-in-time
[PASS] 11. correctKnowledgeRetroactive: Retroactively corrects temporal interval
[PASS] 12. explainDecisionLineage: Traces causal graph across SUPERSEDES/DERIVED_FROM
[PASS] 13. analyzeKnowledgeTMS: Performs read-only Truth Maintenance System analysis
[PASS] 14. auditKnowledgeIntegrity: Audits structural and relational integrity of knowledge
[PASS] 15. deleteKnowledgeRelation: Deletes semantic relation cleanly
[PASS] 16. deleteKnowledgeItem: Removes individual item from research record
[PASS] 17. deleteResearch: Deletes research record and invalidates cache
[PASS] 18. saveResearchAsync & getResearchAsync: Persists and retrieves asynchronously
[PASS] 19. Session Ownership: Mutating operations fail closed on unauthorized session
[PASS] 20. SQLite Integration: Knowledge persistence and queries operate in SQLite backend

KNOWLEDGE BASELINE SUMMARY: 20/20 PASS (100.0%)
```

### 3.2. Suite de Validación Post-Extracción (`test-knowledge-post-extraction-validation.js`)
Demuestra que el subsistema puede operar de forma 100% aislada de `StorageEngine`:

```text
=== KNOWLEDGE TMS POST-EXTRACTION VALIDATION ===
[PASS] 1. Module Exports & Subsystem Instantiation
[PASS] 2. StorageEngine Facade Delegation Integrity
[PASS] 3. Standalone Subsystem Isolation & Pure DI
[PASS] 4. Fail-closed Security & Validation in Subsystem
[PASS] 5. Cache Invalidation & Read-Only Invariants

POST-EXTRACTION VALIDATION SUMMARY: 5/5 PASS (100.0%)
```

### 3.3. Batería de Regresión Completa

| Suite de Prueba | Entorno / Target | Casos | Resultado |
|---|---|:---:|:---:|
| `npm run build` & `tsc --noEmit` | TypeScript Compiler | Todo el proyecto | **EXIT 0 (0 errores)** |
| `npm test` (`run-spike-tests.ts`) | Plugin Lifecycle & Storage | 6/6 | **PASS (100%)** |
| `test-session-post-extraction-validation.js` | SessionRegistrySubsystem | 18/18 | **PASS (100%)** |
| `test-adr-post-extraction-validation.js` | ADRGovernanceSubsystem | 28/28 | **PASS (100%)** |
| `test-knowledge-characterization-baseline.js` | Knowledge & TMS Baseline | 20/20 | **PASS (100%)** |
| `test-knowledge-post-extraction-validation.js` | KnowledgeTMSSubsystem Isolation | 5/5 | **PASS (100%)** |
| `test-mcp-curated-profile.js` | MCP Curated Profile & Dual Aliases | 24/24 | **PASS (100%)** |
| `test-g56-threshold-consensus.js` | Multi-Workspace Consensus Ed25519 | 16/16 | **PASS (100%)** |
| `test-node-sqlite-adapter.js` | `node:sqlite` Native Adapter & WAL | 10/10 | **PASS (100%)** |
| `test-mcp-integration-lifecycle.ts` | MCP Handles & Teardown Lifecycle | 3/3 | **PASS (100%)** |
| `test-consumer-integration-e2e.ts` | OpenCode CLI v1.19.0 Client E2E | 2/2 Backends | **PASS (100%)** |

---

## 4. VERIFICACIÓN DE INVARIANTES HISTÓRICOS Y GOBERNANZA

1. **Rama y HEAD Git:** Rama `master`, commit `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` inalterado. Cero commits o alteraciones al árbol de control de versiones.
2. **Artefactos Certificados Intactos:**
   - `openmemory-0.3.15-rc10.tgz` -> `9F56909CD8CB34F615C4E7BD35350B8AD934E20F19A938DA139A370C6C4D9848` (Exacto).
   - `evocara-0.4.0.tgz` -> `70F31DA7E822BFA8ECE60395212E009CAC9D39761D02AF0325D6C3EE3B8A730A` (Exacto).
   - `evocara-0.4.0.cdx.json` -> `6621E53A415CC7406C02BFCBF55A769C19E5591C338656BAA876E23FE23BB0DC` (Exacto).
   - `evocara-0.4.0-manifest.json` -> `5EDEB88FD07CFFA85C803FE1BD347205C019A91C6DBDCA83D0E8859D76ED5108` (Exacto).
3. **`InventoryHub/inventory-data.json`:** Confirmado ausente (`False`) y resguardado en `.git/info/exclude`.
4. **Dependencias de Producción:** Cero paquetes añadidos a `package.json` (únicamente `minisearch@^7.2.0`).

---

## 5. ESTADO DEL ROADMAP Y PRÓXIMO PASO

- **Fase R6 (StorageEngine Decomposition):**
  - **Paso 1 (Completado en WO-EVO-06-PREP):** `SessionRegistrySubsystem` (18/18 PASS).
  - **Paso 2 (Completado en WO-EVO-06-DECOMPOSITION):** `KnowledgeTMSSubsystem` (20/20 Baseline PASS, 5/5 Post-Validation PASS).
  - **Paso 3 (Pendiente de Autorización Humana):** `WorkstreamTaskSubsystem` (`WO-EVO-06-TASKS`). Comprenderá la extracción de la orquestación de tareas, dependencias DAG y sincronización de contratos de trabajo inter-sesión.
- **Fases R7 (`WO-EVO-07-PRUNING`) y R8 (`WO-EVO-08-LTS`):** Permanecen estrictamente en estado `PROPOSED` a la espera del cierre de R6 y la posterior autorización explícita del usuario.

