# Registro de Decisiones de Arquitectura (ADR) — Evocara

- **Fecha de Actualización:** 7 de noviembre de 2026
- **Estado Global:** `GOVERNANCE_ACTIVE (ADR-02, ADR-03, ADR-04, ADR-11, ADR-12, ADR-13 ACCEPTED_IMPLEMENTED | ADR-05 HARDENED_INTEGRATED (PROPOSED) | ADR-01, ADR-06-10 PROPOSED/SUPERSEDED)`
- **Ubicación Canónica:** `C:\OpenMemory`
- **Nota de Gobernanza:** Las decisiones arquitectónicas ADR-EVO-02, ADR-EVO-03, ADR-EVO-04, ADR-EVO-11, ADR-EVO-12 y ADR-EVO-13 han sido formalmente autorizadas por el usuario y se encuentran implementadas y verificadas con evidencia reproducible. ADR-EVO-13 formaliza la congelación de contratos públicos en cinco niveles de estabilidad, la certificación cruzada con cuatro clientes MCP (OpenCode, Claude Desktop, Cursor, Cline) y la preparación del release candidate v1.0 LTS (`evocara-1.0.0.tgz`), garantizando la preservación de invariantes históricos y la exclusión de publicación externa automática sin aprobación humana explícita. ADR-EVO-12 formaliza el aislamiento de la complejidad federada y consenso bizantino en `FederationSubsystem` con carga lazy on-demand y cero sobrecarga de arranque. ADR-EVO-05 permanece en estado `PROPOSED` a nivel de registro de decisión arquitectónica hasta que el usuario decida formalmente su adopción formal y la eventual activación de SQLite como backend por defecto (el backend predeterminado continúa siendo `json`). Las restantes decisiones continúan en estado `PROPOSED`.

---

## Índice de Decisiones Propuestas

| ID | Título | Problema que Resuelve | Estado |
|---|---|---|:---:|
| **ADR-EVO-01** | Cancelación del Hito G57 y Preservación de Límites de Alcance | Desviación hacia un marketplace de agentes y negociación de SLAs | `PROPOSED` |
| **ADR-EVO-02** | Descomposición Modular de la Fachada `StorageEngine` | Monolito de 7.814 líneas físicas con 255 miembros públicos (256 con ctor) | `ACCEPTED_IMPLEMENTED` |
| **ADR-EVO-03** | Adopción de `MiniSearch` en Reemplazo de BM25 Casero | Falta de fuzzy search, prefijos y serialización en el motor léxico actual | `ACCEPTED_IMPLEMENTED` |
| **ADR-EVO-04** | Perfilado Curado por Defecto del Servidor MCP | Saturación de contexto LLM (14.000 a 28.000 tokens en 96/192 tools) | `ACCEPTED_IMPLEMENTED` |
| **ADR-EVO-05** | Transición de Almacenamiento JSON a SQLite Local Transaccional | Concurrencia frágil, bloqueo `Atomics.wait` y lentitud con cientos de JSONs | `PROPOSED (CONSTRUCTED)` |
| **ADR-EVO-06** | Extracción de Capacidades Federadas a Extensión Opcional | Sobrecarga de blockchain y consenso para desarrolladores individuales | `RESOLVED_BY_ADR_12` |
| **ADR-EVO-07** | Delegación de Orquestación de Tareas a Frameworks Externos | Reinvención redundante de planificadores de agentes (LangGraph/Temporal) | `RESOLVED_BY_ADR_12` |
| **ADR-EVO-08** | Estandarización de Serialización Canónica Determinista RFC 8785 | Algoritmos caseros de ordenación de claves en ledgers criptográficos | `PROPOSED` |
| **ADR-EVO-09** | Alineación de Telemetría Operacional con OpenTelemetry | Formato JSONL propietario sin exportación a observabilidad estándar | `PROPOSED` |
| **ADR-EVO-10** | Consolidación de un Sistema de Trabajo con Fuente Única de Verdad | Dispersión documental y ambigüedad de rutas entre auditorías | `PROPOSED` |
| **ADR-EVO-11** | Criterios de Descomposición Arquitectónica de `StorageEngine` y Límites de Subsistemas | Acoplamiento del monolito vs riesgo de fragmentación artificial | `ACCEPTED_IMPLEMENTED` |
| **ADR-EVO-12** | Aislamiento Interno y Desacoplamiento de Complejidad Federada mediante `FederationSubsystem` y Carga Lazy On-Demand | Instanciación síncrona forzada de 16 managers federados y creación de 15 directorios innecesarios en arranque local | `ACCEPTED_IMPLEMENTED` |
| **ADR-EVO-13** | Certificación v1.0 LTS, Congelación de Contratos Públicos y Preparación de Release Candidate | Necesidad de garantizar estabilidad SemVer, certificar interoperabilidad MCP multiplataforma y blindar empaquetado seguro sin publicación externa no autorizada | `ACCEPTED_IMPLEMENTED` |
| **ADR-EVO-16** | Formalización del Catálogo MCP Curado, Guardián en Runtime y Auto-Enrollment | Riesgo de saturación de contexto y llamadas a herramientas internas no autorizadas | `ACCEPTED` |
| **ADR-EVO-17** | Racionalización de Persistencia, Estabilización de Fachada `StorageEngine` y Congelación v1.0 | Deuda técnica de métodos en fachada vs estabilidad contractual SemVer 1.x | `ACCEPTED` |

---

### ADR-EVO-01: Cancelación del Hito G57 y Preservación de Límites de Alcance
- **Estado:** `PROPOSED`
- **Contexto:** El roadmap anterior proyectaba para G57 un "mercado descentralizado de capacidades y orquestación basada en reputación criptográfica" con contratos formales, atestaciones, subasta de tareas por SLA y penalizaciones.
- **Problema:** Evocara es una biblioteca de memoria local-first para agentes. Construir un marketplace comercial de agentes viola el principio fundamental de no competir con los agentes ni convertirse en un orquestador general.
- **Decisión Propuesta:** Cancelar formalmente G57. Retirar el archivo vacío `src/storage/domains/federated-capability-registry.ts` (0 bytes). Reorientar los esfuerzos hacia la solidez y modularidad del núcleo de memoria.
- **Consecuencias:** Protege la identidad de Evocara. Cualquier negociación de tareas se delega a las plataformas de agentes consumidoras.

---

