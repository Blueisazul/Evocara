# REGISTRO DE BRECHAS ARQUITECTÓNICAS (ARCHITECTURE GAP REGISTER) — EVOCARA

**Identificador de Orden:** `WO-EVO-20`  
**Fecha:** 2026-11-08  
**Documento Canónico:** `Workflow/10_ARCHITECTURE_GAP_REGISTER.md`  
**Referencia:** Contraste entre Arquitectura Objetivo (`00_PROJECT_CHARTER.md` / `01_ARCHITECTURE_BASELINE.md`) y Código Físico Implementado (`src/`).

---

## 1. Resumen y Criterios de Severidad

Este registro cataloga formalmente las discrepancias existentes entre la **arquitectura objetivo aprobada** para Evocara y la **implementación física real** encontrada en el repositorio.

### Escala de Prioridad de Brechas:
- **`BLOCKER`**: Inconsistencia arquitectónica que genera colisiones en disco, corrupción de datos o ambigüedad estructural sobre la Fuente Única de Verdad (SSOT).
- **`CRITICAL`**: Desviación que viola los principios no negociables de la Carta Fundacional, compromete el aislamiento de seguridad o desborda la ventana de contexto de los modelos consumidores.
- **`HIGH`**: Sobredimensionamiento o código muerto que eleva el coste de mantenimiento, dispersa responsabilidades o contradice decisiones de arquitectura aprobadas.
- **`MEDIUM`**: Funcionalidad implementada de forma incompleta o deuda en los mecanismos de verificación y empaquetado.
- **`LOW`**: Discrepancias menores de documentación, avisos de dependencias secundarias o mejoras de conveniencia.

---

## 2. Matriz Consolidada de Brechas Arquitectónicas

| ID de Brecha | Categoría | Prioridad | Módulos Afectados | Descripción Sintética | Estado | Resolución / Verificación |
|---|---|:---:|---|---|:---:|---|
| **`GAP-SSOT-01`** | Persistencia / Estado | **`BLOCKER`** | `src/stage-engine.ts`, `src/storage.ts` | Dualidad `project-state.json` vs `stage-state.json` y doble instancia | **CERRADA** | Resuelta en WO-EVO-21 (`tests/state-unification.test.ts` 7/7 PASS) |
| **`GAP-SEC-01`** | Interfaz MCP / Seguridad | **`CRITICAL`** | `src/mcp.ts` | Invocación sin restricciones de herramientas en `CallTool` | **CERRADA** | Resuelta en WO-EVO-22 (`tests/mcp-security.test.ts` 9/9 PASS) |
| **`GAP-RET-01`** | Recuperación / Búsqueda | **`CRITICAL`** | `src/storage.ts`, `retrieval/minisearch-adapter.ts` | `MiniSearch` omitido en backend JSON por defecto | **CERRADA** | Resuelta en WO-EVO-22 (`tests/minisearch-json-retrieval.test.ts` 10/10 PASS) |
| **`GAP-ISO-01`** | Aislamiento / Seguridad | **`CRITICAL`** | `src/storage.ts`, `path-security.ts`, `src/mcp.ts` | Aislamiento estático con `knownDomains` y falta de validación de project ID | **CERRADA** | Resuelta en WO-EVO-22 (`tests/multi-project-isolation.test.ts` 8/8 PASS) |
| **`GAP-SCOPE-01`**| Alcance / Simplicidad | **`HIGH`** | 16 gestores en `src/storage/domains/` | Sprawl de 6.628 LOC federadas fuera de alcance | **CERRADA** | Resuelta en WO-EVO-21 (desincorporación a `archive/`) |
| **`GAP-TMS-01`** | Lifecycle / Búsqueda | **`HIGH`** | `knowledge-tms.ts`, `src/storage.ts` | Ponderación de ítems obsoletos y duplicación | **CERRADA** | Resuelta en WO-EVO-21 & WO-EVO-22 (ponderación TMS en MiniSearch) |
| **`GAP-BKUP-01`** | Respaldo / Integridad | **`MEDIUM`** | `src/storage/domains/backup-manager.ts`| Omisión de `.openmemory/knowledge/*.json` en backups | **CERRADA** | Resuelta en WO-EVO-18 & 21 (`tests/persistence-backup.test.ts`) |
| **`GAP-TEST-01`** | Testing / DevEx | **`MEDIUM`** | Raíz del proyecto, `tests/` | Ausencia de suite versionada de tests en el repositorio | **CERRADA** | Resuelta en WO-EVO-21, 22 & 23 (152 checks en `tests/`) |
| **`GAP-GOV-01`** | Gobernanza / Historial | **`LOW`** | `Workflow/` | Discrepancias de numeración e informes | **CERRADA** | Reconciliada en WO-EVO-21 & WO-EVO-22 |

