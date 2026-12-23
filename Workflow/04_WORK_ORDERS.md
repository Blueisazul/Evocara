# Registro Histórico y Cronológico de Órdenes de Trabajo (Work Orders)
## Evocara — Trazabilidad de Ejecución y Gobernanza Técnica

---

### 1. Tabla Cronológica Consolidada de Work Orders

| Identificador | Objetivo Principal | Fase Asociada | Estado Final | Cierre / Evidencia |
|---|---|---|---|---|
| **`WO-EVO-01`** | Saneamiento Inmediato y Perfilado Curado de MCP | R1 | `COMPLETED` | Perfil 8 herramientas curadas; 24/24 tests PASS |
| **`WO-EVO-02`** | Descomposición Modular de la Fachada `StorageEngine` | R2 | `COMPLETED` | Extracción de interfaces y desacoplamiento; 28/28 PASS |
| **`WO-EVO-GOV-01`** | Reconciliación Documental, Marco OSS y Hardening | Gobernanza | `COMPLETED` | Adopción de política OSS y contratos congelados |
| **`WO-EVO-03`** | Modernización de Búsqueda con `MiniSearch` | R3 | `COMPLETED` | Sustitución de BM25 casero; 125/125 tests PASS |
| **`WO-EVO-04-PRE`** | Pre-Implementation Gate: Diseño SQLite Local | R4 | `COMPLETED` | Especificación de esquema y pruebas previas (Rentry) |
| **`WO-EVO-04-CONST`**| Persistencia Transaccional SQLite Local Opt-in | R4 | `COMPLETED` | Implementación `node:sqlite`; 10/10 tests PASS |
| **`WO-EVO-05-REM`** | Storage Hardening & Complete Domain Delegation | R5 (Parte 1)| `COMPLETED` | Hardening de filesystem; 34/34 tests PASS |
| **`WO-EVO-05-CONS`**| Async MCP Completion & Real Consumer Integration | R5 (Parte 2)| `COMPLETED` | Integración E2E con OpenCode CLI v1.19.0 PASS |
| **`WO-EVO-06-PREP`**| Gobernanza de Límites y Primera Extracción Segura | R6 (Paso 1) | `COMPLETED` | Límites formalizados; 18/18 tests PASS |
| **`WO-EVO-06-TMS`** | Extracción del Subsistema `KnowledgeTMSSubsystem` | R6 (Paso 2) | `COMPLETED` | TMS modularizado en `subsystems/`; 25/25 tests PASS |
| **`WO-EVO-06-TASK`**| Extracción del Subsistema `WorkstreamTaskSubsystem`| R6 (Paso 3) | `COMPLETED` | Tareas modularizadas en `subsystems/`; 30/30 tests PASS |
| **`WO-EVO-07-PRUN`**| Poda y Aislamiento de Complejidad Federada (Lazy) | R7 | `COMPLETED` | Carga bajo demanda de federación; 9/9 tests PASS |
| **`WO-EVO-08-LTS`** | Certificación v1.0 LTS y Candidato de Release | R8 | `COMPLETED` | Generación de tarball v1.0.0, SBOM CycloneDX |
| **`WO-EVO-09`** | Cierre de Brechas Post-R8 y Reconciliación Contractual| Aseguramiento | `COMPLETED` | Compatibilidad MCP y auditoría de consistencia 100% |
| **`WO-EVO-10`** | Preflight de Release y Verificación de Integridad | Preflight | `COMPLETED` | Dictamen: `RELEASE_APPROVAL_READY` |
| **`WO-EVO-11`** | Cierre de Procedencia SLSA y Reproducibilidad Lockfile| Preflight P1.5| `COMPLETED` | Manifiesto canónico; `RELEASE_PACKAGE_READY` |
| **`WO-EVO-12`** | Integridad del Historial Git y Consolidación Roadmap | Gobernanza Git| `COMPLETED` | Aclaración de discrepancias documentales |
| **`WO-EVO-13`** | Cierre Forense y Reproducible del Release v1.0.0 | Fase 0 | `CLOSED_TECHNICALLY`* | `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING` |
| **`WO-EVO-14`** | Reorganización del Workspace y Consolidación de Gobernanza | Fase 1 | `PHASE_1_COMPLETED`** | Migración a `C:\Evocara`, OSS y Workflow unificados |
| **`WO-EVO-15`** | Auditoría de Alcance y Simplificación Arquitectónica | Fase 2 | `PHASE_2_COMPLETED_WITH_PENDING_DECISIONS` | Inventario 69 archivos, auditoría G50-G56, MCP 88 tools |
| **`WO-EVO-16`** | Endurecimiento y Validación de Fiabilidad del Núcleo | Fase 3 | `PHASE_3_PARTIALLY_COMPLETED` | Caracterización exhaustiva 30/30 PASS; diagnóstico de deudas |
| **`WO-EVO-18`** | Cierre de Deuda Crítica de Persistencia, Backups y Evaluación OSS | Fases 3 y 4 | `WO18_COMPLETED` | Persistencia atómica (8/8 PASS), Backups researches (10/10 PASS), OSS benchmark |
| **`WO-EVO-20`** | Auditoría Integral de Alineación Arquitectónica y Visión Original | Auditoría Estratégica | `AUDIT_COMPLETED` | Dictamen: `VISION_NOT_YET_ACHIEVED`; Brechas catalogadas en 09 y 10 |
| **`WO-EVO-21`** | Consolidación Arquitectónica, Unificación SSOT y Poda | Fase 2.1 | `COMPLETED` | SSOT en project-state.json, StageEngine con DI, 20 archivos federados archivados |
| **`WO-EVO-22`** | Recuperación Contextual, Aislamiento y Seguridad MCP | Fase 5 | `COMPLETED` | GAP-SEC-01 (guardián runtime), GAP-RET-01 (MiniSearch JSON), GAP-ISO-01 (fail-closed) |
| **`WO-EVO-23`** | Validación Multiconsumidor, Contratos Públicos y LTS v1.0.0 | Fase 6 | `COMPLETED` | 4 adaptadores y MCP estándar verificados (11/11), 4 escenarios TMS/crash (4/4), 10 subpath exports (10/10), Sandbox limpio (5/5) |
| **`WO-EVO-24`** | Pre-Release Governance y Preparación de Autorización | Auditoría Release | `COMPLETED` | Preflight Git (100 staged + 48 unstaged), reconciliación 152 checks, auditoría de artefactos y procedimiento |
| **`WO-EVO-25`** | Cierre de Gobernanza y Congelación de Contratos Públicos | Gobernanza Release | `COMPLETED` | Resolución ADR-EVO-16 y 17, normalización catálogo MCP 8 tools, congelación contratos v1.0.0 |