### ADR-EVO-02: Descomposición Modular Incremental de la Fachada `StorageEngine`
- **Estado:** `ACCEPTED_IMPLEMENTED` (Fase 1: ADR Core extraído exitosamente)
- **Contexto:** `src/storage.ts` contenía 7.930 líneas físicas (actualmente 7.814) y expone 255 miembros públicos de clase (236 métodos públicos: 233 de instancia estándar, 2 genéricos y 1 estático, y 19 propiedades directas; 256 miembros de clase incluyendo el constructor). Instanciaba síncronamente 25 domain managers en su constructor.
- **Problema:** Acoplamiento extremo y concentración de responsabilidades heterogéneas. Modificar una política de gobernanza o un algoritmo de recuperación obligaba a editar el mismo archivo monolítico.
- **Decisión Implementada:** Descomponer `StorageEngine` de forma incremental basada en dominios de responsabilidad cohesivos, comenzando por el subsistema nuclear de ADRs (`ADRGovernanceSubsystem` en `src/storage/subsystems/adr-governance-subsystem.ts`), empleando inyección explícita de dependencias (`IADRSubsystemDependencies`) y una fachada delegada en `StorageEngine` que preserva al 100% las firmas y contratos de los 236 métodos públicos existentes.
- **Evidencia y Validación:**
  1. Extracción de los 5 métodos públicos (`saveADR`, `voteADR`, `evaluateADRConsensus`, `listADRs`, `getADR`).
  2. Internalización de los 3 métodos de soporte (`internalSaveADR`, `parseADRMarkdown`, `listADRsReadOnly`).
  3. Suite de validación post-extracción: 28/28 PASS (100%), incluyendo los 23 casos de la línea base Golden Master.
  4. Suites de regresión: MCP Curado (24/24 PASS), Consenso G56 (16/16 PASS), Build TypeScript (código 0).
- **Consecuencias:** Reducción verificable del acoplamiento y del riesgo de regresión; alta testabilidad aislada por dominio; Compatibilidad de Contrato de API Pública, Firmas y Comportamiento Observable en Runtime garantizada para consumidores y suites de pruebas existentes.

---

### ADR-EVO-03: Adopción de `MiniSearch` en Reemplazo de BM25 Casero
- **Estado:** `ACCEPTED_IMPLEMENTED` (Implementado y verificado bajo WO-EVO-03)
- **Contexto:** `src/storage/retrieval/bm25.ts` calculaba puntuaciones BM25 mediante escaneo lineal exhaustivo sin indexación previa, careciendo de tolerancia a erratas (edit-distance fuzzy search), prefijos estructurados y aceleración de consultas repetidas.
- **Problema:** En colecciones medianas y grandes (500 a 2.500 items), la latencia de escaneo BM25 lineal crecía hasta 800+ ms por consulta, y las consultas con erratas tipográficas comunes sufrían 0% de recuperación (fallo total).
- **Decisión Adoptada e Implementada:**
  1. Se incorporó formalmente `minisearch@7.2.0` (Licencia MIT, cero dependencias transitivas).
  2. Se diseñó e implementó `MiniSearchRetrievalAdapter` en `src/storage/retrieval/minisearch-adapter.ts`, configurando explícitamente los campos de búsqueda (`title`, `tags`, `classification`, `content`, `topic`), ponderaciones de campo (`title: 3.5`, `tags: 2.5`, `classification: 2.0`, `content: 1.2`, `topic: 0.5`), tokenización multilingüe normalizada (español e inglés) y búsqueda difusa controlada (`fuzzy: 0.2` para términos >= 4 caracteres).
  3. Se desacopló completamente de `StorageEngine`, delegando la funcionalidad a través del adaptador en la capa de recuperación.
  4. Se preservó el 100% de los contratos de API pública y firmas de `BM25Engine` para todos los consumidores existentes (`StorageEngine`, `HybridRetrievalEngine`, `ScopedContextPack`).
  5. Se mantuvieron idénticos los multiplicadores de ciclo de vida TMS, multiplicadores de frases exactas, ordenamiento determinista y políticas de aislamiento de proyectos.
- **Evidencia y Validación:**
  1. Benchmark comparativo reproducible: Aceleración de entre **16x y 114x** en colecciones pequeñas (50 items), **10x a 638x** en medianas (500 items) y **91x a 1966x** en grandes (2.500 items). Latencia de búsqueda reducida de 811 ms a 8.1 ms.
  2. Tolerancia a errores tipográficos comprobada: recuperación de 0 hits a 417 hits en consultas con typos (e.g., `sqllite clustr`), con latencia inferior a 1 ms.
  3. Regresión total aprobada: **125/125 PASS (100%)** en todas las suites (ADR 28/28, MCP 24/24, G56 16/16, G25 9/9, Baseline 16/16, MiniSearch 14/14, G45 11/11, G29 7/7, TypeScript build código 0).
- **Consecuencias:** Modernización del motor léxico con rendimiento órdenes de magnitud superior, recuperación ante errores tipográficos y preservación contractual estricta sin dependencias nativas ni servicios externos.

---

### ADR-EVO-04: Perfilado Curado por Defecto del Servidor MCP
- **Estado:** `ACCEPTED_IMPLEMENTED` (Implementado bajo WO-EVO-01)
- **Contexto:** `src/mcp.ts` define 88 herramientas canónicas (96 definiciones en código fuente con los 8 curated iniciales) que se transforman en 176 herramientas en modo dual (`openmemory_*` y `evocara_*`).
- **Problema:** La carga de herramientas consume 88.009 bytes (~22.002 tokens) sólo en metadatos de esquemas JSON durante `tools/list`, saturando la atención de los modelos LLM y provocando degradación de contexto.
- **Decisión Adoptada e Implementada:**
  1. Se estableció `profile: "curated"` como el comportamiento por defecto en `createMCPServer` y `runMCPServer`.
  2. Expone exactamente 8 herramientas de memoria esencial (o 16 en modo dual `prefix: "dual"`).
  3. Soporta selección de perfil vía argumento programático (`options.profile`), CLI flags (`--profile <val>`, `--profile=<val>`), y variables de entorno (`EVOCARA_MCP_PROFILE`, `OPENMEMORY_MCP_PROFILE`).
  4. Preserva 100% de compatibilidad retrospectiva: el despachador de invocación `tools/call` NO restringe la ejecución según el perfil activo, permitiendo que cualquier cliente existente invoque herramientas del catálogo completo directamente.
  5. Se documentó la matriz completa de contratos en `docs/architecture/MCP_CONTRACT_MATRIX.md`.
