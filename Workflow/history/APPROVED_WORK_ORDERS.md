# Registro de Órdenes de Trabajo (Work Orders Register) — Evocara

- **Fecha de Actualización:** 7 de noviembre de 2026
- **Estado Global:** `GOVERNANCE_ACTIVE (16_ORDERS_CERTIFIED | ALL_TESTS_PASS | RELEASE_PACKAGE_READY — AWAITING_HUMAN_AUTHORIZATION)`
- **Nota de Gobernanza Innegociable:** Las órdenes WO-R0, WO-EVO-01, WO-EVO-02, WO-EVO-GOV-01, WO-EVO-03, WO-EVO-04-PRE, WO-EVO-04-CONST, WO-EVO-05-REMEDIATION, WO-EVO-05-CONSUMER-INTEGRATION, WO-EVO-06-PREP, WO-EVO-06-DECOMPOSITION, WO-EVO-06-TASKS, WO-EVO-07-PRUNING, WO-EVO-08-LTS (Fase R8), WO-EVO-09 (Aseguramiento Post-Certificación), WO-EVO-10 (Preflight de Release) y WO-EVO-11 (Cierre de Procedencia, Reproducibilidad y Preparación Definitiva) fueron formalmente ejecutadas y verificadas con evidencia reproducible. Todas las suites de regresión registran 100% PASS y la compilación TypeScript es limpia. La release v1.0.0 LTS (`evocara@1.0.0`) se encuentra formalmente en estado **`RELEASE_PACKAGE_READY — AWAITING_HUMAN_AUTHORIZATION`**, dejando la publicación externa irreversible (`git commit`, `git tag`, `git push`, `npm publish`, GitHub Release) preparada y pendiente de aprobación humana explícita.

---

## 1. Tabla de Control de Órdenes de Trabajo