---

## 3. Fichas Técnicas Detalladas de Brechas

---

### GAP-SSOT-01: Dualidad de Estado Canónico y Carrera de Instancias (`project-state.json` vs `stage-state.json`)
- **Prioridad:** `BLOCKER`
- **Arquitectura Objetivo:** La Carta Fundacional y `01_ARCHITECTURE_BASELINE.md` establecen que Evocara posee un único estado de proyecto persistente gobernado por `StorageEngine` en `.openmemory/project-state.json`.
- **Arquitectura Implementada:**
  - `src/stage-engine.ts` define la clase `StageEngine`, que persiste en `.openmemory/stage-state.json`.
  - El esquema de `StageState` duplica el 90 % de los campos de `ProjectState`: `activeGoal`, `activeTasks: TaskState[]`, `definitionOfDone`, `currentStage`, `phaseStatus`, `roadmap`, `history`.
  - En su constructor (línea 70), `StageEngine` ejecuta:
    ```typescript
    this.storage = new StorageEngine(this.baseDir);
    ```
    creando una **segunda instancia completa de `StorageEngine`** que compite por locks, journals y eventos de I/O en disco.
- **Impacto:** Si un agente actualiza tareas a través de la API estándar de memoria y otro proceso invoca `StageEngine`, uno de los dos archivos de estado sobreescribe al otro o queda desincronizado.
- **Acción Requerida:** Aprobación formal de `ADR-EVO-15`. Desmantelar `src/stage-engine.ts`, retirar `stage-state.json` y migrar todos los adaptadores a consumir exclusivamente `project-state.json`.

---

### GAP-SEC-01: Bypass de Perfil Curado y Exposición de 88 Herramientas MCP en Runtime
- **Prioridad:** `CRITICAL`
- **Arquitectura Objetivo:** ADR-EVO-04 y ADR-EVO-16 especifican un perfil curado estricto por defecto de 8 herramientas (`openmemory_status`, `query_knowledge`, `record_knowledge`, `get_adr`, `save_adr`, `get_handoff`, `update_handoff`, `analyze_knowledge_tms`) para proteger la ventana de contexto de los LLMs.
- **Arquitectura Implementada:**
  - En `src/mcp.ts`, el método `ListToolsRequestSchema` devuelve correctamente solo las 8 herramientas curadas cuando `profile === "curated"`.
  - Sin embargo, el manejador de ejecución `CallToolRequestSchema` (línea 1662) **no comprueba el perfil activo**. Cualquier cliente LLM que envíe un payload JSON-RPC invocando herramientas federadas o internas (e.g. `openmemory_federated_consensus`, `openmemory_policy_ledger_inspect`) verá su llamada ejecutada exitosamente.
- **Impacto:** Fuga de seguridad de contexto; alucinación de herramientas por parte de agentes que intentan invocar métodos internos; acoplamiento inadvertido a APIs federadas transitorias.
- **Acción Requerida:** Añadir un guardián de autorización en `CallToolRequestSchema` que verifique que el nombre de la herramienta pertenece a `CURATED_MCP_TOOL_NAMES` cuando el perfil activo sea `"curated"`.