- **Consecuencias:** Reducción empírica del 93.66% en bytes y tokens de descubrimiento (de 88.009 bytes a 5.576 bytes; de ~22.002 tokens a ~1.394 tokens). Verificado mediante suite automatizada `.work/experiments/test-mcp-curated-profile.js` (24/24 PASS).

---

### ADR-EVO-05: Transición de Almacenamiento JSON a SQLite Local Transaccional
- **Estado:** `PROPOSED` *(Construcción completada bajo WO-EVO-04-CONST y remediada bajo WO-EVO-05-REMEDIATION; backend por defecto se mantiene en `json`)*
- **Contexto:** Evocara almacena cada registro de investigación, ítem de conocimiento y ADR como archivos JSON/Markdown planos en disco y gestionaba bloqueos en `.openmemory/locks/` mediante esperas bloqueantes sincrónicas (`Atomics.wait`).
- **Problema:** Fragilidad ante concurrencia, congelamiento del bucle de eventos (Event Loop) en Node.js, lentitud en directorios a escala (5,6 segundos en escaneo de 2.500 archivos) y falta de atomicidad en transacciones compuestas multi-archivo.
- **Decisión Propuesta y Construida:** Desarrollar un sustrato de almacenamiento desacoplado mediante `IStoragePersistenceAdapter` con una implementación primaria basada en `node:sqlite` nativo (Node.js v22.15.0, cero dependencias npm externas, cero compilación nativa C++), modo WAL (`PRAGMA journal_mode = WAL`), sincronización normal (`PRAGMA synchronous = NORMAL`), retiros no bloqueantes para el bucle de eventos V8 y cola Worker Thread opcional. Proveer un comando CLI de migración no destructiva con validación previa (`--dry-run`), soporte para MADR Markdown `.md`, comprobación criptográfica de paridad y retención permanente de archivos JSON legacy.
- **Evidencia y Validación de la Construcción y Hardening (WO-EVO-04-CONST y WO-EVO-05-REMEDIATION):**
  1. **Adaptadores Implementados:** `NodeSqliteStorageAdapter` (SQLite) y `JsonFileStorageAdapter` (fallback legacy).
  2. **Motor de Migraciones:** DDL relacional con índices B-Tree en `src/storage/migrations/` (10/10 tests unitarios PASS).
  3. **Concurrencia Empírica y No Bloqueo:** Retención de heartbeats del **81.3%** en el Event Loop de Node.js durante 1212 ms de contención de escritura externa exclusiva, sin congelamiento del hilo V8.
  4. **Delegación de Dominio Completa:** Persistencia unificada en `StorageEngine` para Researches, Knowledge Items & Relations, ADRs & Votes, Sessions, Tasks, Events y Metadata, con soporte síncrono y asíncrono.
  5. **MiniSearch Consistente:** Invalidación inmediata de blob de índice en mutaciones de investigación y auto-reparación resiliente ante corrupción.
  6. **Migración CLI Segura:** `scripts/migrate-storage-to-sqlite.ts` validado con promoción atómica (`renameSync`), soporte MADR `.md` y 100% de paridad en los 6 dominios.
  7. **Preservación Total:** 255 miembros públicos de `StorageEngine` preservados; suites MCP (24/24), ADR Baseline (23/23), ADR Post-Extracción (28/28), Consenso G56 (16/16), Suite Integrada (34/34 PASS). Build `npm run build` con código 0.
- **Consecuencias:** Persistencia ACID robusta, eliminación definitiva de bloqueos en el hilo de ejecución principal, aceleración comprobada en escaneos y filtros indexados, preservación del 100% de los contratos de dominio existentes y capacidad de rollback instantáneo hacia el motor legacy si fuera necesario. Permanece en estado `PROPOSED` a nivel de decisión arquitectónica hasta que el usuario decida formalmente su aceptación y la activación de SQLite como backend por defecto.

---

### ADR-EVO-06: Extracción de Capacidades Federadas a Extensión Opcional
- **Estado:** `PROPOSED`
- **Contexto:** Los hitos G51 a G56 implementaron consenso bizantino por umbrales, quórums Ed25519, federación multi-repo y un ledger blockchain de directivas (`PolicyLineageLedger`).
- **Problema:** Esta sofisticación es valiosa en grandes corporaciones con múltiples repositorios, pero representa una carga innecesaria para un desarrollador individual que trabaja en un solo proyecto.
- **Decisión Propuesta:** Mover los módulos de consenso y linaje federado a un paquete opcional `@evocara/federation` (o extensión desacoplada). El núcleo de Evocara permanecerá liviano y enfocado en la memoria local.
- **Consecuencias:** Núcleo ligero sin perder las capacidades avanzadas de gobernanza corporativa.

---

### ADR-EVO-07: Delegación de Orquestación de Tareas a Frameworks Externos
- **Estado:** `PROPOSED`
- **Contexto:** Módulos como `AdaptiveWorkflowController` y `FederatedBottleneckAnalyzer` implementan balanceo dinámico de carga, detección de saturación y reprogramación de tareas de agentes.
- **Problema:** Convierte a Evocara en un scheduler rudimentario que compite con soluciones consagradas (LangGraph, Temporal, CrewAI).
- **Decisión Propuesta:** Deprecar la planificación y reasignación interna de agentes. En su lugar, exponer interfaces limpias para que orquestadores externos almacenen y consulten el estado de memoria en Evocara.
- **Consecuencias:** Respeta estrictamente la separación de responsabilidades: los agentes ejecutan el trabajo, Evocara conserva la memoria.

---

### ADR-EVO-08: Estandarización de Serialización Canónica Determinista RFC 8785
- **Estado:** `PROPOSED`
- **Contexto:** La serialización canónica para hashes de bloques en `PolicyLineageLedger` utiliza ordenación manual de propiedades de objetos.
- **Decisión Propuesta:** Adoptar formalmente la especificación IETF RFC 8785 mediante `json-canonicalization` (Apache-2.0, evaluado en el lab `.work/oss/security/json-canonicalization`).
- **Consecuencias:** Garantía de firmas deterministas e interoperabilidad estándar en cualquier plataforma.

---

### ADR-EVO-09: Alineación de Telemetría Operacional con OpenTelemetry
- **Estado:** `PROPOSED`
- **Contexto:** `EventLogger` registra eventos de ciclo de vida en un formato JSONL propietario en `.openmemory/logs/events.jsonl`.
- **Decisión Propuesta:** Diseñar un adaptador compatible con la API de OpenTelemetry (`@opentelemetry/api`) que permita exportar trazas y métricas a sistemas estándar de observabilidad sin alterar el registro local básico.
- **Consecuencias:** Observabilidad corporativa sin sobrecargar el flujo local básico.