\* *Fase 0 cerrada técnicamente; publicación externa sujeta a autorización humana.*  
\*\* *Fase 1 completada con validaciones internas al 100 %; validaciones externas pendientes según WO-EVO-13.*

---

### 2. Detalle de las Órdenes de Trabajo Recientes

#### WO-EVO-13: Cierre Forense y Reproducible del Release v1.0.0
- **Identificador:** `WO-EVO-13`
- **Objetivo:** Resolver inconsistencias de procedencia SLSA, contrastar la lista blanca canónica de 108 archivos, verificar reproducibilidad binaria bit a bit, auditar discrepancias de tamaño y preparar el staging hermético.
- **Alcance:** Repositorio en `C:\OpenMemory\OpenMemory`, candidato v1.0.0, SBOM, manifiesto.
- **Evidencia Empírica Obtenida:**
  1. Procedencia: El tarball `evocara-1.0.0.tgz` fue compilado desde el árbol de trabajo post-R8, no desde el commit `5f91441` (que aún declaraba `0.4.0`). Procedencia clasificada como `UNVERIFIED_AGAINST_LOCAL_HEAD` a la espera del commit formal de release.
  2. Discrepancias de tamaño resueltas: 621.349 bytes para el tarball, 42.342 bytes para el SBOM CycloneDX, 3.031 bytes para el manifiesto.
  3. Reproducibilidad binaria: 100 % idéntica en twin sandboxes aislados (`%TEMP%/evocara-clean-build-test*`).
  4. Consumo externo verificado: 10/10 subpath exports e instanciación de `StorageEngine` probados en entorno de caja negra.
  5. Staging Git: Preparación explícita de las 100 entradas exactas en el índice de Git (81 añadidos, 19 modificados).