---

### GAP-RET-01: Búsqueda O(N) Secuencial, Omisión de MiniSearch y Aislamiento Roto con Dominios Hardcodeados
- **Prioridad:** `CRITICAL`
- **Arquitectura Objetivo:** ADR-EVO-03 estableció la adopción de `MiniSearch` (`src/storage/retrieval/minisearch-adapter.ts`) como el motor de búsqueda léxica primario en memoria, garantizando tiempos de respuesta ultrarrápidos y aislamiento dinámico por proyecto.
- **Arquitectura Implementada:**
  - En `src/storage.ts`, la función neurálgica `queryKnowledgeItems` (líneas 3027–3186) **ignora completamente `MiniSearch` en modo JSON**.
  - `hydrateMiniSearchIndex` solo se invoca si el backend es SQLite (`backendName === "sqlite"`). En el modo JSON por defecto, cada búsqueda ejecuta un escaneo secuencial en disco leyendo todos los archivos de investigación.
  - Peor aún, el filtrado de contención entre proyectos (líneas 3068 y 3224) está cableado a tres proyectos de prueba concretos:
    ```typescript
    const knownDomains = ["orderservice", "billingservice", "inventoryhub"];
    if (effectiveScope && knownDomains.includes(effectiveScope)) { ... }
    ```
- **Impacto:** En cualquier proyecto real cuyo nombre sea diferente a esos tres (e.g. un proyecto real de usuario), el filtro de aislamiento nunca se activa, permitiendo contaminación cruzada si coexisten múltiples contextos. Además, el rendimiento degrada linealmente conforme crecen las investigaciones.
- **Acción Requerida:** Conectar `MiniSearchAdapter` dentro del ciclo de vida de `JsonFileStorageAdapter` y basar el aislamiento de proyecto en la ruta raíz canónica del workspace, eliminando la constante estática `knownDomains`.

---

### GAP-SCOPE-01: Dispersión Federada Fuera de Alcance (16 Gestores / 6.628 LOC de Código Muerto)
- **Prioridad:** `HIGH`
- **Arquitectura Objetivo:** La Carta Fundacional estipula de forma explícita que Evocara es una memoria local para un agente de desarrollo, excluyendo explícitamente la orquestación multiagente distribuida, consensos y redes federadas.
- **Arquitectura Implementada:**
  - Existen 16 gestores en `src/storage/domains/` que suman 6.628 líneas de código dedicadas a algoritmos de consenso Ed25519 (`federated-consensus.ts`), orquestadores de enjambres (`federated-agent-orchestrator.ts`), cadenas de bloques locales (`policy-lineage-ledger.ts`) y análisis de cuellos de botella organizacionales (`federated-bottleneck-analyzer.ts`).
  - La Fase R7 aisló estos componentes bajo `FederationSubsystem` con carga lazy, pero el código continúa residiendo físicamente en producción, expuesto a través de getters en `StorageEngine` y en llamadas MCP.
- **Impacto:** Eleva el coste de mantenimiento, infla el bundle distribuible en un 35 %, genera archivos de estado innecesarios si son invocados y desvirtúa la identidad del producto.
- **Acción Requerida:** Aprobación formal de `ADR-EVO-14` y ejecución de la Work Order de poda física (Fase 2.1).

---

### GAP-TMS-01: Duplicación Arquitectónica del TMS y Recuperación de Ítems Obsoletos
- **Prioridad:** `HIGH`
- **Arquitectura Objetivo:** Un subsistema ligero de mantenimiento de verdad que evite la reintroducción de información desactualizada o invalidada.
- **Arquitectura Implementada:**
  - El Truth Maintenance System está implementado dos veces: en `src/storage/domains/knowledge-tms.ts` (1.637 LOC de grafo y lógica) y en `src/storage/subsystems/knowledge-tms-subsystem.ts` (1.578 LOC de persistencia y wrappers).
  - En las consultas estándar de `queryKnowledgeItems`, el motor **no excluye automáticamente los ítems que tienen `lifecycleState: "SUPERSEDED"` o relaciones activas de contradicción**, obligando al consumidor a inspeccionar manualmente el grafo epistémico para saber si la información sigue vigente.