---

### ADR-EVO-10: Consolidación de un Sistema de Trabajo con Fuente Única de Verdad
- **Estado:** `PROPOSED`
- **Contexto:** Existencia de discrepancias entre informes de auditoría, referencias de rutas duplicadas y falta de sincronización documental.
- **Decisión Propuesta:** Establecer como única fuente de verdad documental la jerarquía en `docs/architecture/` y `docs/workflow/` bajo la raíz canónica `C:\OpenMemory`, gobernada por este registro de decisiones, el `MASTER_ROADMAP.md` y `EXECUTION_STATUS.md`.
- **Consecuencias:** Continuidad operacional determinista entre agentes posteriores sin riesgo de auditorías redundantes.

---

### ADR-EVO-11: Criterios de Descomposición Arquitectónica de `StorageEngine` y Límites de Subsistemas
- **Estado:** `ACCEPTED_IMPLEMENTED` (Fase R6 — StorageEngine Decomposition COMPLETADA)
- **Contexto:** `src/storage.ts` era un monolito de más de 7.800 líneas que concentraba 255 miembros públicos de clase. La auditoría integral del 4-Nov recomendó descomponerlo fijando umbrales orientativos (fachada < 800 líneas, subsistemas < 1.500 líneas).
- **Problema:** Adoptar el conteo de líneas de código como criterio de aceptación estricto puede inducir una fragmentación artificial, dispersar responsabilidades acopladas en capas intermedias innecesarias o generar clases cascarón sin cohesión.
- **Decisión Adoptada e Implementada:**
  1. **Naturaleza de los Umbrales de Tamaño:** Los límites cuantitativos (< 800 líneas para la fachada `StorageEngine`, < 1.500 líneas por subsistema) se definen formalmente como **objetivos orientativos de diseño**, NO como criterios mecánicos de aceptación.
  2. **Criterios Normativos de Aceptación:** Toda extracción modular se rige obligatoriamente por:
     - **Alta Cohesión:** Cada subsistema encapsula un único dominio semántico bien delimitado.
     - **Bajo Acoplamiento e Inyección Explícita de Dependencias:** El subsistema recibe todas sus dependencias mediante una interfaz tipada (`I<Domain>SubsystemDependencies`). Cero dependencias circulares (el subsistema jamás importa ni instancia `StorageEngine`).
     - **Preservación Estricta de Contratos Públicos:** Se preserva al 100% la Compatibilidad de Contrato de API Pública, Firmas, Eventos y Comportamiento Observable en Runtime para todos los consumidores externos (`MCPServer`, `CLI`, plugins, tests).
     - **Garantía mediante Pruebas de Caracterización:** Se exige una suite de pruebas de caracterización (*golden master*) previa a la extracción y una suite de validación posterior que demuestre paridad funcional y no-regresión.
  3. **Secuencia de Descomposición en Fase R6:**
     - **Paso 1 (Completado):** `SessionRegistrySubsystem` (`src/storage/subsystems/session-registry-subsystem.ts`). Extraído exitosamente con `ISessionSubsystemDependencies`, validado 18/18 PASS.
     - **Paso 2 (Completado):** `KnowledgeTMSSubsystem` (`src/storage/subsystems/knowledge-tms-subsystem.ts`, `WO-EVO-06-DECOMPOSITION`). Extraído exitosamente con `IKnowledgeSubsystemDependencies` (20/20 Baseline PASS, 5/5 Post-Validation PASS). Fachada delegando 100% de contratos.
     - **Paso 3 (Completado):** `WorkstreamTaskSubsystem` (`src/storage/subsystems/workstream-task-subsystem.ts`, `WO-EVO-06-TASKS`). Extraído exitosamente con `IWorkstreamTaskSubsystemDependencies` (25/25 Baseline PASS, 5/5 Post-Validation PASS). Fachada delegando los 25 métodos de tareas y workstream. Cero dependencias circulares.
- **Consecuencias:** Descomposición modular de Fase R6 cerrada con éxito. `StorageEngine` modularizado en 4 subsistemas (`ADRGovernanceSubsystem`, `SessionRegistrySubsystem`, `KnowledgeTMSSubsystem`, `WorkstreamTaskSubsystem`). Protege la identidad de Evocara como sustrato de memoria persistente sin transformarlo en un orquestador. Cualquier negociación externa de tareas se delega a las plataformas de agentes consumidoras.

---

### ADR-EVO-02: Descomposición Modular Incremental de la Fachada `StorageEngine`
- **Estado:** `ACCEPTED_IMPLEMENTED` (Fase 1: ADR Core extraído exitosamente)
- **Contexto:** `src/storage.ts` contenía 7.930 líneas físicas (actualmente 7.814) y expone 255 miembros públicos de clase (236 métodos públicos: 233 de instancia estándar, 2 genéricos y 1 estático, y 19 propiedades directas; 256 miembros de clase incluyendo el constructor). Instanciaba síncronamente 25 domain managers en su constructor.
- **Problema:** Acoplamiento extremo y concentración de responsabilidades heterogéneas. Modificar una política de gobernanza o un algoritmo de recuperación obligaba a editar el mismo archivo monolítico.
- **Decisión Implementada:** Descomponer `StorageEngine` de forma incremental basada en dominios de responsabilidad cohesivos, comenzando por el subsistema nuclear de ADRs (`ADRGovernanceSubsystem` en `src/storage/subsystems/adr-governance-subsystem.ts`), empleando inyección explícita de dependencias (`IADRSubsystemDependencies`) y una fachada delegada en `StorageEngine` que preserva al 100% las firmas y contratos de los 236 métodos públicos existentes.
- **Evidencia y Validación:**
  1. Extracción de los 5 métodos públicos (`saveADR`, `voteADR`, `evaluateADRConsensus`, `listADRs`, `getADR`).
  2. Internalización de los 3 métodos de soporte (`internalSaveADR`, `parseADRMarkdown`, `listADRsReadOnly`).
  3. Suite de validación post-extracción: 28/28 PASS (100%), incluyendo los 23 casos de la línea base Golden Master.
  4. Suites de regresión: MCP Curado (24/24 PASS), Consenso G56 (16/16 PASS), Build TypeScript (código 0).