- **Decisiones Adoptadas:** Mantener artefactos inmutables, no alterar el historial sin autorización, dejar runbook de publicación documentado.
- **Dictamen Oficial:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`.

---

#### WO-EVO-14: Reorganización del Workspace y Consolidación de la Gobernanza
- **Identificador:** `WO-EVO-14`
- **Objetivo:** Ejecutar la Fase 1 del proyecto Evocara. Establecer `C:\Evocara` como único workspace canónico, organizar el espacio de investigación `OSS/`, unificar la gobernanza en `Workflow/` sin duplicados contradictorios, preservar el índice Git con 100 entradas staged intactas y mantener `C:\OpenMemory` como fallback de reversibilidad.
- **Alcance:**
  - Migración segura a `C:\Evocara` excluyendo `node_modules` y `.openmemory.db`.
  - Estructuración de `OSS/` con registro y políticas de adopción.
  - Consolidación de los 8 documentos de gobernanza en `Workflow/`.
  - Validación de compilación limpia (`tsc --noEmit`), empaquetado hermético (`ci-verify-package.js`) e integridad de artefactos históricos (5/5 PASS).
- **Evidencias Generadas:**
  - `Workflow/WORKSPACE_MIGRATION_MANIFEST.md`
  - `OSS/OSS_REGISTRY.md`
  - `Workflow/WO-EVO-14-WORKSPACE-GOVERNANCE.md`
- **Estado:** `PHASE_1_COMPLETED_WITH_EXTERNAL_PENDING`.

---

#### WO-EVO-15: Auditoría de Alcance y Simplificación Arquitectónica
- **Identificador:** `WO-EVO-15`
- **Objetivo:** Ejecutar la Fase 2 del proyecto Evocara. Auditar de forma forense el código real en `src/`, contrastar los Hitos G50–G56 con el Project Charter y ADR-EVO-01, inspeccionar los 16 gestores federados de R7, auditar los contratos de `StorageEngine` y subsistemas R6, reconciliar el catálogo MCP (8 herramientas curadas frente a 88 reales), mapear duplicaciones de persistencia y formular la arquitectura objetivo simplificada.
- **Alcance:**
  - Repositorio canónico `C:\Evocara` (HEAD `5f91441`).
  - Staging Git preservado al 100 % (100 entradas intactas, 0 fugas).
  - 69 archivos TypeScript en `src/` (36.195 LOC).
  - Cero modificaciones a código de producción en esta fase.
- **Evidencias Empíricas Obtenidas:**
  1. Inventario clasificado: 29 módulos CORE (50,4 % LOC), 9 ADAPTERS (27,5 %), 7 OPTIONAL (15,0 %), 2 EXPERIMENTAL (0,9 %) y 22 REMOVE (28,9 % LOC).
  2. Identificación de feature creep en G50–G56: Implementación no justificada de orquestación de agentes, blockchains locales (`PolicyLineageLedger`), consenso de quórum Ed25519 y controladores de workflows autónomos.
  3. Costo de la federación: Los 16 gestores federados (8.210 LOC) generan 24 archivos de estado en `.openmemory/` al accederse, sin ser consumidos por el núcleo de memoria.
  4. Monolito de `StorageEngine`: 6.616 LOC y 261 métodos públicos (104 inline). Contrato hipertrófico de 21 dependencias en `WorkstreamTaskSubsystem`.
  5. Catálogo MCP: Confirmadas 8 herramientas en perfil curado y 88 en perfil completo. Identificado riesgo de invocación no filtrada en `CallToolRequestSchema`.
  6. Conflicto de persistencia: `StageEngine` duplica el 80 % del estado de `StorageEngine` (`stage-state.json` vs `project-state.json`), instanciando dos motores en paralelo.
  7. Mediciones reproducibles: Núcleo mínimo arranca en 9,34 ms (+0,23 MB heap); federación bajo demanda incrementa a 31 directorios y 25 archivos.
- **Decisiones Formuladas:** Propuestas formales ADR-EVO-14 a ADR-EVO-18.
- **Evidencias Generadas:**
  - `Workflow/WO-EVO-15-ARCHITECTURE-SCOPE-AUDIT.md`
  - `Workflow/WO-EVO-15-ARCHITECTURE-INVENTORY.md`
- **Dictamen Oficial:** `PHASE_2_COMPLETED_WITH_PENDING_DECISIONS`.

---

#### WO-EVO-16: Endurecimiento y Validación de Fiabilidad del Núcleo de Memoria
- **Identificador:** `WO-EVO-16`
- **Objetivo:** Ejecutar la Fase 3 del proyecto Evocara. Demostrar empíricamente la robustez del núcleo frente a fallos, concurrencia en Windows, corrupción, aislamiento multi-proyecto, calidad de búsqueda y mantenimiento de verdad (TMS). Respetar el bloqueante de Fase 2.1 ejecutando una campaña de caracterización exhaustiva no destructiva.
- **Alcance y Parámetros Operativos:**
  - Workspace canónico `C:\Evocara` (HEAD `5f91441`).
  - Staging Git preservado al 100 % (100 entradas intactas, 0 modificaciones no autorizadas).
  - 8 suites de prueba compuestas por 30 escenarios empíricos reproducibles (`Suites B a I`).
  - Cero eliminación prematura de `StageEngine` ni gestores federados pendiente de aprobación de Fase 2.1.
- **Resultados Empíricos Obtenidos (30/30 PASS):**
  1. *Persistencia Windows (Suite B, 7/7 PASS):* Paridad de escritura atómica con fsync, aislamiento de temporales corruptos, reemplazo atómico, purga de huérfanos y tolerancia a `EBUSY`/`EPERM` con 25 reintentos. Diagnóstico de deuda técnica en `JsonFileStorageAdapter.atomicWrite` (`DEBT-PER-01`).
  2. *Concurrencia Multi-Agente (Suite C, 4/4 PASS):* Procesos Node.js independientes sin colisión, exclusión mutua estricta de cerrojos asesores, revocación automática de stale locks de procesos muertos por verificación de PID, y 150/150 lecturas atómicas concurrentes limpias.
  3. *Resiliencia ante Fallos (Suite D, 4/4 PASS):* Aislamiento de JSON truncado y preservación `.corrupted` para forensia, distinción explícita de archivos de 0 bytes, degradación elegante ante esquemas incompletos, y auto-recuperación de `project-state.json` desde backup.
  4. *Backups y Criptografía (Suite E, 2/2 PASS):* Ciclo E2E completo (creación -> borrado -> restauración al 100% paridad) y rechazo pre-vuelo determinista de backups manipulados por hash SHA-256. Detección de brecha en backup de investigaciones (`.openmemory/knowledge/researches/`).
  5. *Migración y SQLite (Suite F, 2/2 PASS):* Paridad lógica de datos al 100% entre `JsonFileStorageAdapter` y `NodeSqliteStorageAdapter`, e idempotencia en las 11 tablas canónicas de SQLite.
  6. *Seguridad y Fencing (Suite G, 3/3 PASS):* Neutralización de 9/9 vectores de Path Traversal por `PathSecurity`, cero filtración cross-project entre workspaces aislados, y neutralización de 4/4 inyecciones de prompt con delimitadores `<!-- DATA ONLY -->`.
  7. *Truth Maintenance System (Suite H, 3/3 PASS):* Supersedencia atómica con preservación de historial, detección formal de contradicciones bi-temporales (`CONFLICTED`), y gobernanza MADR con quórum de votos.
  8. *Calidad de Recuperación (Suite I, 5/5 PASS):* Precision@1 = 1.0 en identificadores unívocos (`OAuth2TokenService`), Recall@k ante paráfrasis, supresión estricta de falsos positivos (K=0) por suelo de relevancia (0.20), exclusión de conocimiento obsoleto, y latencia en MiniSearch de 3.96ms indexación / 3.10ms búsqueda (< 50ms).
- **Evidencias Generadas:**
  - `Workflow/WO-EVO-16-MEMORY-CORE-ROBUSTNESS.md` (Informe Técnico de 18 secciones)
  - `Workflow/WO-EVO-16-ROBUSTNESS-TEST-MATRIX.md` (Matriz Detallada de 30 Pruebas)
- **Dictamen Oficial:** `PHASE_3_PARTIALLY_COMPLETED` (Caracterización empírica del núcleo al 100%; certificación final de Fase 3 condicionada a la ejecución previa de la Fase 2.1).

---

#### WO-EVO-18: Evaluación OSS, Benchmark Independiente y Validación Multiconsumidor
- **Identificador:** `WO-EVO-18`
- **Objetivo:** Ejecutar la Fase 4 del proyecto Evocara. Contrastar el estado del arte de soluciones OSS de memoria, realizar un benchmark cuantitativo de 500 documentos independiente de InventoryHub, auditar las estrategias de persistencia atómica y validar la integración con un segundo consumidor real mediante MCP.
- **Alcance y Parámetros Operativos:**
  - Workspace canónico `C:\Evocara` (HEAD `5f91441`).
  - Staging Git preservado al 100 % (100 entradas intactas, 0 modificaciones no autorizadas).
  - Cero alteraciones a configuraciones globales del usuario.
- **Resultados Empíricos Obtenidos:**
  1. *Evaluación OSS (Bloque A):* MemPalace (`KEEP_AS_REFERENCE`), Mem0 (`REJECT` para adopción por coste de LLM e infraestructura vectorial), Graphiti (`ADAPT_PATTERN` para bi-temporalidad sin Neo4j).
  2. *Benchmark Cuantitativo de 500 Docs (Bloque B):* MiniSearch demostró latencia p50 de 0.52ms pero requiere score floor en negativas (60% FP sin calibrar). Built-in BM25 demostró 100% de precisión K=0 pero sufre latencias de 40.3ms p50 y 236ms p95. SQLite FTS5 demostró ser el más rápido (p50: 0.35ms, p99: 2.76ms).
  3. *Auditoría de Persistencia (Bloque C):* Confirmada la vigencia de `DEBT-PER-01` y `DEBT-BKUP-01`. Se demostró que `PersistenceEngine` hace innecesario incorporar la dependencia externa `write-file-atomic`.
  4. *Validación Multiconsumidor MCP (Bloque D, 9/9 PASS):* Conexión en vivo sobre transporte STDIO con `@modelcontextprotocol/sdk/client` y `ClaudeCodeAdapter`, verificando descubrimiento de 8 herramientas curadas, grabación con procedencia, recuperación, aislamiento multi-proyecto y fencing `<!-- DATA ONLY -->`.
- **Evidencias Generadas:**
  - `OSS/evaluations/WO-EVO-18-OSS-COMPONENT-EVALUATION.md`
  - `OSS/evaluations/WO-EVO-18-RETRIEVAL-BENCHMARK.md`
  - `OSS/evaluations/WO-EVO-18-PERSISTENCE-EVALUATION.md`
  - `OSS/evaluations/WO-EVO-18-SECOND-CONSUMER-VALIDATION.md`
  - `OSS/reports/WO-EVO-18-PHASE-4-REPORT.md`
- **Dictamen Oficial:** `PHASE_4_COMPLETED`.

---

#### WO-EVO-18: Cierre de Deuda Crítica de Persistencia y Backups del Núcleo de Memoria
- **Identificador:** `WO-EVO-18`
- **Objetivo:** Resolver las deudas técnicas críticas de persistencia (`DEBT-PER-01`) y backup (`DEBT-BKUP-01`), validar exhaustivamente las garantías de escritura atómica en Windows y cobertura integral de respaldos de investigaciones, contrastar evaluaciones OSS y formalizar el estado de gates arquitectónicos.
- **Alcance y Parámetros Operativos:**
  - Workspace canónico `C:\Evocara` (HEAD `5f91441`).
  - Staging Git preservado al 100 % (100 entradas intactas, 0 modificaciones no autorizadas).
  - 0 dependencias npm externas introducidas.
- **Resultados Empíricos Obtenidos (18/18 PASS):**
  1. *Persistencia Atómica (DEBT-PER-01):* Extracción de `robustAtomicWriteFileSync` e integración en `JsonFileStorageAdapter.atomicWrite`. Sincronización física con `fsyncSync`, reintentos en Windows (`EPERM`/`EBUSY`) con `Atomics.wait(15)` y eliminación de `.tmp`. 8/8 pruebas superadas (TEST-A1 a TEST-A8).
  2. *Respaldo Forense de Researches (DEBT-BKUP-01):* Inclusión completa de `.openmemory/knowledge/researches/*.json` en snapshots y restauraciones de `BackupManager`, con validación de hashes SHA-256 en manifiesto, detección de manipulación (tamper detection), verificación de completitud y compatibilidad con backups antiguos. 10/10 pruebas superadas (TEST-B1 a TEST-B10).
  3. *Verificación de Ausencia de Regresiones:* `node scripts/ci-verify-package.js` 6/6 PASS y compilación TypeScript limpia (`npx tsc --noEmit` -> 0 errores).
  4. *Gobernanza de Fase 2.1:* Caracterización de 16 gestores federados (8.210 LOC) y SSOT (`project-state.json` vs `stage-state.json`). ADRs 14-17 formalizados como `PROPOSED_PENDING_HUMAN_DECISION`; ADR-18 formalizado como `IMPLEMENTED_AND_VERIFIED`.
  5. *Gate a Fase 5:* Aprobado condicionalmente con pre-definición funcional para `WO-EVO-19`.
- **Evidencias Generadas:**
  - `Workflow/WO-EVO-18-MEMORY-CORE-RELIABILITY.md`
  - `.work/experiments/test-wo18-persistence-backup.ts`
- **Dictamen Oficial:** `WO18_COMPLETED`.

---

#### WO-EVO-20: Auditoría Integral de Alineación Arquitectónica, Visión Original y Dirección Estratégica de Evocara
- **Identificador:** `WO-EVO-20`
- **Objetivo:** Ejecutar una auditoría independiente, objetiva y crítica sobre el estado real de Evocara contrastado empíricamente contra su visión original (Charter, Principios P1-P8, Modelo de Memoria, Restricciones Fundacionales), registrar brechas arquitectónicas y emitir la dirección estratégica recomendada.
- **Alcance y Parámetros Operativos:**
  - Workspace canónico `C:\Evocara` (HEAD `5f91441`).
  - Staging Git preservado al 100 % (100 entradas staged intactas, 0 modificaciones no autorizadas).
  - Modo estrictamente de solo lectura sobre código productivo y datos.
  - Cero dependencias añadidas o modificadas.
- **Resultados Empíricos Obtenidos:**
  1. *Inventario Físico Exhaustivo:* 69 archivos en `src/`, 43.393 LOC. Identificado monolito central `src/storage.ts` (6.023 LOC), `src/mcp.ts` (4.065 LOC) y `src/cli.ts` (3.000 LOC).
  2. *Desviación Crítica por Federación y Orquestación:* 16 gestores federados en `src/storage/domains/` (6.628 LOC) más `FederationSubsystem` (211 LOC), sumando 15.300+ LOC (35,3 % de `src/`) dedicados a consenso bizantino Ed25519, votación por umbral y blockchains locales (`policy-lineage-ledger.ts`), violando abiertamente el Charter P4 (Simplicidad) y la restricción de "No ser un orquestador".
  3. *Conflicto de SSOT y Race Conditions:* Bifurcación entre `project-state.json` y `stage-state.json` (`src/stage-engine.ts`, 709 LOC), donde `StageEngine` instancia su propio `new StorageEngine()` en runtime, compitiendo por locks de archivos y diarios.
  4. *Falla de Integración de MiniSearch:* En modo JSON por defecto, `StorageEngine.queryKnowledgeItems` ignora completamente el índice `MiniSearch` y ejecuta un escaneo secuencial O(N). El aislamiento cross-project en `src/storage.ts` (L3068, L3224) se apoya en una lista fija `["orderservice", "billingservice", "inventoryhub"]`, dejando desprotegidos proyectos arbitrarios.
  5. *Bypass de Seguridad en Servidor MCP:* `src/mcp.ts` expone formalmente 8 herramientas curadas en el handshake (`ListTools`), pero omite la validación de perfil en la ejecución (`CallTool`, L1662), permitiendo que cualquier cliente invoque las 88 herramientas internas.
  6. *Ausencia de Directorio Canónico `tests/`:* No existe suite de pruebas estructurada en el raíz; todos los tests se ejecutan en scripts dispersos bajo `.work/experiments/` (ignorado en `.gitignore`).
- **Artefactos Entregables:**
  - `Workflow/09_AUDIT_VISION_ALIGNMENT.md`: Auditoría de 21 secciones con diagramas Mermaid, matriz de clasificación (Maintain, Correct, Remove, Rethink) y evaluación de los 5 pilares fundacionales.
  - `Workflow/10_ARCHITECTURE_GAP_REGISTER.md`: Catálogo priorizado de 8 brechas arquitectónicas críticas (`GAP-SSOT-01` a `GAP-GOV-01`).
- **Dictamen Oficial:** `VISION_NOT_YET_ACHIEVED`.
- **Siguiente Orden de Trabajo Recomendada:** `WO-EVO-21 — RACIONALIZACIÓN ARQUITECTÓNICA, UNIFICACIÓN SSOT Y PODA DE SUBSISTEMAS NO CANÓNICOS`.

---

#### WO-EVO-21: Consolidación Arquitectónica, Unificación del Estado y Simplificación del Núcleo
- **Identificador:** `WO-EVO-21`
- **Fase del Roadmap:** Fase 2.1
- **Fecha de Ejecución:** 2026-11-09
- **Objetivo Principal:** Reducir la complejidad innecesaria, consolidar la Fuente Única de Verdad (SSOT) en `project-state.json`, adaptar `StageEngine` por inyección de dependencias hacia `StorageEngine`, archivar subsistemas federados en `archive/federated-domains/` y establecer suites de prueba canónicas en `tests/`.
- **Resultados Empíricos Obtenidos:**
  1. *Procedencia Reconstruida:* Verificación en Opción B/D con HEAD 5f91441 y hash SHA-256 verificado.
  2. *Suites Versionadas en `tests/`:* Creadas 5 suites base (`persistence-core.test.ts`, `sqlite-storage.test.ts`, `minisearch-adapter.test.ts`, `path-security.test.ts`, `cross-process-locks.test.ts`) con 84/84 checks PASS.
  3. *Unificación de SSOT:* `StageEngine` adaptado sin estado propio; `stage-state.json` purgado; persistencia canónica exclusiva en `.openmemory/project-state.json` (7/7 PASS en `tests/state-unification.test.ts`).
  4. *Poda Física de Federación:* 20 archivos archivados fuera de `src/`; depuración de dependencias en `src/storage.ts`, `src/cli.ts` y `src/mcp.ts`.
  5. *MiniSearch OSS:* Suite específica con acentos y diacríticos (14/14 PASS).
  6. *Build & CI:* `npx tsc --noEmit` 0 errores; `ci-verify-package.js` 6/6 checks.
- **Artefactos Entregables:** `Workflow/WO-EVO-21.md`, `tests/state-unification.test.ts`.

---

#### WO-EVO-22: Recuperación Contextual, Aislamiento Multi-Proyecto y Seguridad MCP
- **Identificador:** `WO-EVO-22`
- **Fase del Roadmap:** Fase 5
- **Fecha de Ejecución:** 2026-11-09
- **Objetivo Principal:** Cerrar las brechas funcionales catalogadas en WO-EVO-20: guardián de autorización en tiempo de ejecución para herramientas MCP (`GAP-SEC-01`), integración de MiniSearch universal en persistencia JSON (`GAP-RET-01`) y aislamiento multi-proyecto estricto con validación fail-closed (`GAP-ISO-01`).
- **Resultados Empíricos Obtenidos:**
  1. *GAP-SEC-01 Cerrada:* Guardián `getEffectiveTools(profile, prefix)` bloquea fail-closed cualquier invocación no autorizada (9/9 PASS en `tests/mcp-authorization-guard.test.ts`).
  2. *GAP-RET-01 Cerrada:* `MiniSearch` cableado en el flujo primario de consulta de `StorageEngine` para JSON y SQLite; soporte bitemporal y TMS (10/10 PASS en `tests/lexical-query-integration.test.ts`).
  3. *GAP-ISO-01 Cerrada:* Validación dinámica de `validateDomainId`, confinamiento por proyecto y denegación fail-closed ante cross-project o path traversal (8/8 PASS en `tests/multi-project-isolation.test.ts`).
  4. *Captura Selectiva:* Evaluada como suficiente bajo los mecanismos existentes de sanitización y límites deterministas.
  5. *Batería de Pruebas:* 122/122 checks PASS acumulados.
- **Artefactos Entregables:** `Workflow/WO-EVO-22.md`, `tests/mcp-authorization-guard.test.ts`, `tests/lexical-query-integration.test.ts`, `tests/multi-project-isolation.test.ts`.

---

#### WO-EVO-23: Validación Multiconsumidor, Estabilización de Contratos y Certificación LTS v1.0.0
- **Identificador:** `WO-EVO-23`
- **Fase del Roadmap:** Fase 6
- **Fecha de Ejecución:** 2026-11-09
- **Objetivo Principal:** Demostrar operabilidad multiconsumidor real, verificar continuidad de memoria cross-session/cross-consumer, certificar los 10 subpath exports públicos, validar el empaquetado determinista en sandbox limpio sin repo y certificar el candidato LTS v1.0.0.
- **Resultados Empíricos Obtenidos:**
  1. *Matriz Multiconsumidor Completa:* 11/11 tests PASS en `tests/multi-consumer-integration.test.ts`. Auto-registro transparente de sesiones MCP para clientes curados.
  2. *Continuidad y Métricas TMS Demostradas:* 4/4 escenarios PASS en `tests/memory-continuity-scenarios.test.ts`. Precision@1 = 1.0 (100%), Información obsoleta = 0.00%, Fuga cross-project = 0.00%, Preservación de procedencia = 100%, Rehidratación cold-start = 100%, Latencia = 2ms.
  3. *Contratos Públicos Certificados:* 10/10 subpath exports verificados sin fugas (10/10 PASS en `tests/subpath-contracts.test.ts`).
  4. *Empaquetado y Sandbox Limpio:* Tarball histórico `.work/artifacts/evocara-1.0.0.tgz` catalogado como `RELEASE_ARTIFACT_STALE`. Candidato limpio generado (581.116 bytes, SHA-256 `1fd6e00b9b70cc37c59ff91e00c8f2e3acede39e70183ba4b18fc0723ed86452`), instalado en sandbox externo sin repo, smoke script ejecutado y verificado (5/5 PASS en `tests/lts-clean-packaging.test.ts`). Catalogado como `RELEASE_ARTIFACT_VALIDATED`.
  5. *Reconciliación Documental:* Corregidas notas obsoletas en `docs/examples/mcp-clients/README.md`.
  6. *Dictamen Final:* `READY_FOR_HUMAN_RELEASE_AUTHORIZATION`.
- **Artefactos Entregables:** `Workflow/WO-EVO-23.md`, `tests/multi-consumer-integration.test.ts`, `tests/memory-continuity-scenarios.test.ts`, `tests/subpath-contracts.test.ts`, `tests/lts-clean-packaging.test.ts`.

---

#### WO-EVO-24: Pre-Release Governance, Reconciliación de Evidencias y Preparación de Autorización Humana v1.0.0 LTS
- **Identificador:** `WO-EVO-24`
- **Fase del Roadmap:** Pre-Release Governance / Autorización de Release v1.0.0
- **Fecha de Ejecución:** 2026-11-09
- **Objetivo Principal:** Auditar el estado forense de Git, contrastar de forma independiente las evidencias de WO-EVO-23, certificar los artefactos de distribución, preparar los expedientes de decisión para `ADR-EVO-16` y `ADR-EVO-17`, revisar críticamente el procedimiento de publicación y emitir el dictamen formal para el operador humano.
- **Resultados Empíricos Obtenidos:**
  1. *Preflight Git:* Verificados exactamente 100 archivos en el staged index (intactos) y 48 archivos modificados en el working tree (correspondientes a la poda de 18 módulos federados a `archive/` y a la consolidación de SSOT en `src/`). Cero commits o push.
  2. *Verificación de Pruebas:* Verificados 130 checks en las 13 suites canónicas de `tests/`, 6 checks en `scripts/ci-verify-package.js` y 19 checks en scripts de hardening (155 checks en total).
  3. *Certificación Criptográfica:* El tarball en `.work/artifacts/evocara-1.0.0.tgz` (621 KB) es clasificado como `RELEASE_ARTIFACT_STALE`; el candidato verificado de WO-EVO-23 (581.116 bytes, SHA-256 `1fd6e00b9b70cc37c59ff91e00c8f2e3acede39e70183ba4b18fc0723ed86452`) es `RELEASE_ARTIFACT_VALIDATED`. Se diseñó el procedimiento para regenerar el tarball en `.work/artifacts/` y el manifiesto durante la secuencia de release.
  4. *Expediente de Decisiones:* Elaboradas las fichas técnicas para `ADR-EVO-16` y `ADR-EVO-17`.
  5. *Dictamen Oficial:* `READY_WITH_DOCUMENTED_LIMITATIONS` (o `READY_FOR_HUMAN_RELEASE_AUTHORIZATION` con limitaciones documentadas).
- **Artefactos Entregables:** `Workflow/WO-EVO-24.md`.

---

#### WO-EVO-25: Cierre de Gobernanza Arquitectónica, Resolución de ADR y Congelación de Contratos Públicos v1.0.0 LTS
- **Identificador:** `WO-EVO-25`
- **Fase del Roadmap:** Gobernanza de Release / Congelación Contractual v1.0.0 LTS
- **Fecha de Ejecución:** 2026-11-10
- **Objetivo Principal:** Dejar una definición inequívoca de los contratos públicos de v1.0.0 LTS, resolver las ambigüedades de `ADR-EVO-16` y `ADR-EVO-17`, normalizar el catálogo de 8 herramientas curadas de MCP y congelar formalmente los contratos en `Workflow/09_PUBLIC_CONTRACTS_V1.md`.
- **Resultados Empíricos Obtenidos:**
  1. *Resolución de ADR-EVO-16:* Clarificada su relación de extensión sobre ADR-EVO-04; formalizada la matriz canónica de 8 herramientas curadas con guardián en runtime, prefijos deterministas (`openmemory_`, `evocara_`, `dual`) y auto-enrollment; recomendación de ratificación como `ACCEPTED`.
  2. *Resolución de ADR-EVO-17:* Reconciliada con ADR-EVO-02; congelada la fachada pública de `StorageEngine` para v1.0.0 LTS para no romper compatibilidad SemVer 1.x; deuda técnica acotada y separada de defectos de estabilidad; refactorizaciones destructivas diferidas a v2.0.0; recomendación de ratificación acotada como `ACCEPTED`.
  3. *Aclaración Histórica de Cifras MCP:* Identificado el origen de "29 MCP tools" (cadena estática hardcodeada en `ci-verify-package.js`) y de "88 herramientas" (catálogo federado retirado en WO-EVO-21).
  4. *Congelación Normativa de Contratos:* Redactado `Workflow/09_PUBLIC_CONTRACTS_V1.md` cubriendo paquete, subpaths, MCP, persistencia, adaptadores, limitaciones de Cline y SemVer.
  5. *Preservación Estricta de Git:* 100 archivos staged en el índice intactos; cero commits o push.
- **Artefactos Entregables:** `Workflow/09_PUBLIC_CONTRACTS_V1.md`, `Workflow/WO-EVO-25.md`.

---

#### WO-EVO-26: Validación Final de Código, Build y Compatibilidad Multiconsumidor para Evocara v1.0.0 LTS
- **Identificador:** `WO-EVO-26`
- **Fase del Roadmap:** Bloque B: Código y Compatibilidad
- **Fecha de Ejecución:** 2026-11-10
- **Objetivo Principal:** Auditar empíricamente la concordancia entre el código real del repositorio, la compilación de TypeScript, la suite completa de pruebas, el tarball distribuible y el soporte multiconsumidor, depurando cualquier defecto o residuo de empaquetado antes del release humano de v1.0.0 LTS.
- **Resultados Empíricos Obtenidos:**
  1. *Concordancia Código/Build/Paquete:* Identificada y corregida la presencia de 60 archivos huérfanos de módulos federados en `dist/` pre-poda; clean rebuild ejecutado generando exactamente 147 archivos correspondientes 1:1 a los 49 `.ts` de `src/`; tarball limpio verificado con exactamente 160 archivos y 464.118 bytes (SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`).
  2. *Corrección de Auto-Enrollment en Mutaciones MCP:* Subsanada la omisión de auto-registro de sesiones en `openmemory_record_knowledge` y `openmemory_update_handoff` en `src/mcp.ts` conforme a `ADR-EVO-16`; añadida cabecera a `openmemory_analyze_knowledge_tms`.
  3. *Regresión Integral 100% PASS:* Ejecutadas las 13 suites versionadas en `tests/` con 146/146 checks aprobados (100% de éxito). Verificador CI ejecutado con 6/6 checks PASS en Win32 (`scripts/ci-verify-package.js`).
  4. *Delimitación Rigurosa de Consumidores:*
     - OpenCode: `VERIFIED_LIVE`
     - Claude Code: `VERIFIED_LIVE`
     - Antigravity: `VERIFIED_LIVE`
     - Cliente MCP Estándar: `VERIFIED_LIVE`
     - Cline: `VERIFIED_BY_CONTRACT_TEST` (con limitación conocida de `autoApprove` en UI)
     - Cursor: `MCP_COMPATIBLE_NOT_CERTIFIED` (sin adaptador específico ni pruebas automáticas propias, compatibilidad protocolar STDIO demostrada).
  5. *Preservación Absoluta de Git:* Verificados exactamente 100 archivos en el staged index (intactos); cero commits, tags, pushes o releases automáticos.
- **Artefactos Entregables:** `Workflow/WO-EVO-26.md`.

---

#### WO-EVO-27: Generación, Certificación y Trazabilidad de Artefactos de Release v1.0.0 LTS
- **Identificador:** `WO-EVO-27`
- **Fase del Roadmap:** Bloque C: Artefactos y Procedencia
- **Fecha de Ejecución:** 2026-11-11
- **Objetivo Principal:** Regenerar y certificar formalmente el trío de artefactos de distribución de Evocara v1.0.0 LTS (`evocara-1.0.0.tgz`, `evocara-1.0.0.cdx.json`, `evocara-1.0.0-manifest.json`), garantizando paridad criptográfica 100%, trazabilidad contra el código fuente efectivo, preservación de evidencias históricas y preparación del expediente de procedencia para autorización humana.
- **Resultados Empíricos Obtenidos:**
  1. *Generación de Tarball Candidato:* `evocara-1.0.0.tgz` generado directamente en `.work/artifacts/` (464.118 bytes, SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`, 160 archivos, 0 residuos de federación).
  2. *Regeneración de SBOM CycloneDX 1.5:* `evocara-1.0.0.cdx.json` generado con 97 dependencias registradas (42.342 bytes, SHA-256 `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60`); validación con `scripts/generate-sbom.js --validate` completada con éxito.
  3. *Regeneración de Manifiesto SLSA v1.0:* `evocara-1.0.0-manifest.json` generado (3.016 bytes, SHA-256 `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba`); vinculación cruzada contra tarball y SBOM al 100%; validación con `scripts/generate-release-manifest.js --validate` y `scripts/verify-release-artifact.js` superadas al 100%.
  4. *Preservación Inviolable:* Evidencia histórica pre-poda respaldada en `.work/artifacts/historical-stale-v1.0.0/` preservando hashes bit a bit.
  5. *Consumo Externo Validado:* Instalación de caja negra limpia y smoke test de runtime superado con 97 dependencias resueltas.
  6. *Procedencia Git:* Verificado HEAD `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` (master); ausencia de tag v1.0.0 y commit de release formal identificadas como dependencia pendiente de autorización humana (`RELEASE_CANDIDATE_PENDING_FINAL_COMMIT_TAG`).
  7. *Preservación de Staging:* Verificados exactamente 100 archivos staged (intactos); cero commits, tags o pushes no autorizados.
- **Artefactos Entregables:** `Workflow/WO-EVO-27.md`, `.work/artifacts/evocara-1.0.0.tgz`, `.work/artifacts/evocara-1.0.0.cdx.json`, `.work/artifacts/evocara-1.0.0-manifest.json`.

---

#### WO-EVO-28: Cierre Controlado de Git y Publicación Trazable de Evocara v1.0.0 LTS
- **Identificador:** `WO-EVO-28`
- **Fase del Roadmap:** Bloque D: Git y Publicación
- **Fecha de Ejecución:** 2026-11-12
- **Objetivo Principal:** Reconciliar forensemente el repositorio Git, validar el código y build sin residuos, verificar artefactos de release, auditar configuración de firma, preservar las decisiones humanas de `ADR-EVO-16` y `ADR-EVO-17`, y proveer el runbook determinista de publicación para el operador humano sin ejecutar operaciones irreversibles.
- **Resultados Empíricos Obtenidos:**
  1. *Inventario Forense de Git:* HEAD `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` (master); verificados exactamente 100 archivos en el staged index (intactos); identificados 48 archivos unstaged (20 eliminaciones de dominios federados y 28 modificaciones de SSOT/adaptadores/evidencias) y 704 archivos untracked.
  2. *Verificación de Código y Build:* `npx tsc --noEmit` completado con 0 errores; 146/146 checks en 13 suites versionadas aprobados (100% PASS); `scripts/ci-verify-package.js` aprobado con 6/6 checks PASS (Win32). Total: 153/153 checks PASS.
  3. *Inspección Limpia de dist/:* Mapeo exacto 1:1 entre los 49 archivos TypeScript de `src/` y los 49 archivos JavaScript compilados en `dist/`; 0 archivos huérfanos.
  4. *Artefactos Certificados:* `evocara-1.0.0.tgz` (464.118 bytes, SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`), `evocara-1.0.0.cdx.json` (42.342 bytes) y `evocara-1.0.0-manifest.json` (3.016 bytes). Verificados por `scripts/verify-release-artifact.js` (EXIT 0).
  5. *Preservación de Gobernanza Humana:* `ADR-EVO-16` y `ADR-EVO-17` mantenidos formalmente como `PROPOSED_PENDING_HUMAN_DECISION` con recomendaciones técnicas fundamentadas.
  6. *Plan de Publicación Determinista:* Guía paso a paso documentada para el operador humano para staging selectivo, commit formal firmado, push, tag `v1.0.0`, npm publish y GitHub Release, sin ejecutar ninguna acción irreversible de forma automatizada.
- **Artefactos Entregables:** `Workflow/WO-EVO-28.md`.

---

#### WO-EVO-29: Preflight Final, Reconciliación de Release y Preparación de Autorización Humana para Evocara v1.0.0 LTS
- **Identificador:** `WO-EVO-29`
- **Fase del Roadmap:** Preflight Final y Preparación de Release LTS
- **Fecha de Ejecución:** 2026-11-12
- **Objetivo Principal:** Ejecutar el preflight final y consolidación de release: auditar la validez y consistencia de las Work Orders 25 a 28, contrastar las cifras físicas de Git, confirmar la integridad de artefactos de release, estructurar el manifiesto de archivos y preparar el expediente formal de autorización humana.
- **Resultados Empíricos Obtenidos:**
  1. *Aclaración de Disponibilidad de WO-EVO-27:* Confirmada la presencia local de `Workflow/WO-EVO-27.md` y `WO-EVO-28.md`, y la vigencia inalterable de los tres artefactos certificados en `.work/artifacts/`.
  2. *Reconciliación de Cifras Git:* Verificados 100 archivos staged (preservados al 100%), 48 archivos unstaged (20 eliminaciones federadas podadas, 28 modificaciones de código/estado) y 705 untracked.
  3. *Validación Técnica Integral:* 153/153 checks verificados (100% PASS), 0 errores TypeScript, correspondencia 1:1 entre los 49 archivos TS de `src/` y los 49 archivos JS de `dist/`.
  4. *Manifiesto de Archivos y Exclusiones:* Generada la lista explícita de archivos incluidos, delimitando el staging selectivo para el operador humano y aislando datos de `.openmemory/` y `.work/`.
  5. *Expediente de Ratificación Humana:* Estructurados los campos de ratificación para `ADR-EVO-16` y `ADR-EVO-17`, y la autorización para publicar en npm y GitHub Release.
  6. *Integridad Absoluta de Git:* Cero operaciones destructivas o irreversibles ejecutadas.
- **Artefactos Entregables:** `Workflow/WO-EVO-29.md`.

---

#### WO-EVO-30: Cierre de Condiciones de Release y Preparación Final de Evocara v1.0.0 LTS
- **Identificador:** `WO-EVO-30`
- **Fase del Roadmap:** Cierre de Condiciones de Release v1.0.0 LTS
- **Fecha de Ejecución:** 2026-11-12
- **Objetivo Principal:** Resolver formalmente las condiciones de release pendientes: registrar la ratificación definitiva de `ADR-EVO-16` y `ADR-EVO-17` como `ACCEPTED` aprobada por el responsable del proyecto, auditar la correspondencia y reproducibilidad de artefactos, estructurar la allowlist exacta archivo por archivo del commit de release, delimitar la matriz de compatibilidad y runbook de publicación sin ejecutar ninguna acción irreversible.
- **Resultados Empíricos Obtenidos:**
  1. *Ratificación Humana Registrada:* Actualizados formalmente a `ACCEPTED` `ADR-EVO-16` y `ADR-EVO-17` con fecha 2026-11-12, alcance y justificación en los registros canónicos de arquitectura.
  2. *Reconciliación Documental Completa:* Aclarada la consistencia física local de WO-EVO-27 y corroborada la integridad de los informes WO-EVO-25 a WO-EVO-29.
  3. *Allowlist Exacta Archivo por Archivo:* Delimitados 49 archivos de `src/`, 13 suites de `tests/`, 29 documentos de `Workflow/`, tooling de `scripts/`, configuraciones y las 20 eliminaciones de dominios federados podados.
  4. *Reproducibilidad Criptográfica 100%:* Paridad confirmada bit a bit para `evocara-1.0.0.tgz` (SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`), SBOM CycloneDX 1.5 y Manifiesto SLSA v1.0.
  5. *Preservación de Staging y Prohibición Irreversible:* 100 archivos staged conservados intactos; cero commits, tags o publicaciones automáticas.
- **Artefactos Entregables:** `Workflow/WO-EVO-30.md`.