- **Impacto:** Riesgo de que agentes LLM recuperen decisiones superadas como si fueran vigentes; sobrecarga de código de 3.215 LOC para una funcionalidad que podría resolverse con 800 LOC.
- **Acción Requerida:** Unificar ambos módulos en uno solo e incorporar un filtro booleano predeterminado `excludeSuperseded: true` en las consultas de memoria.

---

### GAP-BKUP-01: Omisión de Ítems de Conocimiento Standalone en Backups
- **Prioridad:** `MEDIUM`
- **Arquitectura Objetivo:** Capacidad de respaldo integral y recuperación ante desastres sin pérdida de ningún conocimiento del proyecto.
- **Arquitectura Implementada:**
  - Tras WO-EVO-18, `BackupManager` incluye exitosamente `researches/*.json`, `openmemory.json`, `project-state.json`, `handoff.md` y `adrs/*.md`.
  - Sin embargo, los ítems guardados individualmente mediante `JsonFileStorageAdapter.saveKnowledgeItem` en `.openmemory/knowledge/*.json` (fuera de un contenedor de investigación) no son copiados por `BackupManager.createBackup` ni restaurados en `doRestoreBackup`.
- **Impacto:** Restauración potencialmente incompleta si un cliente externo guarda ítems directamente sin vincularlos a un `ResearchRecord`.
- **Acción Requerida:** Extender `BackupManager` para que indexe y respalde la carpeta `knowledge/` de forma análoga a `researches/`.

---

### GAP-TEST-01: Ausencia de Directorio `tests/` Canónico y Pruebas Untracked
- **Prioridad:** `MEDIUM`
- **Arquitectura Objetivo:** Repositorio reproducible para colaboradores OSS con tests unitarios estándar ejecutables mediante `npm test`.
- **Arquitectura Implementada:**
  - No existe carpeta `tests/` en la raíz del repositorio.
  - Los scripts de prueba residen en `.work/experiments/`. Debido a la política de `.gitignore`, muchos archivos de prueba recientes permanecen sin rastreo en Git (untracked).
  - La mayoría de las suites históricas evalúan compatibilidad con releases obsoletos (`0.3.14-rc4`, etc.) y fallan al ejecutarse bajo el harness global `safe-test-runner.js`.
- **Impacto:** Dificultad para nuevos desarrolladores u otros agentes para validar el repositorio de manera limpia tras un `git clone`.
- **Acción Requerida:** Crear el directorio `tests/` en el árbol de Git y migrar las suites esenciales consolidadas (persistencia, backup, MCP y adaptadores).

---

### GAP-GOV-01: Confusión de Nomenclatura entre WO-EVO-17 y WO-EVO-18
- **Prioridad:** `LOW`
- **Arquitectura Objetivo:** Registro cronológico unívoco de órdenes de trabajo.
- **Arquitectura Implementada:**
  - El informe alojado externamente como `WO-EVO-17.txt` describe la Fase 4 de Evaluación OSS pero lleva como encabezado interno `WO-EVO-18`.
  - Simultáneamente, la orden de trabajo para el endurecimiento del núcleo de Fase 3 fue titulada formalmente `WO-EVO-18`.
  - En el repositorio local no existe ningún archivo titulado `WO-EVO-17`.
- **Impacto:** Ambigüedad en la auditoría documental y trazabilidad de fases.
- **Acción Requerida:** Aclarar la equivalencia en `Workflow/04_WORK_ORDERS.md`, formalizando que la evaluación OSS corresponde a `WO-EVO-18-OSS` (Fase 4) y la robustez del núcleo a `WO-EVO-18-CORE` (Fase 3).