- **Consecuencias:** Reducción verificable del acoplamiento y del riesgo de regresión; alta testabilidad aislada por dominio; Compatibilidad de Contrato de API Pública, Firmas y Comportamiento Observable en Runtime garantizada para consumidores y suites de pruebas existentes.

---

### ADR-EVO-03: Adopción de `MiniSearch` en Reemplazo de BM25 Casero
- **Estado:** `ACCEPTED_IMPLEMENTED` (Implementado y verificado bajo WO-EVO-03)
- **Contexto:** `src/storage/retrieval/bm25.ts` calculaba puntuaciones BM25 mediante escaneo lineal exhaustivo sin indexación previa, careciendo de tolerancia a erratas (edit-distance fuzzy search), prefijos estructurados y aceleración de consultas repetidas.
- **Problema:** En colecciones medianas y grandes (500 a 2.500 items), la latencia de escaneo BM25 lineal crecía hasta 800+ ms por consulta, y las consultas con erratas tipográficas comunes sufrían 0% de recuperación (fallo total).
- **Decisión Adoptada e Implementada:**
  1. Se incorporó formalmente `minisearch@7.2.0` (Licencia MIT, cero dependencias transitivas).
  2. Se diseñó e implementó `MiniSearchRetrievalAdapter` en `src/storage/retrieval/minisearch-adapter.ts`, configurando explícitamente los campos de búsqueda (`title`, `tags`, `classification`, `content`, `topic`), ponderaciones de campo (`title: 3.5`, `tags: 2.5`, `classification: 2.0`, `content: 1.2`, `topic: 0.5`), tokenización multilingüe normalizada (español e inglés) y búsqueda difusa controlada (`fuzzy: 0.2` para términos >= 4 caracteres).
  3. Se desacopló completamente de `StorageEngine`, delegando la funcionalidad a través del adaptador en la capa de recuperación.
  4. Se preservó el 100% de los contratos de API pública y firmas de `BM25Engine` para todos los consumidores existentes (`StorageEngine`, `HybridRetrievalEngine`, `ScopedContextPack`).
  5. Se mantuvieron idénticos los multiplicadores de ciclo de vida TMS, multiplicadores de frases exactas, ordenamiento determinista y políticas de aislamiento de proyectos.
- **Evidencia y Validación:**
  1. Benchmark comparativo reproducible: Aceleración de entre **16x y 114x** en colecciones pequeñas (50 items), **10x a 638x** en medianas (500 items) y **91x a 1966x** en grandes (2.500 items). Latencia de búsqueda reducida de 811 ms a 8.1 ms.
  2. Tolerancia a errores tipográficos comprobada: recuperación de 0 hits a 417 hits en consultas con typos (e.g., `sqllite clustr`), con latencia inferior a 1 ms.
  3. Regresión total aprobada: **125/125 PASS (100%)** en todas las suites (ADR 28/28, MCP 24/24, G56 16/16, G25 9/9, Baseline 16/16, MiniSearch 14/14, G45 11/11, G29 7/7, TypeScript build código 0).
- **Consecuencias:** Modernización del motor léxico con rendimiento órdenes de magnitud superior, recuperación ante errores tipográficos y preservación contractual estricta sin dependencias nativas ni servicios externos.

---

### ADR-EVO-04: Perfilado Curado por Defecto del Servidor MCP
- **Estado:** `ACCEPTED_IMPLEMENTED` (Implementado bajo WO-EVO-01)
- **Contexto:** `src/mcp.ts` define 88 herramientas canónicas (96 definiciones en código fuente con los 8 curated iniciales) que se transforman en 176 herramientas en modo dual (`openmemory_*` y `evocara_*`).
- **Problema:** La carga de herramientas consume 88.009 bytes (~22.002 tokens) sólo en metadatos de esquemas JSON durante `tools/list`, saturando la atención de los modelos LLM y provocando degradación de contexto.
- **Decisión Adoptada e Implementada:**
  1. Se estableció `profile: "curated"` como el comportamiento por defecto en `createMCPServer` y `runMCPServer`.
  2. Expone exactamente 8 herramientas de memoria esencial (o 16 en modo dual `prefix: "dual"`).
  3. Soporta selección de perfil vía argumento programático (`options.profile`), CLI flags (`--profile <val>`, `--profile=<val>`), y variables de entorno (`EVOCARA_MCP_PROFILE`, `OPENMEMORY_MCP_PROFILE`).
  4. Preserva 100% de compatibilidad retrospectiva: el despachador de invocación `tools/call` NO restringe la ejecución según el perfil activo, permitiendo que cualquier cliente existente invoque herramientas del catálogo completo directamente.
  5. Se documentó la matriz completa de contratos en `docs/architecture/MCP_CONTRACT_MATRIX.md`.
- **Consecuencias:** Reducción empírica del 93.66% en bytes y tokens de descubrimiento (de 88.009 bytes a 5.576 bytes; de ~22.002 tokens a ~1.394 tokens). Verificado mediante suite automatizada `.work/experiments/test-mcp-curated-profile.js` (24/24 PASS).

---