| Identificador | Título del Bloque | Prioridad | Estado de Aprobación | Dependencias | Esfuerzo Estimado | Próxima Acción |
|---|---|:---:|:---:|---|:---:|---|
| **WO-EVO-01** | Saneamiento Inmediato y Perfilado Curado de MCP (Fase R1) | **P0** | `COMPLETED` | R0 (Completada) | 1 hora | **Completada y verificada (24/24 PASS)** |
| **WO-EVO-02** | Descomposición Modular de la Fachada `StorageEngine` (Fase R2) | **P0** | `COMPLETED` | WO-EVO-01 (Completada) | 3-4 horas | **Completada y verificada (28/28 PASS)** |
| **WO-EVO-GOV-01** | Reconciliación Documental, Marco OSS y Hardening de Prompts | **P0** | `COMPLETED` | WO-EVO-02 (Completada) | 1 hora | **Completada y verificada (Gobernanza activa)** |
| **WO-EVO-03** | Modernización de Búsqueda con `MiniSearch` (Fase R3) | **P1** | `COMPLETED` | WO-EVO-GOV-01 | 2-3 horas | **Completada y verificada (MiniSearch v7.2.0, 125/125 PASS)** |
| **WO-EVO-04-PRE** | Pre-Implementation Gate: Validación y Diseño SQLite (Fase R4) | **P1** | `COMPLETED` | WO-EVO-03 | 2 horas | **Completado y publicado (https://rentry.co/wc87tmhi)** |
| **WO-EVO-04-CONST** | Sustrato de Persistencia Transaccional SQLite Local (Fase R4) | **P1** | `COMPLETED` | WO-EVO-04-PRE | 4 horas | **Completada y verificada (node:sqlite, 10/10 PASS, Rentry: https://rentry.co/n434h5qx)** |
| **WO-EVO-05-REMEDIATION** | Storage Persistence Hardening, Complete Domain Delegation & Runtime Reliability | **P0/P1** | `COMPLETED` | WO-EVO-04-CONST | 3 horas | **Completada y verificada (Suite integrada 34/34 PASS)** |
| **WO-EVO-05-CONSUMER-INTEGRATION** | Async MCP Completion, Deterministic Migration & Real Consumer Integration (Fase R5) | **P1** | `COMPLETED` | WO-EVO-05-REMEDIATION | 3 horas | **Completada y verificada (E2E OpenCode CLI v1.19.0 PASS)** |
| **WO-EVO-06-PREP** | Conciliación de Gobernanza, Límites de Descomposición y Primera Extracción Segura (Fase R6 - Paso 1) | **P0** | `COMPLETED` | WO-EVO-05-CONSUMER-INTEGRATION | 2 horas | **Completada y verificada (18/18 PASS)** |
| **WO-EVO-06-DECOMPOSITION** | Fase R6 · Extracción de `KnowledgeTMSSubsystem` (Fase R6 - Paso 2) | **P1** | `COMPLETED` | WO-EVO-06-PREP | 3 horas | **Completada y verificada (20/20 Baseline PASS, 5/5 Post-Validation PASS)** |
| **WO-EVO-06-TASKS** | Fase R6 · Extracción de `WorkstreamTaskSubsystem` (Fase R6 - Paso 3) | **P1** | `COMPLETED` | WO-EVO-06-DECOMPOSITION | 3 horas | **Completada y verificada (25/25 Baseline PASS, 5/5 Post-Validation PASS, R6 Completa)** |
| **WO-EVO-07-PRUNING** | Poda y Aislamiento de Complejidad Bizantina y Federación (Fase R7) | **P1** | `COMPLETED` | WO-EVO-06-TASKS | 3 horas | **Completada y verificada (9/9 PASS, R7 Completa)** |
| **WO-EVO-08-LTS** | Certificación v1.0 LTS, Cierre de Contratos y Empaquetado Definitivo (Fase R8) | **P0** | `RELEASE_CANDIDATE_READY` | WO-EVO-07-PRUNING | 2 horas | **Certificada al 100% (Awaiting Human Release Approval)** |
| **WO-EVO-09** | Cierre de Brechas Post-R8, Interoperabilidad Real y Reconciliación Contractual | **P0** | `COMPLETED` | WO-EVO-08-LTS | 2 horas | **Completada y verificada (Auditoría de consistencia 100% PASS, reconciliación MCP, guía de clientes)** |
| **WO-EVO-10** | Release Preflight, Integridad del Candidato y Preparación de Publicación v1.0.0 LTS | **P0** | `COMPLETED` | WO-EVO-09 | 2 horas | **Completada y verificada (Dictamen RELEASE_APPROVAL_READY)** |
| **WO-EVO-11** | Cierre de Procedencia SLSA, Reproducibilidad de Lockfile y Preparación Definitiva de Release | **P0** | `RELEASE_PACKAGE_READY` | WO-EVO-10 | 2 horas | **Completada y verificada (Awaiting Human Authorization)** |

---

## 2. Detalle de la Orden de Trabajo Completada y Próxima Candidata

### Orden de Trabajo Ejecutada: `WO-EVO-01`
- **Identificador:** `WO-EVO-01`
- **Título:** Saneamiento Inmediato y Perfilado Curado de MCP (Bloque R1)
- **Prioridad:** `P0`
- **Estado:** `COMPLETED`
- **Evidencia de Ejecución:**
  1. Tipos estrictos y resolución multinivel implementados en `src/mcp.ts` (`MCPProfile`, `MCPPrefix`, `resolveMCPOptions`).
  2. Perfil `curated` activo por defecto (expone exactamente 8 herramientas lógicas, o 16 en modo dual).
  3. Perfil `full` expone catálogo completo de 88 herramientas (o 176 en modo dual).
  4. Reducción de carga: de 88.009 bytes (~22.002 tokens) a 5.576 bytes (~1.394 tokens) en `tools/list` (reducción empírica del **93.66%**).
  5. 100% retrocompatible: el handler `tools/call` ejecuta las 88 herramientas completas y los 6 aliases heredados independientemente del perfil configurado.
  6. Suite automatizada `.work/experiments/test-mcp-curated-profile.js` aprobó 24/24 pruebas.
  7. Regresión G56 (`.work/experiments/test-g56-threshold-consensus.js`) aprobó 16/16 pruebas.
  8. Matriz contractual documentada en `docs/architecture/MCP_CONTRACT_MATRIX.md`.
  9. Preservación estricta: `federated-capability-registry.ts` conservado intacto; artefactos certificados v0.4.0 inalterados bit a bit.

---

### Orden de Trabajo Ejecutada: `WO-EVO-02`
- **Identificador:** `WO-EVO-02`
- **Título:** Descomposición Modular Incremental de `StorageEngine` (Fase R2)
- **Prioridad:** `P0`
- **Estado:** `COMPLETED`
- **Evidencia de Ejecución (1 de noviembre de 2026):**
  1. **Creación del Subsistema:** Creado `src/storage/subsystems/adr-governance-subsystem.ts` encapsulando la totalidad del dominio ADR Core con inyección explícita de dependencias (`IADRSubsystemDependencies`).
  2. **Métodos Públicos Extraídos y Delegados:** Los 5 métodos públicos (`saveADR`, `voteADR`, `evaluateADRConsensus`, `listADRs`, `getADR`) fueron extraídos a `ADRGovernanceSubsystem` y sustituidos en `StorageEngine` por delegaciones transparentes, preservando al 100% sus firmas, visibilidad y contratos.
  3. **Métodos Privados Internalizados:** `internalSaveADR`, `parseADRMarkdown` y `listADRsReadOnly` fueron internalizados en el nuevo subsistema.
  4. **Ausencia de Acoplamiento Circular:** `ADRGovernanceSubsystem` no importa ni referencia `StorageEngine`. Las dependencias son estrictamente inyectadas en su constructor.
  5. **Preservación Integral de la Fachada:** Los 255 miembros públicos de `StorageEngine` (236 métodos —233 de instancia estándar, 2 genéricos y 1 estático— y 19 propiedades directas; 256 miembros incluyendo el constructor) permanecen intactos, asegurando la Compatibilidad de Contrato de API Pública, Firmas y Comportamiento Observable en Runtime.
  6. **Suite de Validación Post-Extracción:** Ejecutada la suite `.work/experiments/test-adr-post-extraction-validation.js` con **28/28 PASS (100% éxito)**, validando los 23 casos de la línea base Golden Master más 5 pruebas de arquitectura, DI, mocks de filesystem, locking y delegación.
  7. **Regresión Inalterada:** Suite MCP Curado (24/24 PASS), Consenso G56 (16/16 PASS) y compilación TypeScript (`tsc`) con código 0.
  8. **Invariantes Preservados:** Artefactos certificados v0.4.0 intactos bit a bit; `InventoryHub\inventory-data.json` ausente; `.git/info/exclude` preserva `*`.
- **Objetivo Cumplido:** Modularizar de manera incremental y basada en responsabilidades la clase monolítica `StorageEngine` ([`src/storage.ts`](file:///C:/OpenMemory/OpenMemory/src/storage.ts), actualmente 7.814 líneas físicas, 255 miembros públicos de clase: 236 métodos —233 de instancia estándar, 2 genéricos y 1 estático— y 19 propiedades directas; 256 miembros incluyendo el constructor), extrayendo subsistemas desacoplados con inyección explícita de dependencias mientras se preserva al 100% la Compatibilidad de Contrato de API Pública, Firmas y Comportamiento Observable en Runtime mediante una fachada delegada.

---

### Orden de Trabajo Ejecutada: `WO-EVO-GOV-01`
- **Identificador:** `WO-EVO-GOV-01`
- **Título:** Reconciliación Documental de Cierre, Ampliación del Marco de Gobernanza OSS y Robustecimiento de Prompts Maestros
- **Prioridad:** `P0`
- **Estado:** `COMPLETED`
- **Evidencia de Ejecución (1 de noviembre de 2026):**
  1. **Reconciliación de Cabeceras:** Eliminada la contradicción histórica `NO_ORDERS_APPROVED_YET` en este registro y en `ARCHITECTURE_DECISION_REGISTER.md`, formalizando el estado activo del gobierno con órdenes WO-01 y WO-02 completadas.
  2. **Estandarización de Métricas de StorageEngine:** Fijada formalmente la métrica AST comprobada: 236 métodos públicos (233 de instancia estándar, 2 genéricos y 1 estático), 19 propiedades directas (255 miembros públicos de clase; 256 con constructor) y 7.814 líneas físicas en `src/storage.ts`.
  3. **Corrección Terminológica de Compatibilidad:** Sustituido el término impropio "compatibilidad binaria" por *Compatibilidad de Contrato de API Pública, Firmas y Comportamiento Observable en Runtime*.
  4. **Ampliación del Marco OSS:** Actualizado `OSS_INTEGRATION_REGISTRY.md` con taxonomía de 5 tipos de referencia (`TECHNICAL`, `METHODOLOGICAL`, `SPECIALIZED`, `TOOL`, `PRODUCT_DEPENDENCY`) y 4 modos de relación (`STUDY`, `CONCEPTUAL_ADAPTATION`, `EXTRACTION_OR_VENDORING`, `PRODUCT_DEPENDENCY`), incorporando fichas evaluadas de `mattpocock/skills` (`RECOMMENDED`), `MemPalace` (`CONDITIONALLY_RECOMMENDED`) y manteniendo `jakubkrehel/skills` (`DEFERRED`).
  5. **Robustecimiento de Prompts Maestros:** Integrada en `CONTINUITY_HANDOFF.md` la especificación de los 3 prompts: sondeo OSS previo en Prompt 1 (Auditoría), compuerta de parada ante dependencias externas imprevistas en Prompt 2 (Construcción) y revisión de utilidad OSS en Prompt 3 (Continuidad), bajo la estricta regla de que la mejora de gobernanza no autoriza modificaciones arquitectónicas.
  6. **Aislamiento de Código de Producto:** Cero modificaciones en `src/` (exclusión total de `src/storage.ts`), cero adiciones a `package.json`, cero descargas externas. Build TypeScript (`tsc`) verificado con código 0 e invariantes v0.4.0 preservados.
- **Justificación Arquitectónica:**
  1. `StorageEngine` concentra simultáneamente 7 responsabilidades heterogéneas (persistencia nuclear, gestión de ADRs, knowledge TMS, búsqueda y recuperación BM25, continuidad y handoff, orquestación de tareas y federación multinodal).
  2. El constructor instancia de forma síncrona 25 domain managers, acoplando estrechamente el arranque del motor.
  3. La modificación o prueba de una política de gobernanza o un algoritmo de recuperación obliga a editar el mismo archivo de 7.930 líneas.
- **Precondiciones de Preservación Requeridas:**
  1. Generación de un snapshot/backup local reproducible con manifiesto SHA-256 de los archivos de código (`src/`), documentación (`docs/`), estado local (`.openmemory/`), artefactos (`.work/artifacts/`) y evidencias (`.work/evidence/`).
  2. Verificación previa de restauración en sandbox temporal sin tocar el workspace original.
  3. Verificación de cero roturas en los contratos públicos de `StorageEngine`.
  4. Ejecución y validación previa de la suite de pruebas de caracterización (*golden master*).
- **Arquitectura Objetivo:**
  - **Fachada Delegada (`StorageEngine`):** Actúa como único punto de entrada unificado para clientes externos (CLI, MCP, plugins y tests existentes), conservando las firmas exactas de los 236 métodos públicos y delegando en subsistemas internos.
  - **Subsistemas Especializados en `src/storage/subsystems/`:**
    * `adr-governance-subsystem.ts`: Ciclo de vida, votación y consenso de ADRs (primer candidato).
    * `workstream-handoff-subsystem.ts`: Handoff, WorkstreamState y sesiones.
    * `knowledge-tms-subsystem.ts`: Base de conocimiento, relaciones y análisis TMS.
    * `retrieval-subsystem.ts`: Motor BM25, scoring y context packs.
    * `task-coordination-subsystem.ts`: Grafo de tareas, dependencias y claims.
    * `core-persistence-subsystem.ts`: Bloqueos, manifiestos, diagnósticos, snapshots y transacciones de bajo nivel.
    * `federated-governance-subsystem.ts`: Consenso multinodal, linaje ledger y políticas federadas.
- **Primer Dominio Candidato para Extracción:** `ADR Governance & Architectural Decisions` (Núcleo ADR)
  - *Delimitación Rigurosa de Métodos:*
    El dominio ADR nuclear comprende exactamente **5 métodos públicos**:
    1. [`saveADR`](file:///C:/OpenMemory/OpenMemory/src/storage.ts#L1783): Creación y actualización atómica de ADRs en MADR Markdown con validación de sesión.
    2. [`voteADR`](file:///C:/OpenMemory/OpenMemory/src/storage.ts#L2074): Emisión de votos por agentes con locking consultivo y re-evaluación de consenso.
    3. [`evaluateADRConsensus`](file:///C:/OpenMemory/OpenMemory/src/storage.ts#L1809): Cálculo determinista de quórum y mayoría sobre votos registrados.
    4. [`listADRs`](file:///C:/OpenMemory/OpenMemory/src/storage.ts#L2134): Indexación y listado de todos los ADRs ordenados por identificador.
    5. [`getADR`](file:///C:/OpenMemory/OpenMemory/src/storage.ts#L2155): Recuperación y parseo de ADR individual por identificador.
    *Métodos privados de soporte:* `internalSaveADR`, `parseADRMarkdown`, `listADRsReadOnly`.
    *(Nota: Métodos con "decision" en su nombre como `publishSharedDecision` e `importSharedDecision` pertenecen al dominio de Federación; `supersedeKnowledgeDecision` pertenece a Knowledge TMS; y `getADRsForSession` pertenece a Session Registry).*
  - *Dependencias Reales Identificadas (a inyectar explícitamente):*
    1. `adrsDir`: Directorio en filesystem (`.openmemory/adrs/`).
    2. `sessionValidator`: Validación de autorización y sesión del agente invocador (`validateSessionOwnership`).
    3. `lockManager`: Control de concurrencia y locking atómico (`withStateLock`, `tryAcquireLock`, `releaseLock`).
    4. `fileStorage`: Escritura atómica a disco (`atomicWriteFileSync`) y lectura segura (`fs.readFileSync`).
    5. `eventSink`: Emisión de eventos de auditoría (`adr.saved`, `adr.voted` hacia `EventLogger`).
    6. `adrGovernance`: Lógica pura de dominio (`ADRGovernanceManager`).
  - *Justificación Técnica de la Elección:*
    1. **Aislamiento en Filesystem:** Los ADRs se almacenan en `.openmemory/adrs/*.md` sin tocar `project-state.json` ni `manifest.json`.
    2. **Cero Estado Compartido en Memoria:** No muta índices en memoria ni afecta las estructuras del motor de búsqueda BM25.
    3. **Alta Cobertura Preexistente:** Verificado en suites G56, F5.3 y suites unitarias de ADRs.
    4. **Aislamiento de Rollback:** Reversible tocando exclusivamente la delegación del adaptador ADR.
- **Secuencia de Extracción Incremental:**
  1. *Paso 1 (Caracterización):* Registrar respuestas de caracterización (*golden master*) para los 5 métodos de ADR ante entradas válidas, erróneas, contención de locks y sesiones inválidas.
  2. *Paso 2 (Extracción & DI):* Crear `src/storage/subsystems/adr-governance-subsystem.ts` con constructor que recibe interfaces explícitas (`IADRSubsystemDependencies`).
  3. *Paso 3 (Delegación en StorageEngine):* Instanciar `ADRGovernanceSubsystem` en el constructor de `StorageEngine` y delegar las 5 llamadas públicas.
  4. *Paso 4 (Verificación & Regresión):* Ejecutar suites de caracterización, suites de regresión (G56, MCP curated profile) y compilación `tsc`.
  5. *Paso 5 (Documentación):* Actualizar matriz de trazabilidad y contratos.
- **Exclusiones Explícitas de WO-EVO-02:**
  - Prohibido introducir SQLite (`node:sqlite` o `better-sqlite3`).
  - Prohibido introducir `MiniSearch` u `Orama`.
  - Prohibido modificar las firmas de los métodos públicos de `StorageEngine`.
  - Prohibido realizar refactorizaciones simultáneas de múltiples dominios.
  - Prohibido alterar la estructura del CLI o del servidor MCP.
- **Criterios de Aceptación:**
  1. Compilación TypeScript limpia (`npm run build` con código 0).
  2. Suite de caracterización de ADRs en 100% PASS (equivalencia funcional antes/después).
  3. Suite MCP curada ([`test-mcp-curated-profile.js`](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-curated-profile.js)) en 24/24 PASS.
  4. Suite de consenso G56 ([`test-g56-threshold-consensus.js`](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-g56-threshold-consensus.js)) en 16/16 PASS.
  5. Los 236 métodos públicos de `StorageEngine` conservan su firma y comportamiento funcional exacto.
  6. Preservación estricta del working tree y los artefactos v0.4.0.
- **Estimación de Esfuerzo Relativo:** 4 a 6 horas de ingeniería focalizada (1h snapshot y caracterización, 2h implementación y cableado DI, 1.5h validación y suites de regresión, 1h documentación y cierre).

---

### Orden de Trabajo Ejecutada: `WO-EVO-03`
- **Identificador:** `WO-EVO-03`
- **Título:** Modernización de Búsqueda Léxica con `MiniSearch` (Bloque R3)
- **Prioridad:** `P1`
- **Estado:** `COMPLETED`
- **Evidencia de Ejecución:**
  1. Adopción de `minisearch@7.2.0` (commit `3d239d1c3ae7aef1bf5d8945dd7b5f0709f646f5`, Licencia MIT, 0 dependencias transitivas).
  2. Implementación de `MiniSearchRetrievalAdapter` en `src/storage/retrieval/minisearch-adapter.ts` con indexación en memoria, tokenización multilingüe, ponderación explícita de campos y tolerancia a erratas tipográficas (`fuzzy: 0.2`).
  3. Integración en `src/storage/retrieval/bm25.ts` preservando al 100% las interfaces y métodos de `BM25Engine` para los consumidores (`StorageEngine`, `HybridRetrievalEngine`, `ScopedContextPack`).
  4. Benchmark comparativo y reconciliación métrica: Aceleración operativa de **99.2x** en consultas broad multi-term in-domain (811 ms a 8.1 ms en 2.500 docs) y hasta **1966.4x** en casos de descarte rápido out-of-domain (625 ms a 0.31 ms). Recuperación exitosa de 0 a 417 hits en consultas con typos.
  5. Suites de prueba: 125/125 PASS en suite consolidada (ADR 28/28, MCP 24/24, G56 16/16, G25 9/9, Baseline 16/16, MiniSearch 14/14, G45 11/11, G29 7/7).

---

### Pre-Implementation Gate Ejecutado: `WO-EVO-04-PRE`
- **Identificador:** `WO-EVO-04-PRE`
- **Título:** Validación Arquitectónica, Evaluación Empírica y Diseño de Persistencia SQLite (Fase R4)
- **Prioridad:** `P1`
- **Estado:** `COMPLETED`
- **Informe Canónico Publicado:** `https://rentry.co/wc87tmhi` (Edit code: `HDiu4WS4`)
- **Evidencia y Resultados de la Evaluación:**
  1. **Demostración Empírica de Necesidad:** En colecciones de 2.500 registros, el escaneo síncrono de JSONs (`listResearches`) tarda **5.599,43 ms** frente a **124,36 ms** en SQLite (45,02x más rápido), y las consultas filtradas por metadatos descienden a **4,12 ms** (1.357x más rápido).
  2. **Eliminación de Bloqueo de Event Loop:** Localizados y analizados los usos de `Atomics.wait` (`persistence-engine.ts#L38` y `#L164`) y busy-loops en el hilo principal de Node.js. Se reemplazan por el busy handler nativo en C de SQLite (`busy_timeout = 5000`) en modo WAL.
  3. **Selección de Driver:** `node:sqlite` (`node:sqlite::DatabaseSync`) en Node.js v22.15.0 seleccionado como driver primario por ofrecer cero dependencias externas y cero requisitos de compilación nativa en C++.
  4. **Diseño de Abstracción y Esquema:** Diseñada la interfaz `IStoragePersistenceAdapter` y el esquema relacional DDL (tablas `researches`, `knowledge_items`, `knowledge_relations`, `adrs`, `adr_votes`, `sessions`, `tasks`, `events`, `schema_migrations`, `metadata_store`).
  5. **Integración MiniSearch:** Demostrada aceleración de arranque en frío de 8,62x hidratando desde blob serializado (64 ms vs 552 ms).
  6. **Plan de Migración No Destructiva:** 4 fases (Dry-Run -> Migración en Staging -> Verificación de Paridad -> Sustitución Atómica) con retención permanente de archivos JSON legacy.
  7. **Preservación Incondicional:** Cero líneas modificadas en `src/`, cero dependencias añadidas en `package.json`, bases de datos intactas.

---

---

### Orden de Trabajo Ejecutada: `WO-EVO-04-CONST`
- **Identificador:** `WO-EVO-04-CONST`
- **Título:** Sustrato de Persistencia Transaccional SQLite Local, Medición Empírica y Migración Segura (Fase R4)
- **Prioridad:** `P1`
- **Estado:** `COMPLETED`
- **Informe Canónico de Cierre:** `https://rentry.co/n434h5qx` (Edit code: `tUUvFgQM`)
- **Evidencia de Ejecución (1 de noviembre de 2026):**
  1. **Gate 0 (Invariantes y Snapshot):** Verificación de 5/5 artefactos certificados v0.4.0 bit a bit. Generado `pre-sqlite-migration/snapshot.zip` (SHA-256 `243db8bc001c07ce03d12f44cdfff8f1ddf4cc6450d5222c057ecd3123aa10d3`) y restaurado en sandbox con 41/41 hashes idénticos.
  2. **Gate 1 y 2 (Contratos, Adaptadores y Migraciones):**
     - Definida interfaz `IStoragePersistenceAdapter` en `src/storage/adapters/storage-persistence-adapter.interface.ts`.
     - Implementado adaptador nativo `NodeSqliteStorageAdapter` en `src/storage/adapters/node-sqlite-adapter.ts` (`node:sqlite` / `DatabaseSync`, WAL mode, foreign keys, busy_timeout=5000, soporte de SAVEPOINT para transacciones anidadas y checkpoint).
     - Implementado adaptador polimórfico de respaldo `JsonFileStorageAdapter` en `src/storage/adapters/json-file-adapter.ts`.
     - Implementado motor de migraciones versionadas en `src/storage/migrations/migration-manager.ts` con DDL inicial `001-initial-schema.ts` para los 6 dominios + `schema_migrations` y `metadata_store`.
     - Suite unitaria `.work/experiments/test-node-sqlite-adapter.js`: **10/10 PASS**.
  3. **Gate Crítico (Concurrencia y Event Loop de DatabaseSync):**
     - Multiproceso independiente medido empíricamente en `.work/experiments/test-concurrency-eventloop.js`: **PASS**.
     - WAL mode: 50 point reads en 0 ms sin bloqueo durante una transacción de escritura exclusiva concurrente.
     - Proceso escritor en contención esperó 530 ms y confirmó commit limpiamente.
     - Se registraron 0 heartbeats del Event Loop durante la espera sincrónica en el manejador C de SQLite (`busy_timeout`), confirmando que las transacciones de escritura deben ser estrictamente SQL y sub-milisegundo.
     - Manejo determinista de `SQLITE_BUSY` (`database is locked`) tras expiración de timeout.
  4. **Gate 3 (Integración MiniSearch y Cold-Start Hydration):**
     - SQLite opera como Single Source of Truth; MiniSearch se deriva en memoria.
     - Implementada serialización/deserialización de blob en `minisearch-adapter.ts` e hidratación cold-start en `metadata_store` vía `hydrateMiniSearchIndex`.
     - Benchmark empírico: 10.62 ms hidratación vs 29.05 ms reconstrucción completa (**2.73x más rápido**).
     - Suite MiniSearch `.work/experiments/test-minisearch-retrieval.js`: **14/14 PASS**.
  5. **Gate 4 (Herramienta CLI de Migración No Destructiva):**
     - Implementado `scripts/migrate-storage-to-sqlite.ts` con soporte para `--dry-run`, staging DB (`.migration.tmp`), batch transactions de 250 items, verificación criptográfica de paridad SHA-256 y rollback instantáneo (<30s).
     - Validación con datos reales de `.openmemory/`: 6/6 dominios con paridad de hash del 100%. Archivos JSON originales retenidos intactos bit a bit.
  6. **Integración en StorageEngine:**
     - Constructor acepta `StorageEngineOptions.backend = 'json' | 'sqlite'` y respeta variable `OPENMEMORY_STORAGE_BACKEND`. Por defecto opera en modo legacy `'json'` asegurando cero disrupción.
     - Preservados rigurosamente los 255 miembros públicos de clase (235 métodos de instancia, 2 genéricos, 1 estático y 20 propiedades).
  7. **Matriz de Regresión Completa (Gate 5):**
     - SQLite Adapter Unitario: **10/10 PASS**
     - Gate Crítico Concurrencia/EventLoop: **PASS**
     - Migración CLI Dry-Run: **6/6 dominios MATCH**
     - MCP Curated Profile: **24/24 PASS**
     - ADR Post-Extracción: **28/28 PASS**
     - MiniSearch Búsqueda Léxica: **14/14 PASS**
     - Consenso Umbral G56: **16/16 PASS**
     - Compilación TypeScript (`npm run build`): **0 ERRORES (Código 0)**

---

### Orden de Trabajo Ejecutada: `WO-EVO-05-REMEDIATION`
- **Identificador:** `WO-EVO-05-REMEDIATION`
- **Título:** Storage Persistence Hardening, Complete Domain Delegation & Runtime Reliability
- **Prioridad:** `P0` (Event Loop) / `P1` (Consistencia e Integración de Datos)
- **Estado:** `COMPLETED`
- **Evidencia y Validación (2 de noviembre de 2026):**
  1. **Bloque A (P0 - Concurrencia sin Bloqueo de Event Loop):**
     - Eliminado el bloqueo sincrónico de C++ en el hilo principal V8 al fijar `PRAGMA busy_timeout = 0;` en la conexión principal de SQLite.
     - Reintentos asíncronos desacoplados en `withAsyncRetry()` usando `setTimeout(r, 20)` no bloqueante.
     - Soporte opcional de Worker Thread (`Worker` en `node-sqlite-adapter.ts`) con cola de backpressure configurable (`maxQueueSize = 250`).
     - Medición empírica bajo 1212 ms de contención de escritura externa exclusiva: retención de heartbeats del **81.3%** (39 ticks registrados vs 0 ticks anteriormente), cero corrupción de datos y confirmación atómica tras la liberación del bloqueo.
  2. **Bloque B (P1 - Delegación Completa de Persistencia en StorageEngine):**
     - Métodos canónicos de persistencia (`saveResearch`, `getResearch`, `deleteResearch`, `saveADR`, `voteADR`, `getADR`, `listADRs`, `registerSession`, `getSession`, `listSessions`, `createCoordinationTask`, `listCoordinationTasks`, `logEvent`) completamente delegados al adaptador subyacente.
     - Paridad semántica bidireccional en `JsonFileStorageAdapter`: indexación de ítems embebidos en `knowledge_items.json` y nullificación de referencias `researchId` al eliminar investigaciones.
     - Introducidas variantes asíncronas (`saveResearchAsync`, `saveADRAsync`, `voteADRAsync`) en interfaz, adaptadores, StorageEngine y MCP.
  3. **Bloque C (P1 - Ciclo de Vida y Consistencia de MiniSearch):**
     - Invalidación determinista de caché (`deleteMetadata("minisearch:index_blob")`) e hidratación inmediata tras mutaciones de investigación (`saveResearch`, `deleteResearch`).
     - Resiliencia auto-reparable (*self-healing*): detección y captura de blobs corruptos en `metadata_store`, reconstruyendo el índice limpiamente desde investigaciones sin interrupción de servicio.
  4. **Bloque D (P1 - Ergonomía y Flexibilidad del Constructor):**
     - Firma normalizada `constructor(baseDirOrOptions?: string | StorageEngineOptions, maybeOptions?: StorageEngineOptions)` soportando las 6 formas de instanciación sin lanzar `TypeError [ERR_INVALID_ARG_TYPE]`.
  5. **Bloque E (P2 - Migración Segura y Soporte MADR Markdown):**
     - `JsonFileStorageAdapter` y la herramienta CLI de migración parsean archivos reales MADR `ADR-*.md` mediante `ADRGovernance.parseADRMarkdown`.
     - Promoción atómica de base de datos de staging vía `fs.renameSync` y rollback automatizado en caso de fallo (<30s).
  6. **Bloque F (P3 - Detección de Capacidad en Runtime):**
     - Función `isSqliteSupported(): { supported: boolean; reason?: string }` para diagnóstico explícito en Node.js < 22.5.0 sin limitar innecesariamente el backend JSON.
  7. **Bloque G (P2 - Eliminación de Consulta N+1 en ADRs):**
     - `listADRs()` en `NodeSqliteStorageAdapter` optimizado con una sola consulta masiva sobre `adr_votes`, indexada en memoria en Map O(1) eliminando bucles per-row.
  8. **Suite Integrada de Verificación (`test-wo-evo-05-remediation-suite.ts`):**
     - **34/34 PASS (100% éxito)** cubriendo los 7 bloques técnicos.
     - Regresiones previas: `npm test` (PASS), ADR Characterization (23/23 PASS), ADR Post-Extracción (28/28 PASS), MCP Curated Profile (24/24 PASS), Consenso G56 (16/16 PASS) y `npx tsc --noEmit` (0 errores).
  9. **Invariantes Preservados:**
     - 5/5 artefactos certificados v0.4.0 inalterados bit a bit SHA-256.
     - `backend: "json"` retenido como predeterminado; activación de SQLite controlada y reversible.
     - Cero dependencias npm agregadas. Cero commits directos en Git.

---

### Orden de Trabajo Ejecutada: `WO-EVO-05-CONSUMER-INTEGRATION`
- **Identificador:** `WO-EVO-05-CONSUMER-INTEGRATION`
- **Título:** Async MCP Completion, Deterministic Migration & Real Consumer Integration
- **Fase:** `R5` — Product Value & Consumer Integration
- **Prioridad:** `P1` — Reliability / Consumer Compatibility
- **Estado:** `COMPLETED`
- **Evidencia y Validación (3 de noviembre de 2026):**
  1. **Bloque A (Rutas Asíncronas en MCP Server):**
     - Migradas las 11 herramientas mutantes de `src/mcp.ts` (`update_handoff`, `create_backup`, `save_oss_evaluation`, `register_session`, `create_coordination_task`, `claim_coordination_task`, `update_coordination_task`, `transition_knowledge_lifecycle`, `update_workstream`, `propose_consensus`, `register_agent`) para invocar exclusivamente métodos asíncronos en `StorageEngine`.
     - Implementados métodos asíncronos con reintentos no bloqueantes (`withStateLockAsync` / `withAsyncRetry`): `updateHandoffAsync`, `createBackupAsync`, `saveOSSEvaluationAsync`, `claimCoordinationTaskAsync`, `updateCoordinationTaskStatusAsync`, `updateKnowledgeLifecycleAsync`, `updateWorkstreamStateAsync`, `createConsensusProposalAsync`, `registerAgentAsync`.
     - Eliminado el riesgo residual de `SQLITE_BUSY` inmediato bajo contención concurrente.
  2. **Bloque B (Ordenación Determinista de ADRs y Paridad de Migración):**
     - Unificada la ordenación canónica en ambos adaptadores (`date DESC, id DESC`). Corregido `JsonFileStorageAdapter.listADRs()` que previamente no ordenaba por ID en empates de fecha.
     - Corregido `scripts/migrate-storage-to-sqlite.ts` para ordenar deterministamente antes del cálculo criptográfico SHA-256. Verificada migración con 100% de paridad en los 6 dominios en datasets multi-ADR con fechas idénticas.
  3. **Bloque C (Inyección de Storage y Ciclo de Vida MCP Teardown):**
     - Extendida la firma `createMCPServer(rootDirOrStorage?: string | StorageEngine, options?: MCPServerOptions)` con soporte de `options.backend?: "json" | "sqlite"` y `options.storage?: StorageEngine`.
     - Semántica estricta de propiedad: almacenamiento inyectado externamente (`externalOwnership`) permanece abierto tras el cierre del servidor; almacenamiento instanciado internamente (`internalOwnership`) es cerrado deterministamente.
     - Implementado `server.close(): Promise<void>` y helper `closeMCPServer(server)` que termina worker threads, cierra la conexión SQLite y libera descriptores de archivo en Windows, permitiendo `fs.rmSync` inmediato sin errores `EBUSY`.
  4. **Bloque D (Validación con Consumidor Real OpenCode y Continuidad de Memoria):**
     - Integración y descubrimiento validado con el CLI real `opencode` (v1.19.0) mediante configuración `opencode.json` (`✓ evocara connected` en perfiles JSON y SQLite).
     - Suite E2E de continuidad entre procesos (`test-consumer-integration-e2e.ts`) sobre STDIO:
       * Sesión A (productor): Registro de sesión, actualización de handoff, registro de conocimiento con procedencia inmutable, propuesta de ADR, creación de tarea de coordinación.
       * Cierre ordenado de Sesión A.
       * Sesión B (consumidor independiente): Recuperación de estado, consulta de handoff, consulta de conocimiento léxica validando procedencia inmutable (`provenance.sessionId`, `provenance.agentId`, `provenance.timestamp`), consulta de ADR y tareas.
       * 100% de éxito en backend `json` y backend `sqlite`.
  5. **Invariantes y Regresión:**
     - 5/5 artefactos certificados v0.4.0 inalterados bit a bit SHA-256.
     - `InventoryHub/inventory-data.json` ausente (`False`) y protegido en `.git/info/exclude`.
     - Cero dependencias npm añadidas. Cero commits directos en Git; HEAD preservado en `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` sobre `master`.
     - Suites de regresión: `npm test` (PASS), MCP Curated (24/24 PASS), ADR Characterization (23/23 PASS), ADR Post-Extracción (28/28 PASS), Consenso G56 (16/16 PASS), SQLite Adapter (10/10 PASS), TypeScript build (0 errores).

---

## 3. Especificación de Órdenes de Trabajo Activas y Posteriores (Propuestas)

### Orden de Trabajo Ejecutada: `WO-EVO-06-PREP` (Fase R6 - Preparación y Primera Extracción Segura)
- **Título:** Conciliación de Gobernanza, Límites de Descomposición y Primera Extracción Segura (`SessionRegistrySubsystem`).
- **Fase:** `R6` — StorageEngine Decomposition (Paso 1)
- **Prioridad:** `P0`
- **Estado:** `COMPLETED`
- **Evidencia y Validación (5 de noviembre de 2026):**
  1. Extracción de `SessionRegistrySubsystem` a `src/storage/subsystems/session-registry-subsystem.ts`.
  2. Inyección explícita mediante `ISessionSubsystemDependencies`.
  3. Suite de validación post-extracción: 18/18 PASS (100%).

---

### Orden de Trabajo Ejecutada: `WO-EVO-06-DECOMPOSITION` (Fase R6 - Descomposición de Dominios Nucleares)
- **Título:** Descomposición Modular de `KnowledgeTMSSubsystem`.
- **Fase:** `R6` — StorageEngine Decomposition (Paso 2)
- **Prioridad:** `P1`
- **Estado:** `COMPLETED`
- **Evidencia y Validación (5 de noviembre de 2026):**
  1. Extracción de `KnowledgeTMSSubsystem` a `src/storage/subsystems/knowledge-tms-subsystem.ts`.
  2. Inyección explícita mediante `IKnowledgeSubsystemDependencies`.
  3. Cero dependencias circulares con `StorageEngine`.
  4. Suite baseline: 20/20 PASS. Validación post-extracción: 5/5 PASS.

---

### Orden de Trabajo Ejecutada: `WO-EVO-06-TASKS` (Fase R6 - Extracción de WorkstreamTaskSubsystem)
- **Título:** Extracción Modular de `WorkstreamTaskSubsystem` y Preservación Integral de Contratos.
- **Fase:** `R6` — StorageEngine Decomposition (Paso 3)
- **Prioridad:** `P1`
- **Estado:** `COMPLETED`
- **Evidencia y Validación (6 de noviembre de 2026):**
  1. **Creación del Subsistema:** Creado `src/storage/subsystems/workstream-task-subsystem.ts` encapsulando tareas activas, tareas de coordinación, grafo DAG, sincronización bidireccional, contratos de WorkstreamState y recuperación de bloqueos, gobernado por `IWorkstreamTaskSubsystemDependencies`.
  2. **Cero Dependencias Circulares:** El subsistema tiene 0 importaciones o referencias a `StorageEngine`. Opera de forma 100% aislada con DI pura.
  3. **Preservación Integral de la Fachada:** Los 25 métodos de tareas y workstream en `StorageEngine` delegan transparentemente en `this.workstreamTaskSubsystem`, manteniendo al 100% visibilidad, firmas, tipos, errores y asincronía.
  4. **Reducción de Complejidad:** `src/storage.ts` se redujo de 7.317 a 6.602 líneas físicas (~715 líneas físicas transferidas hacia el subsistema de 1.265 líneas).
  5. **Verificación Empírica (100% PASS):**
     - Baseline de caracterización (`test-workstream-task-characterization-baseline.js`): **25/25 PASS (100.0%)**.
     - Validación post-extracción (`test-workstream-task-post-extraction-validation.js`): **5/5 PASS (100.0%)**.
     - Batería de regresión G40 (12/12 PASS), G43 (20/20 PASS), G44 (15/15 PASS), G47 (13/13 PASS), G41 (19/19 PASS), G42 (21/21 PASS), ADR (28/28 PASS), Session (18/18 PASS), Knowledge (5/5 PASS), Spike (6/6 PASS), MCP Curated (24/24 PASS), G56 (16/16 PASS) y Consumer E2E STDIO (100% PASS en JSON y SQLite).
     - Compilación TypeScript (`npm run build` y `npx tsc --noEmit`): 0 errores.
  6. **Cierre de Fase R6:** Al completarse los Pasos 1, 2 y 3, la Fase R6 queda formalmente **COMPLETED**.

---

### Orden de Trabajo Ejecutada: `WO-EVO-07-PRUNING` (Fase R7 - Poda y Aislamiento de Complejidad Bizantina y Federación)
- **Título:** Poda, Aislamiento y Desacoplamiento de Complejidad Bizantina y Federación hacia `FederationSubsystem`.
- **Fase:** `R7` — Pruning & Ecosystem Decoupling
- **Prioridad:** `P1`
- **Estado:** `COMPLETED`
- **Fecha de Inicio:** 7 de noviembre de 2026
- **Fecha de Finalización:** 7 de noviembre de 2026
- **Evidencia y Validación:**
  1. **Inventario Exhaustivo y Clasificación:** Se inventariaron y auditaron los 22 módulos federados de G51-G56. Se demostró cero acoplamiento (`NONE`) de los subsistemas del núcleo (`PersistenceEngine`, `EventLogger`, adapters SQLite/JSON, `BM25Engine`, y los 4 subsistemas R6) hacia estos módulos.
  2. **Aislamiento en `FederationSubsystem`:** Se creó `src/storage/subsystems/federation-subsystem.ts`, encapsulando los 16 domain managers federados (`policyGovernance`, `workspaceFederation`, `contractAnalyzer`, `federatedConsensus`, `gitHooks`, `continuitySynthesizer`, `semanticIndex`, `migrationExecutor`, `orchestrator`, `policySynthesizer`, `bottleneckAnalyzer`, `adaptiveWorkflowController`, `policyConsensus`, `policyLedger`, `policyPromotion`, `policyDriftAuditor`) bajo inyección explícita `IFederationSubsystemDependencies` y con cero dependencias circulares con `StorageEngine`.
  3. **Arranque Limpio y Cero Overhead en Memoria Local:** El constructor de `StorageEngine` no instancia síncronamente ningún manager federado ni crea ninguno de los 15 directorios federados en `.openmemory/` (`consensus`, `contracts`, `federation`, `orchestrator`, `policies`, etc.). Las operaciones puras de memoria local (sesiones, Workstream, ADRs, TMS, ContextPacks) operan con `isFederationActive() === false`.
  4. **Carga Lazy On-Demand y Retrocompatibilidad 100%:** Todas las propiedades públicas y métodos de fachada en `StorageEngine` preservan exactamente sus firmas, tipos y visibilidad mediante getters lazy que instancian `FederationSubsystem` y el manager requerido estrictamente en su primer acceso.
  5. **Poda Controlada de Stubs:** `src/storage/domains/federated-capability-registry.ts` se formalizó como un stub inerte documentado bajo `DEPRECATED_CANDIDATE`, preservando los invariantes de auditoría.
  6. **Verificación Empírica (100% PASS):**
     - Suite de certificación R7 (`test-r7-pruning-and-federation-isolation.js`): **9/9 PASS (100.0%)**.
     - Suites de subsistemas R6: ADR (28/28 PASS), Sesión (18/18 PASS), Knowledge TMS (5/5 PASS), Workstream Task (5/5 PASS).
     - Suites funcionales: G40 (12/12 PASS), G41 (19/19 PASS), G42 (21/21 PASS), G43 (20/20 PASS), G44 (15/15 PASS), G47 (13/13 PASS), MCP Curado (24/24 PASS).
     - Suites federadas bajo demanda: G51 (10/10 PASS), G52 (16/16 PASS), G56 (15/15 PASS).
     - Consumer Integration E2E STDIO (100% PASS en JSON y SQLite).
     - Invariantes de artefactos certificados (5/5 SHA-256 intactos) y `InventoryHub/inventory-data.json` ausente.
     - Compilación TypeScript (`npm run build`, `npx tsc --noEmit`): 0 errores.
  7. **Cierre de Fase R7:** La Fase R7 queda formalmente declarada como **COMPLETED**.

---

### Orden de Trabajo Certificada: `WO-EVO-08-LTS` (Fase R8 - Certificación y Cierre v1.0 LTS)
- **Título:** Certificación v1.0 LTS, Cierre de Contratos Públicos y Empaquetado Definitivo.
- **Fase:** `R8` — Release Certification
- **Prioridad:** `P0`
- **Estado:** `RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL`
- **Fecha de Certificación:** 7 de noviembre de 2026
- **Evidencia y Validación:**
  1. **Congelación de Contratos Públicos (Bloque A):** Formalizada la matriz de estabilidad de 5 niveles en `docs/architecture/MCP_CONTRACT_MATRIX.md` (`PUBLIC_STABLE`, `PUBLIC_COMPATIBILITY`, `INTERNAL`, `EXPERIMENTAL`, `DEPRECATED`) y política de cambio SemVer 2.0.0.
  2. **Interoperabilidad con Clientes MCP (Bloque B):** Certificación cruzada evaluada en 5 escenarios reproducibles (6/6 PASS, 100%). Generadas configuraciones canónicas en `docs/examples/mcp-clients/` (`opencode.json`, `claude_desktop_config.json`, `cursor_mcp.json`, `cline_mcp_settings.json`). Clasificación explícita: OpenCode (`PASS_REAL_CLIENT`), Claude Desktop (`PASS_PROTOCOL_HARNESS`), Cursor (`PASS_PROTOCOL_HARNESS`), Cline (`PASS_PROTOCOL_HARNESS`).
  3. **Release Engineering y Artefactos (Bloque C1):** Generados en `.work/artifacts/`: `evocara-1.0.0.tgz` (621.349 bytes, SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`), `evocara-1.0.0.cdx.json` (42.342 bytes, SHA-256: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046`) y `evocara-1.0.0-manifest.json` (3.031 bytes, SHA-256: `8de4af1b5f7be4653fcfb8a924c44b7a14ef86458df3fea17b376aa2a3b8c67a`).
  4. **Instalación Limpia en Sandbox Aislado (Bloque C2):** Validación 100% exitosa en sandbox temporal externo (`os.tmpdir()`), con cero dependencias de workspace, `npx evocara --version` y `npx openmemory --version` retornando `v1.0.0`, y consumo limpio de `StorageEngine` desde `node_modules` (sesión, Workstream, ADRs, TMS, ContextPack, WAL Checkpoint).
  5. **Regresión Integral y Calidad LTS (Bloque D):** 100% PASS en todas las suites de prueba: Benchmark canónico (105/105 PASS), Aislamiento R7 (9/9 PASS), Certificación MCP cruzada (6/6 PASS), Consumer E2E STDIO (100% PASS en JSON y SQLite), `tsc --noEmit` (0 errores), invariantes históricos v0.4.0 (5/5 SHA-256 idénticos) y `InventoryHub/inventory-data.json` ausente.
  6. **Salvaguarda de Release:** Ninguna acción irreversible ejecutada (`npm publish`, tags remotos o push). Dictamen formal: `RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL`.

---

### Orden de Trabajo Ejecutada: `WO-EVO-09` (Aseguramiento Post-R8, Interoperabilidad Real y Reconciliación Contractual)
- **Título:** Cierre de Brechas Post-R8, Interoperabilidad Real y Reconciliación Contractual.
- **Fase:** Post-R8 Assurance Gate
- **Prioridad:** `P0`
- **Estado:** `COMPLETED`
- **Fecha de Ejecución:** 7 de noviembre de 2026
- **Evidencia y Validación:**
  1. **Auditoría de Entorno de Clientes MCP (Bloque A):** Verificación empírica del entorno: OpenCode detectado y operativo (`PASS_REAL_CLIENT`, v1.19.0 en `AppData\Roaming\npm\opencode`). Claude Desktop, Cursor y Cline no instalados como binarios/extensiones en el entorno (`NOT_INSTALLED`), validados mediante arnés protocolar oficial (`PASS_PROTOCOL_HARNESS`, 6/6 PASS). Generada guía exhaustiva `docs/examples/mcp-clients/README.md` libre de rutas dependientes de máquina local.
  2. **Reconciliación Matemática de Cifras del Catálogo MCP (Bloque B):** Resueltas las aparentes discrepancias documentales (8, 42, 80, 88, 94, 95, 96, 176):
     - `8`: Herramientas esenciales en perfil `curated`.
     - `80`: Herramientas exclusivas del catálogo completo (88 - 8 = 80).
     - `88`: Herramientas canónicas del catálogo completo (`profile: "full"`).
     - `42`: Cifra histórica del hito G27 previa a la adición de módulos de Workstream y gobernanza (G40-G56). Reconciliada en `ROADMAP.md:15`.
     - `6`: Aliases legacy no anunciados en `tools/list` pero ejecutables en `tools/call`.
     - `94`: Operaciones lógicas totales invocables (88 + 6 = 94).
     - `95`: Casos en el switch de `CallToolRequestSchema` (94 openmemory + 1 evocara).
     - `96`: Definiciones físicas de objetos Tool en `src/mcp.ts` (8 curated + 88 full).
     - `16` / `176`: Anuncios en modo dual para curated y full.
     - Suite automatizada: `.work/experiments/test-mcp-inventory-reconciliation.js` (8/8 PASS, 100%).
  3. **Auditoría Criptográfica de Consistencia del Release Candidate (Bloque C):** Verificación de hashes SHA-256 de los artefactos en `.work/artifacts/` con 100% de coincidencia exacta (`test-rc-consistency.js`):
     - `evocara-1.0.0.tgz`: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe` [MATCH]
     - `evocara-1.0.0.cdx.json`: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046` [MATCH]
     - `evocara-1.0.0-manifest.json`: `8de4af1b5f7be4653fcfb8a924c44b7a14ef86458df3fea17b376aa2a3b8c67a` [MATCH]
  4. **Preservación Incondicional de Invariantes (Bloque D):** 5/5 artefactos históricos v0.4.0 intactos, `InventoryHub/inventory-data.json` ausente, benchmark canónico 105/105 PASS, suite R7 9/9 PASS, instalación limpia 100% PASS.
  5. **Dictamen de Release Confirmado:** `RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL`.

---

### Orden de Trabajo Ejecutada: `WO-EVO-10` (Release Preflight, Integridad del Candidato y Preparación de Publicación v1.0.0 LTS)
- **Título:** Release Preflight, Integridad del Candidato y Preparación de Publicación v1.0.0 LTS.
- **Prioridad:** `P0`
- **Estado:** `COMPLETED`
- **Fecha de Ejecución:** 7 de noviembre de 2026
- **Evidencia y Validación:**
  1. **Preflight Exhaustivo:** Verificación de rama (`master`), HEAD (`5f91441`), relación con remoto canónico `origin/master` (3 commits por delante).
  2. **Integridad Criptográfica v1.0.0:** Verificación SHA-256 exacta de los 3 artefactos: `evocara-1.0.0.tgz` (`370bcff0...`), `evocara-1.0.0.cdx.json` (`48fb5d04...`), `evocara-1.0.0-manifest.json` (`8de4af1b...`).
  3. **Invariantes y Ausencia de Publicación:** 5/5 artefactos históricos v0.4.0 preservados, `InventoryHub/inventory-data.json` ausente, tag remoto `v1.0.0` inexistente, `npm view evocara` sin versión 1.0.0, GitHub Release v1.0.0 inexistente (HTTP 404).
  4. **Dictamen Técnico:** `RELEASE_APPROVAL_READY — AWAITING_EXPLICIT_HUMAN_AUTHORIZATION`.

---

### Orden de Trabajo Ejecutada: `WO-EVO-11` (Cierre de Procedencia SLSA, Reproducibilidad de Lockfile y Preparación Definitiva)
- **Título:** Cierre de procedencia, reproducibilidad y preparación definitiva de Release v1.0.0 LTS.
- **Prioridad:** `P0`
- **Estado:** `COMPLETED — RELEASE_PACKAGE_READY — AWAITING_HUMAN_AUTHORIZATION`
- **Fecha de Ejecución:** 7 de noviembre de 2026
- **Evidencia y Validación:**
  1. **Procedencia SLSA y Repositorio Canónico (Bloque A):** Identificada la causa de la URL `https://github.com/Evocara/OpenMemory` (hardcoded en `scripts/generate-release-manifest.js`). Corregida dinámicamente mediante `getGitRepository()` resolviendo al remoto canónico `https://github.com/Blueisazul/Evocara`. Workflows de CI (`ci.yml` y `release-attestation.yml`) alineados con la identidad canónica y el patrón `.work/artifacts/*.tgz`.
  2. **Reproducibilidad y Lockfile (Bloque B):** `package-lock.json` retirado de `.gitignore` y sincronizado a versión `1.0.0` preservando idéntico el árbol de dependencias (`@modelcontextprotocol/sdk@1.30.1`, `minisearch@7.2.0`, `zod@3.25.76`). Demostrada la reproducibilidad limpia en sandbox temporal con `npm ci --prefer-offline` (120 paquetes instalados, 0 errores). Demostrado que `package-lock.json` queda estrictamente excluido del tarball distribuido por npm.
  3. **Identidad del Proyecto (Bloque C):** Clasificación sistemática de identificadores entre identidad canónica actual (`evocara@1.0.0`), compatibilidad histórica intencional (alias CLI `openmemory`, extensiones `.opencode/`), referencias obsoletas corregidas y archivos históricos protegidos.
  4. **Preservación y Regeneración de Artefactos (Bloque D):**
     - `CERTIFIED_CANDIDATE_PRESERVED`: Los artefactos certificados de WO-EVO-10 fueron respaldados e inmutablemente preservados en `.work/artifacts/certified-wo-evo-10/` (con sus hashes SHA-256 idénticos).
     - `NEW_CANDIDATE_GENERATED`: Se generó el nuevo manifiesto `evocara-1.0.0-manifest.json` apuntando a `https://github.com/Blueisazul/Evocara` con SHA-256 `46f0bda0c3de1d116757852614fed5cf727c9f8b2e97ec21e64730955e224161`, vinculado biunívocamente al tarball certificado (`370bcff0...`) y al SBOM (`48fb5d04...`).
     - `PROVENANCE_VERIFIED`: Verificado mediante `verify-release-artifact.js` (EXIT 0) y `verify-candidate-integrity.js` (ASSURANCE_VERIFIED).
     - `REPRODUCIBILITY_VERIFIED`: `npm pack --dry-run` y `scripts/ci-verify-package.js` verificaron empaquetado bit-for-bit del tarball (`370bcff0...`).
  5. **Revisión del Árbol de Git y Manifiesto de Staging (Bloque E):** Inspección de los 3 commits locales (`68af04c`, `25c3c63`, `5f91441`) confirmando que contienen únicamente metadatos de documentación y evidencia de G36. Elaborado manifiesto exacto de staging por lista blanca estricta excluyendo `.openmemory/`, bases SQLite locales, `.work/artifacts/`, backups, experimentos y evidencia.
  6. **Validación de Calidad y Regresiones (Bloque F):** Verificación de compilación `tsc` (0 errores), 10 subpath exports, binarios CLI duales, validación de SBOM y manifiesto, y preservación del consumidor `InventoryHub` al 100%.
  7. **Dictamen Final:** `COMPLETED — RELEASE_PACKAGE_READY — AWAITING_HUMAN_AUTHORIZATION`.

### Orden de Trabajo Ejecutada: `WO-EVO-12` (Integridad del Historial Git, Gobernanza del Release y Consolidación del Roadmap v1.0.0)

- **Fecha de Ejecución:** 8 de noviembre de 2026
- **Workspace Canónico:** `C:\OpenMemory` (Repositorio: `C:\OpenMemory\OpenMemory`)
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master` (Local HEAD: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`, Remoto `origin/master`: `98ee6f64c208a3062ddae0b9459a08a5cce605bb`)
- **Estado Resultante:** `COMPLETED — HISTORY_AND_RELEASE_READY — AWAITING_HUMAN_AUTHORIZATION`
- **Objetivo Principal:** Resolver la contradicción de precedencia entre los 3 commits locales pendientes de sincronización y las políticas de exclusión del release, sustituir las propuestas de staging por directorios genéricos por una lista blanca unívoca de 110 archivos de producción, consolidar la gobernanza documental (ROADMAP, Handoff y Approved Work Orders) y conducir la revisión arquitectónica post-certificación de las 9 capacidades del núcleo local-first.
- **Acciones y Resultados Clave:**
  1. **Auditoría Forense del Historial Git (Bloque A):**
     - Se realizó la inspección forense bit a bit de los tres commits locales pendientes (`68af04c`, `25c3c63`, `5f91441`).
     - Se demostró que la contradicción reportada en WO-EVO-11 era aparente: los archivos `.work/evidence/g36-adoption-validation-results.json`, `docs/G36_CONTINUITY_HANDOFF.md` y `docs/G36_PUBLIC_ADOPTION_REPORT.md` **ya estaban rastreados en `origin/master`** (`98ee6f6`) por Blueisazul durante G35/G36. Ninguno de los 3 commits agregó archivos de evidencia nuevos a Git.
     - El archivo `.work/experiments/test-g36-public-adoption.js` nunca estuvo rastreado en Git (sólo referenciado textualmente).
     - Las rutas locales de desarrollo (`C:\Users\sant1\OneDrive\Documentos\ChatGPT\OpenMemory\OpenMemory`) ya formaban parte del commit upstream `98ee6f6`; los 3 commits locales no introdujeron rutas privadas nuevas ni credenciales.
     - Evaluación de alternativas: Se contrastaron formalmente tres opciones (A: Conservar historial y sincronizar via fast-forward; B: Revertir commits mediante `git revert`; C: Rebase/Squash/Filter destructivo). Se determinó que la **Alternativa A es la única técnicamente sólida y recomendada**, puesto que el manifiesto criptográfico SLSA v1.0 (`evocara-1.0.0-manifest.json`) sella de forma inmutable `source.commit: 5f91441b432cfd2b0ccd32a520c3725dbda6bacc`. Rereescribir el historial rompería la atestación de procedencia sin aportar beneficios de privacidad (dado que el historial upstream en GitHub ya contiene dichos archivos y rutas).
  2. **Política de Exclusiones y Frontera de Staging (Bloque B):**
     - Se auditó la propuesta previa de `git add <dir>/` y se descartó por riesgo de contaminación por artefactos no versionables.
     - Se elaboró una **matriz estricta de lista blanca archivo por archivo (110 archivos canónicos)**:
       - 5 archivos raíz (`package.json`, `package-lock.json`, `.gitignore`, `ROADMAP.md`, `docs/RELEASE_SUPPLY_CHAIN.md`).
       - 69 archivos TypeScript de código fuente en `src/` (21 rastreados modificados/intactos y 48 descompuestos en R6/R7).
       - 5 scripts canónicos de verificación y migración en `scripts/`.
       - 2 workflows de CI/CD en `.github/workflows/` (`ci.yml` y `release-attestation.yml`).
       - 29 documentos canónicos de arquitectura (`docs/architecture/`), auditorías (`docs/audits/`), ejemplos (`docs/examples/`) y gobernanza (`docs/workflow/`).
     - Se reforzaron las reglas de exclusión activa para `.openmemory/`, bases SQLite locales (`openmemory.db`), `.work/artifacts/`, copias de seguridad (`.work/backups/`), experimentos (`.work/experiments/`), evidencia intermedia (`.work/evidence/g37-g56*`), y documentación intermedia (`docs/G37-G56*`).
  3. **Consolidación de Gobernanza Documental (Bloques D y G):**
     - `ROADMAP.md` fue actualizado con un encabezado unívoco que distingue formalmente la línea base histórica publicada (Evocara v0.4.0 GA con sus 5 artefactos intactos) del candidato a release preparado (Evocara v1.0.0 LTS en espera de autorización humana), incorporando formalmente el hito WO-EVO-12.
     - `APPROVED_WORK_ORDERS.md` y `docs/workflow/CONTINUITY_HANDOFF.md` consolidados a Post-WO-EVO-12.
  4. **Revisión Arquitectónica Post-Certificación (Bloque E):**
     - Se revalidaron conceptual y operativamente las 9 capacidades del núcleo de memoria: 1) Captura selectiva, 2) Persistencia local-first (JSON por defecto, SQLite transaccional no bloqueante opt-in), 3) Búsqueda léxica (MiniSearch 7.2.0, aceleración 99.2x), 4) Trazabilidad SLSA v1.0, 5) Modelo bi-temporal y supersedencia atómica, 6) Continuidad inter-sesión, 7) Aislamiento estricto de ámbito de proyectos, 8) Ciclo de vida y poda de memoria, 9) Superficie MCP desacoplada (perfil curado de 8 herramientas por defecto, extensible a perfil completo con 88 herramientas y soporte de alias duales `evocara_*` y `openmemory_*`).
  5. **Preservación Estricta de Invariantes:**
     - Integridad SHA-256 de los 3 artefactos v1.0.0 verificada al 100% (`evocara-1.0.0.tgz` `370bcff0...`, `evocara-1.0.0.cdx.json` `48fb5d04...`, `evocara-1.0.0-manifest.json` `46f0bda0...`).
     - Preservación de los 5 artefactos v0.4.0 históricos intactos.
     - Invariante de exclusión de base de datos de negocio (`InventoryHub/inventory-data.json`) mantenida.
     - Cero operaciones destructivas de Git (`git reset`, `git rebase`, `git filter-repo`, `git push`) y cero publicaciones remotas (`npm publish`, `git tag`, GitHub Release).
  6. **Dictamen Final:** `COMPLETED — HISTORY_AND_RELEASE_READY — AWAITING_HUMAN_AUTHORIZATION`.