### ADR-EVO-05: Transición de Almacenamiento JSON a SQLite Local Transaccional
- **Estado:** `PROPOSED` *(Construcción completada bajo WO-EVO-04-CONST y remediada bajo WO-EVO-05-REMEDIATION; backend por defecto se mantiene en `json`)*
- **Contexto:** Evocara almacena cada registro de investigación, ítem de conocimiento y ADR como archivos JSON/Markdown planos en disco y gestionaba bloqueos en `.openmemory/locks/` mediante esperas bloqueantes sincrónicas (`Atomics.wait`).
- **Problema:** Fragilidad ante concurrencia, congelamiento del bucle de eventos (Event Loop) en Node.js, lentitud en directorios a escala (5,6 segundos en escaneo de 2.500 archivos) y falta de atomicidad en transacciones compuestas multi-archivo.
- **Decisión Propuesta y Construida:** Desarrollar un sustrato de almacenamiento desacoplado mediante `IStoragePersistenceAdapter` con una implementación primaria basada en `node:sqlite` nativo (Node.js v22.15.0, cero dependencias npm externas, cero compilación nativa C++), modo WAL (`PRAGMA journal_mode = WAL`), sincronización normal (`PRAGMA synchronous = NORMAL`), retiros no bloqueantes para el bucle de eventos V8 y cola Worker Thread opcional. Proveer un comando CLI de migración no destructiva con validación previa (`--dry-run`), soporte para MADR Markdown `.md`, comprobación criptográfica de paridad y retención permanente de archivos JSON legacy.
- **Evidencia y Validación de la Construcción y Hardening (WO-EVO-04-CONST y WO-EVO-05-REMEDIATION):**
  1. **Adaptadores Implementados:** `NodeSqliteStorageAdapter` (SQLite) y `JsonFileStorageAdapter` (fallback legacy).
  2. **Motor de Migraciones:** DDL relacional con índices B-Tree en `src/storage/migrations/` (10/10 tests unitarios PASS).
  3. **Concurrencia Empírica y No Bloqueo:** Retención de heartbeats del **81.3%** en el Event Loop de Node.js durante 1212 ms de contención de escritura externa exclusiva, sin congelamiento del hilo V8.
  4. **Delegación de Dominio Completa:** Persistencia unificada en `StorageEngine` para Researches, Knowledge Items & Relations, ADRs & Votes, Sessions, Tasks, Events y Metadata, con soporte síncrono y asíncrono.
  5. **MiniSearch Consistente:** Invalidación inmediata de blob de índice en mutaciones de investigación y auto-reparación resiliente ante corrupción.
  6. **Migración CLI Segura:** `scripts/migrate-storage-to-sqlite.ts` validado con promoción atómica (`renameSync`), soporte MADR `.md` y 100% de paridad en los 6 dominios.
  7. **Preservación Total:** 255 miembros públicos de `StorageEngine` preservados; suites MCP (24/24), ADR Baseline (23/23), ADR Post-Extracción (28/28), Consenso G56 (16/16), Suite Integrada (34/34 PASS). Build `npm run build` con código 0.
- **Consecuencias:** Persistencia ACID robusta, eliminación definitiva de bloqueos en el hilo de ejecución principal, aceleración comprobada en escaneos y filtros indexados, preservación del 100% de los contratos de dominio existentes y capacidad de rollback instantáneo hacia el motor legacy si fuera necesario. Permanece en estado `PROPOSED` a nivel de decisión arquitectónica hasta que el usuario decida formalmente su aceptación y la activación de SQLite como backend por defecto.

---

### ADR-EVO-06: Extracción de Capacidades Federadas a Extensión Opcional
- **Estado:** `PROPOSED`
- **Contexto:** Los hitos G51 a G56 implementaron consenso bizantino por umbrales, quórums Ed25519, federación multi-repo y un ledger blockchain de directivas (`PolicyLineageLedger`).
- **Problema:** Esta sofisticación es valiosa en grandes corporaciones con múltiples repositorios, pero representa una carga innecesaria para un desarrollador individual que trabaja en un solo proyecto.
- **Decisión Propuesta:** Mover los módulos de consenso y linaje federado a un paquete opcional `@evocara/federation` (o extensión desacoplada). El núcleo de Evocara permanecerá liviano y enfocado en la memoria local.
- **Consecuencias:** Núcleo ligero sin perder las capacidades avanzadas de gobernanza corporativa.

---

### ADR-EVO-07: Delegación de Orquestación de Tareas a Frameworks Externos
- **Estado:** `PROPOSED`
- **Contexto:** Módulos como `AdaptiveWorkflowController` y `FederatedBottleneckAnalyzer` implementan balanceo dinámico de carga, detección de saturación y reprogramación de tareas de agentes.
- **Problema:** Convierte a Evocara en un scheduler rudimentario que compite con soluciones consagradas (LangGraph, Temporal, CrewAI).
- **Decisión Propuesta:** Deprecar la planificación y reasignación interna de agentes. En su lugar, exponer interfaces limpias para que orquestadores externos almacenen y consulten el estado de memoria en Evocara.
- **Consecuencias:** Respeta estrictamente la separación de responsabilidades: los agentes ejecutan el trabajo, Evocara conserva la memoria.

---

### ADR-EVO-08: Estandarización de Serialización Canónica Determinista RFC 8785
- **Estado:** `PROPOSED`
- **Contexto:** La serialización canónica para hashes de bloques en `PolicyLineageLedger` utiliza ordenación manual de propiedades de objetos.
- **Decisión Propuesta:** Adoptar formalmente la especificación IETF RFC 8785 mediante `json-canonicalization` (Apache-2.0, evaluado en el lab `.work/oss/security/json-canonicalization`).
- **Consecuencias:** Garantía de firmas deterministas e interoperabilidad estándar en cualquier plataforma.

---

### ADR-EVO-09: Alineación de Telemetría Operacional con OpenTelemetry
- **Estado:** `PROPOSED`
- **Contexto:** `EventLogger` registra eventos de ciclo de vida en un formato JSONL propietario en `.openmemory/logs/events.jsonl`.
- **Decisión Propuesta:** Diseñar un adaptador compatible con la API de OpenTelemetry (`@opentelemetry/api`) que permita exportar trazas y métricas a sistemas estándar de observabilidad sin alterar el registro local básico.
- **Consecuencias:** Observabilidad corporativa sin sobrecargar el flujo local básico.

---

### ADR-EVO-10: Consolidación de un Sistema de Trabajo con Fuente Única de Verdad
- **Estado:** `PROPOSED`
- **Contexto:** Existencia de discrepancias entre informes de auditoría, referencias de rutas duplicadas y falta de sincronización documental.
- **Decisión Propuesta:** Establecer como única fuente de verdad documental la jerarquía en `docs/architecture/` y `docs/workflow/` bajo la raíz canónica `C:\OpenMemory`, gobernada por este registro de decisiones, el `MASTER_ROADMAP.md` y `EXECUTION_STATUS.md`.
- **Consecuencias:** Continuidad operacional determinista entre agentes posteriores sin riesgo de auditorías redundantes.

---

### ADR-EVO-12: Aislamiento Interno y Desacoplamiento de Complejidad Federada mediante `FederationSubsystem` y Carga Lazy On-Demand
- **Estado:** `ACCEPTED_IMPLEMENTED` (Fase R7 — WO-EVO-07-PRUNING COMPLETADA)
- **Fecha:** 7 de noviembre de 2026
- **Contexto:** En los hitos G51 a G56 se desarrollaron 22 módulos asociados a capacidades de consenso bizantino Ed25519, ledgers inmutables de linaje multi-workspace, promoción de políticas organizacionales y orquestación satélite de agentes. El constructor de `StorageEngine` instanciaba síncronamente 16 managers de dominio (`PolicyGovernanceManager`, `WorkspaceFederationManager`, `ContractDependencyAnalyzer`, `FederatedConsensusManager`, `GitHooksManager`, `FederatedContinuitySynthesizer`, `FederatedSemanticIndexManager`, `SandboxMigrationExecutor`, `FederatedAgentOrchestrator`, `OrganizationalPolicySynthesizer`, `FederatedBottleneckAnalyzer`, `AdaptiveWorkflowController`, `FederatedThresholdConsensusManager`, `PolicyLineageLedger`, `FederatedPolicyPromotionManager`, `PolicyDriftAuditor`), provocando la creación incondicional de 15 directorios en `.openmemory/` (`consensus`, `contracts`, `federation`, `orchestrator`, `policies`, etc.) incluso cuando el consumidor requería exclusivamente persistencia de memoria local, sesiones, ADRs o Workstream.
- **Problema:** Sobrecarga innecesaria de arranque, consumo de descriptores de archivo, acoplamiento mental y violación del principio de memoria local-first para agentes. La propuesta previa sugería extraer estos módulos a un paquete independiente `@evocara/federation`, pero esto habría introducido la complejidad accidental de gestionar un monorepo, versionado sincronizado y publicación externa sin justificación funcional demostrable.
- **Alternativas Evaluadas:**
  1. *Alternativa A (Paquete independiente `@evocara/federation`):* Rechazada por alta complejidad accidental de empaquetado, dependencias circulares potenciales de build y coste de mantenimiento.
  2. *Alternativa B (Aislamiento interno mediante subsistema modular y carga lazy on-demand):* **SELECCIONADA**. Proporciona cero sobrecarga en el arranque local, preserva el repositorio unificado (`evocara` 0.4.0) y mantiene compatibilidad del 100% con contratos existentes.
  3. *Alternativa C (Poda destructiva total de código):* Rechazada por romper los contratos de herramientas del perfil completo (`fullProfile`) de MCP y los comandos avanzados del CLI probados en G51-G56. Se combinó con poda controlada de stubs vacíos o inertes (`federated-capability-registry.ts`).
- **Decisión Adoptada e Implementada:**
  1. **Creación de `FederationSubsystem`:** Se encapsularon los 16 managers federados en `src/storage/subsystems/federation-subsystem.ts`, gobernado por inyección explícita `IFederationSubsystemDependencies` (`openmemoryDir`, `getSemanticAdapter`).
  2. **Cero Dependencias Circulares:** `FederationSubsystem` no importa ni referencia la fachada `StorageEngine`.
  3. **Arranque Limpio y Cero Overhead Local:** El constructor de `StorageEngine` no instantiates síncronamente ningún manager federado. Al iniciar un proyecto o ejecutar operaciones de memoria local (sesiones, Workstream, ADRs, TMS, ContextPacks), `isFederationActive()` permanece en `false` y no se crea ningún directorio federado en disco.
  4. **Inicialización On-Demand (Lazy):** Las 16 propiedades y métodos de fachada en `StorageEngine` (`storage.workspaceFederation`, `storage.orchestrator`, `storage.listWorkspaces()`, etc.) delegan mediante getters que instancian `FederationSubsystem` y el manager requerido estrictamente en su primer acceso.
  5. **Poda de Stubs Inertes:** `src/storage/domains/federated-capability-registry.ts` se formalizó como un stub inerte documentado bajo `DEPRECATED_CANDIDATE`, preservando la compatibilidad de invariantes de auditoría.
- **Evidencia y Validación (100% PASS):**
  - Suite de certificación R7 (`test-r7-pruning-and-federation-isolation.js`): **9/9 PASS (100.0%)**.
  - Suites de subsistemas R6: ADR (28/28 PASS), Sesión (18/18 PASS), Knowledge TMS (5/5 PASS), Workstream Task (5/5 PASS).
  - Suites funcionales: G40 (12/12 PASS), G41 (19/19 PASS), G42 (21/21 PASS), G43 (20/20 PASS), G44 (15/15 PASS), G47 (13/13 PASS), MCP Curado (24/24 PASS).
  - Suites federadas bajo demanda: G51 (10/10 PASS), G52 (16/16 PASS), G56 (15/15 PASS).
  - Consumer Integration E2E STDIO (100% PASS en JSON y SQLite).
  - Invariantes de artefactos certificados (5/5 SHA-256 idénticos) y ausencia de `InventoryHub/inventory-data.json`.
- **Consecuencias:** Núcleo de memoria puramente local-first, arranque instantáneo y limpio sin directorios huérfanos, 100% de compatibilidad con consumidores y sin necesidad de paquetes npm adicionales. Resuelve definitivamente los objetivos planteados en ADR-EVO-06 y ADR-EVO-07.

---

### ADR-EVO-13: Certificación v1.0 LTS, Congelación de Contratos Públicos y Preparación de Release Candidate
- **Estado:** `ACCEPTED_IMPLEMENTED` (Fase R8 — WO-EVO-08-LTS COMPLETADA)
- **Fecha:** 7 de noviembre de 2026
- **Contexto:** Habiendo completado la modernización léxica (R3), persistencia transaccional SQLite no bloqueante (R4), asincronía MCP y cierre limpio sin contención EBUSY (R5), descomposición modular de `StorageEngine` en 4 subsistemas nucleares (R6) y el aislamiento de complejidad federada en `FederationSubsystem` (R7), Evocara requería formalizar y sellar su primera versión de soporte a largo plazo (v1.0.0 LTS).
- **Problema:** Riesgo de fragmentación contractual entre clientes MCP heterogéneos (`OpenCode`, `Claude Desktop`, `Cursor`, `Cline`), falta de un marco formal de estabilidad SemVer para distinguir el núcleo estable de extensiones de compatibilidad, y necesidad de generar artefactos reproducibles (tarball, SBOM CycloneDX, manifiesto SLSA) garantizando que ninguna publicación externa irreversible ocurra sin autorización humana explícita.
- **Alternativas Evaluadas:**
  1. *Alternativa A (Publicación externa directa `npm publish`):* Rechazada tajantemente por violar el principio de autorización humana y las salvaguardas de gobernanza.
  2. *Alternativa B (Certificación técnica exhaustiva y generación de Release Candidate en staging):* **SELECCIONADA**. Se congela la API en cinco niveles, se certifica el 100% de interoperabilidad MCP en 5 escenarios y 4 clientes, se valida la instalación limpia en un sandbox externo y se emiten los artefactos con sus hashes SHA-256 inmutables, dejando el dictamen formal en `RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL`.