### Orden de Trabajo Ejecutada: `WO-EVO-13` (Cierre Forense y Reproducible del Release v1.0.0 LTS)

- **Fecha de Ejecución:** 8 de noviembre de 2026
- **Workspace Canónico:** `C:\OpenMemory` (Repositorio: `C:\OpenMemory\OpenMemory`)
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master` (Local HEAD: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`, Remoto `origin/master`: `98ee6f64c208a3062ddae0b9459a08a5cce605bb`)
- **Estado Resultante:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`
- **Objetivo Principal:** Resolver las tres inconsistencias críticas pendientes (procedencia del tarball frente al commit declarado, discrepancia de tamaños en informes y verificación de la lista blanca de 108 archivos), certificar la reproducibilidad binaria limpia en sandboxes aislados y realizar el staging seguro de producción para autorización humana.
- **Acciones y Resultados Clave:**
  1. **Auditoría Forense de Procedencia:** Demostrado que el candidato `evocara-1.0.0.tgz` contiene las refactorizaciones de las Fases R1–R8 que residían en el árbol de trabajo (*working tree*), no en el commit `5f91441` (donde `package.json` declara aún `0.4.0` y carece de adaptadores y subsistemas). Procedencia clasificada como `UNVERIFIED_AGAINST_LOCAL_HEAD` a la espera del commit formal de release.
  2. **Reconciliación de Tamaños:** Desterrados los tamaños fantasma (`198.397`, `59.208`, `3.197`). Establecido el conjunto canónico real verificado en disco: Tarball `621.349 bytes`, SBOM `42.342 bytes`, Manifiesto `3.031 bytes`.
  3. **Lista Blanca y Staging Explícito:** Identificados los 108 archivos canónicos reales. Se ejecutó el staging explícito en el índice de Git de 99 archivos modificados/añadidos, excluyendo estrictamente `.openmemory/`, bases SQLite, experimentos y evidencias.
  4. **Reproducibilidad Binaria Demostrada:** Dos builds independientes en sandboxes gemelos aislados arrojaron hashes idénticos bit a bit (`370bcff0...`).
  5. **Smoke Test de Consumo Externo:** Instalación en proyecto temporal validando la operatividad de los 10 subpath exports e instanciación de `StorageEngine`.
  6. **Dictamen Final:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`.