- **Decisión Adoptada e Implementada:**
  1. **Congelación de Contratos en Cinco Niveles:** Formalizados en `docs/architecture/MCP_CONTRACT_MATRIX.md`:
     - `PUBLIC_STABLE`: 8 herramientas curadas MCP, métodos del núcleo de `StorageEngine` (WorkstreamState, ScopedContextPack, KnowledgeTMS, Sessions, ADRs, SQLite Wal Checkpoint) y CLI (`evocara` / `openmemory`). Inmutabilidad total en v1.x.
     - `PUBLIC_COMPATIBILITY`: 80 herramientas avanzadas del catálogo, dual aliases y 6 handlers legacy. Preservados para clientes LLM existentes.
     - `INTERNAL`: Subsistemas modulares (`src/storage/subsystems/*`), `PersistenceEngine`, `EventLogger`.
     - `EXPERIMENTAL`: Embeddings y adaptadores vectoriales externos.
     - `DEPRECATED`: Stubs inertes documentados (`federated-capability-registry.ts`).
  2. **Certificación Cruzada MCP Multi-Cliente:**
     - Generadas configuraciones canónicas en `docs/examples/mcp-clients/` para `opencode.json`, `claude_desktop_config.json`, `cursor_mcp.json` y `cline_mcp_settings.json`.
     - Clasificación rigurosa: OpenCode (`PASS_REAL_CLIENT`), Claude Desktop (`PASS_PROTOCOL_HARNESS`), Cursor (`PASS_PROTOCOL_HARNESS`), Cline (`PASS_PROTOCOL_HARNESS`).
     - Suite protocolar cruzada con SDK oficial `@modelcontextprotocol/sdk`: **6/6 PASS (100.0%)**.
  3. **Generación de Artefactos de Release Candidato v1.0.0:**
     - `evocara-1.0.0.tgz` (621.349 bytes, SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`)
     - `evocara-1.0.0.cdx.json` (42.342 bytes, SHA-256: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046`)
     - `evocara-1.0.0-manifest.json` (3.031 bytes, SHA-256: `8de4af1b5f7be4653fcfb8a924c44b7a14ef86458df3fea17b376aa2a3b8c67a`)
  4. **Instalación Limpia en Sandbox Aislado:**
     - Verificación 100% PASS en `os.tmpdir()` (`test-clean-install-v1.js`): `npm install` exitoso, versión `v1.0.0` confirmada en binarios CLI `evocara` y `openmemory`, y ejecución completa del ciclo de vida de `StorageEngine` desde `node_modules`.
  5. **Preservación Incondicional de Invariantes Históricos:**
     - 5/5 artefactos v0.4.0 certificados conservan hashes SHA-256 exactos.
     - `InventoryHub/inventory-data.json` ausente (`false`).
     - Backend predeterminado: `json` intacto; `sqlite` opt-in.
- **Evidencia y Validación (100% PASS):**
  - Benchmark Canónico: 105/105 PASS (100.0%, P@1: 100.0%, MRR: 1.000, FDR: 0.0%).
  - Suite de Aislamiento R7: 9/9 PASS (100.0%).
  - Suite de Certificación MCP: 6/6 PASS (100.0%).
  - Consumer Integration E2E STDIO (OpenCode): 100% PASS en JSON y SQLite.
  - Compilación TypeScript (`npm run build`, `npx tsc --noEmit`): 0 errores.
- **Consecuencias:** Evocara v1.0 LTS queda técnicamente certificada, empaquetada y reproducible con la máxima calidad y fiabilidad. El proyecto se declara en estado `RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL`.

---

### ADR-EVO-16: Formalización del Catálogo MCP Curado, Guardián en Runtime y Política de Compatibilidad
- **Estado:** `ACCEPTED` (Ratificado formalmente por el responsable del proyecto el 2026-11-12 en WO-EVO-30).
- **Alcance y Justificación:** Aprobada la formalización del catálogo MCP curado de exactamente 8 operaciones (`status`, `query_knowledge`, `record_knowledge`, `get_adr`, `save_adr`, `get_handoff`, `update_handoff`, `analyze_knowledge_tms`), el guardián de autorización estricto en runtime (`GAP-SEC-01`), la política de prefijos documentada (`openmemory_`, `evocara_`, `dual`) y el auto-enrollment transparente de sesiones.
- **Relación con Decisiones Previas:** Extiende y formaliza operativamente `ADR-EVO-04`.
- **Decisión Normativa:**
  1. Formalizar las 8 herramientas curadas canónicas en perfiles `curated` y `full`.
  2. Implementar guardián fail-closed en runtime (`403 Forbidden` ante herramientas no autorizadas).
  3. Soporte de prefijos `openmemory`, `evocara` y `dual`.
  4. Auto-enrollment transparente de sesiones en mutaciones curadas.
  5. Desincorporación formal (`RETIRED`) de herramientas federadas históricas del runtime de producción.
- **Consecuencias:** Cero fugas de herramientas internas, protección de la ventana de contexto de los LLMs y estabilidad SemVer 1.x para los 4 entornos de agentes verificados.

---

### ADR-EVO-17: Racionalización de Persistencia, Estabilización de Fachada `StorageEngine` y Congelación de Contratos v1.0
- **Estado:** `ACCEPTED` (Ratificado formalmente por el responsable del proyecto el 2026-11-12 en WO-EVO-30).
- **Alcance y Justificación:** Aprobada la congelación de la fachada pública `StorageEngine` y los 10 subpath exports durante v1.0.0 LTS para no romper compatibilidad SemVer 1.x con integraciones existentes, reconociendo la delegación interna como deuda técnica tolerable y difiriendo formalmente cualquier cambio estructural destructivo a la versión mayor `v2.0.0`.
- **Relación con Decisiones Previas:** Continuación y estabilización de `ADR-EVO-02`.
- **Decisión Normativa:**
  1. Congelar la API pública de `StorageEngine` y los 10 subpath exports para v1.0.0 LTS.
  2. Ratificar las extracciones ya completadas (`KnowledgeTMSSubsystem`, `WorkstreamTaskSubsystem`, `SessionRegistry`, `ADRGovernanceSubsystem`, `PersistenceEngine`, `PathSecurity`).
  3. Diferir formalmente cualquier reducción destructiva de firmas públicas hacia la versión mayor `v2.0.0` (`DEFERRED_POST_V1`).
- **Consecuencias:** Estabilidad absoluta para integraciones y plugins existentes, cero rupturas SemVer 1.x y delimitación formal de la deuda técnica aceptada.
