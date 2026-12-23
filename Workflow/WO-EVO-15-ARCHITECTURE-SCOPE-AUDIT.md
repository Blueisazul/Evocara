# WO-EVO-15 — Informe de Auditoría de Alcance y Simplificación Arquitectónica de Evocara
## Fase 2 — Evaluación Forense, Racionalización de Complejidad y Definición de la Arquitectura Objetivo

- **Identificador de Work Order:** `WO-EVO-15`
- **Fecha de Auditoría:** 8 de noviembre de 2026
- **Autor / Rol:** Senior Software Architect, Principal Engineer, Auditor Técnico Independiente
- **Workspace Canónico:** `C:\Evocara`
- **HEAD Local Auditado:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` (origin/master: `98ee6f64c208a3062ddae0b9459a08a5cce605bb`)
- **Estado de Integridad Git:** 100 entradas preparadas en el staging preservadas al 100 % (81 añadidas, 19 modificadas). 0 mutaciones de producción introducidas.

---

## 1. Resumen Ejecutivo

Esta auditoría técnica independiente fue encomendada para evaluar el alcance real, la salud arquitectónica y la proporcionalidad de los componentes de **Evocara**, contrastando el código físico existente contra la visión fundacional consagrada en `00_PROJECT_CHARTER.md` y las decisiones formalizadas en el registro de arquitectura.

### Veredicto y Diagnóstico Principal

1. **Evocara conserva un núcleo de memoria excepcional y de alto valor:**
   El Truth Maintenance System (`KnowledgeTMS`), el registro de procedencia, el modelo de decisiones arquitectónicas (`ADRGovernance`), la persistencia dual JSON/SQLite y el motor de búsqueda léxica determinista (`MiniSearch` BM25) cumplen con los más altos estándares de fiabilidad, auditabilidad y principio local-first. Este núcleo es ultrarrápido: arranca en **9,34 ms** y requiere menos de **0,25 MB** de memoria heap adicional.

2. **Divergencia crítica de alcance en los Hitos G50 a G56 ("Feature Creep" No Justificado):**
   Durante las etapas G50 a G56, el proyecto sufrió una expansión de alcance desproporcionada que violó las fronteras explícitas del Charter. Se implementaron subsistemas completos de:
   - Orquestación de agentes satélite y asignación de flujos DAG (`FederatedAgentOrchestrator`).
   - Autorregulación autónoma de workflows y control de ejecución (`AdaptiveWorkflowController`).
   - Consenso distribuido bizantino y votación multiagente (`FederatedConsensusManager`).
   - Contratos de firma digital Ed25519 con certificados de quórum (`FederatedThresholdConsensusManager`).
   - Una cadena de bloques local completa (*blockchain*) con hashes de bloque enlazados, serialización canónica RFC-8785 y detección de bifurcaciones (`PolicyLineageLedger`).
   - Inducción autónoma de políticas organizacionales y auditoría de desviaciones en runtime (`PolicyDriftAuditor`).
   - Interceptores ejecutables de Git (`GitHooksManager`).

3. **Sobrecarga de Superficie y Duplicación de Estado Confirmadas:**
   - **Monolito de StorageEngine:** A pesar de las extracciones R6, `src/storage.ts` cuenta con **6.616 líneas de código** y **261 métodos públicos**, de los cuales 104 contienen lógica inline no delegada. El subsistema `WorkstreamTaskSubsystem` recibe un contrato hipertrófico de **21 dependencias inyectadas**.
   - **Catálogo MCP:** Se promocionó falsamente un catálogo de 29 herramientas cuando el código real registra **88 herramientas completas**, saturando el contexto de los LLMs si no se opera en el perfil curado (8 herramientas).
   - **Duplicación de Estado `StageEngine` vs `StorageEngine`:** `StageEngine` instantiates su propio `StorageEngine` y escribe en `.openmemory/stage-state.json`, duplicando el 80 % de los datos de `.openmemory/project-state.json` (`activeGoal`, `tasks`, `currentPhase`, `roadmap`).
   - **Contaminación de Filesystem:** Aunque la federación se aisló mediante *lazy loading* (ADR-EVO-12), acceder a los 16 gestores genera automáticamente **31 directorios y 25 archivos de base de datos JSON** en `.openmemory/`.

### Dictamen de Cierre de Fase 2

Se dictamina **`PHASE_2_COMPLETED_WITH_PENDING_DECISIONS`**.
La auditoría técnica, la recolección empírica de datos y la formulación de la arquitectura objetivo simplificada están completas al 100 %, pero la eliminación física de los módulos redundantes y la simplificación de contratos requieren la aprobación formal de las decisiones arquitectónicas propuestas (ADR-EVO-14 a ADR-EVO-18).

---

## 2. Estado Real Inspeccionado

La inspección empírica del repositorio `C:\Evocara` arrojó las siguientes coordenadas verificadas:

```
Branch: master (ahead of origin/master by 3 commits)
HEAD commit: 5f91441b432cfd2b0ccd32a520c3725dbda6bacc
Remote: https://github.com/Blueisazul/Evocara.git

Git Staging: EXACTAMENTE 100 ENTRADAS PRESERVADAS
  - 81 archivos agregados (A)
  - 19 archivos modificados (M)
  - 0 archivos eliminados o desincronizados

Archivos TypeScript en src/: EXACTAMENTE 69 ARCHIVOS (36.195 líneas)
Artefactos de release candidato en .work/artifacts/: INTACTOS
Invariante InventoryHub/inventory-data.json: AUSENTE (Validado)
```

No se ejecutaron comandos destructivos de Git ni se alteró ninguna línea de código de producción durante esta fase.

---

## 3. Metodología y Alcance de la Auditoría

Para evitar deducciones basadas en documentación histórica desactualizada, se adoptó una metodología forense de cinco pasos:
1. **Inspección Estática Total:** Análisis sintáctico automatizado de los 69 archivos TypeScript en `src/`, midiendo líneas de código, grafos de importación/exportación y mapas de llamadas cruzadas.
2. **Auditoría de Invocación MCP y CLI:** Extracción exhaustiva de las 88 herramientas del servidor MCP (`src/mcp.ts`) y de los 52 comandos de la CLI (`src/cli.ts`), rastreando su implementación real en el núcleo.
3. **Análisis de Contratos de Descomposición R6/R7:** Inspección de las interfaces de inyección de dependencias (`src/storage/subsystems/`) y evaluación de acoplamiento.
4. **Mapeo de Propiedad de Persistencia:** Rastreo de llamadas `fs.writeFileSync`, `fs.mkdirSync` y operaciones relacionales para identificar propietarios únicos y escrituras en conflicto.
5. **Medición Empírica Reproducible:** Ejecución de 5 escenarios aislados en directorios temporales sintéticos (`os.tmpdir()`), midiendo tiempos con `performance.now()`, consumo de memoria RSS/Heap y huella de archivos generados.

---

## 4. Inventario Arquitectónico Clasificado

El detalle exhaustivo archivo por archivo se encuentra documentado en [WO-EVO-15-ARCHITECTURE-INVENTORY.md](file:///C:/Evocara/Workflow/WO-EVO-15-ARCHITECTURE-INVENTORY.md). A continuación se resume la clasificación por categorías:

| Clasificación | Cantidad de Módulos | Líneas de Código (LOC) | % LOC | Justificación Resumida |
|---|---|---|---|---|
| **`CORE`** | 29 | 18.232 | 50,4 % | Persistencia atómica (JSON/SQLite), Truth Maintenance System (`KnowledgeTMS`), ADRs, sesiones, retrieval determinista (`MiniSearch` BM25), seguridad de rutas y logging de eventos. |
| **`ADAPTER`** | 9 | 9.940 | 27,5 % | Servidor MCP (perfil curado), CLI unificada, adaptadores de entorno (OpenCode, Claude Code, Cline, Antigravity) e instalador. |
| **`OPTIONAL`** | 7 | 5.439 | 15,0 % | Paquetes de contexto estructurado (`ScopedContextPack`), autotuning de presupuestos de tokens (`ContextBudgetAutoTuner`), grafos DAG locales de tareas (`TaskDAG`). |
| **`EXPERIMENTAL`**| 2 | 345 | 0,9 % | Adaptador semántico dummy (`SemanticRetrievalAdapter`) y telemetría de resiliencia de llamadas (`AgentResilienceTelemetry`). |
| **`REMOVE`** | 22 | 2.239 + 8.210 = 10.449 | 28,9 %* | 16 gestores federados, subsistema de federación, blockchain local de políticas, orquestador de agentes, controlador de workflows, git-hooks y `StageEngine` / `MasterPrompt`. |

*\*Nota: El total de líneas clasificadas como `REMOVE` representa más del 28 % de todo el código de `src/`, revelando el enorme beneficio potencial de la simplificación arquitectónica.*

---

## 5. Auditoría de los Hitos G50–G56 y ADR-EVO-01

### Contraste con el Project Charter

El `00_PROJECT_CHARTER.md` establece taxativamente:
> *"Evocara NO es: un agente autónomo de programación, un segundo orquestador de flujos de trabajo, una plataforma general de gobernanza o gestión multiagente, un motor de ejecución de workflows."*
> *"Límites del Núcleo: Pertenece al núcleo la persistencia de memoria, búsqueda local, gestión de ADRs, registro de sesiones y exportación de Context Packs. Queda fuera del núcleo la orquestación multiagente, loops ReAct autónomos y servicios distribuidos."*

El ADR fundacional **ADR-EVO-01** canceló el Hito G57 (*"Autonomous Coding Orchestrator"*) por violar este principio. Sin embargo, la auditoría demuestra que los Hitos G50 a G56 ya habían introducido progresivamente exactamente la misma desviación:

| Hito | Propósito Reportado | Funcionalidad Realmente Implementada | ¿Mejora la Memoria Persistente? | Clasificación | Decisión Propuesta |
|---|---|---|---|---|---|
| **G50** | Gobernanza auto-adaptativa y empaquetado | `ContextBudgetAutoTuner` (cálculo de tokens) + `PolicyGovernanceManager` (trust store Ed25519). | Parcialmente: el cálculo de presupuesto es útil; las firmas Ed25519 de políticas son sobreingeniería. | `OPTIONAL` (Budget) / `REMOVE` (PolicyTrustStore) | **Aislar** autotuner de contexto; **retirar** trust store Ed25519. |
| **G51** | Continuidad federada entre workspaces | `WorkspaceFederationManager`, topología multi-repo, sincronización y suscripciones remotas. | **NO**. Evocara es local-first para un proyecto/agente. Añade complejidad distribuida. | `REMOVE` | **Retirar** del núcleo de memoria. |
| **G52** | Reconciliación de dependencias y consenso | `ContractDependencyAnalyzer`, `FederatedConsensusManager` (votación de agentes), `GitHooksManager`. | **NO**. Evocara no debe interceptar commits Git ni arbitrar votaciones de agentes externos. | `REMOVE` | **Retirar** del núcleo. |
| **G53** | Síntesis holística y continuidad asistida | `FederatedContinuitySynthesizer`, `SandboxMigrationExecutor`, `FederatedSemanticIndexManager`. | **NO**. Ejecutar migraciones en sandbox y rollbacks automáticos es tarea de un runner de CI. | `REMOVE` | **Retirar** del núcleo. |
| **G54** | Autonomía colaborativa multiagente | `FederatedAgentOrchestrator` (registro de agentes, despacho de workflows, ejecución DAG). | **NO**. Convierte explícitamente a Evocara en un segundo orquestador de agentes. | `REMOVE` (Violación directa del Charter) | **Retirar** del núcleo de memoria. |
| **G55** | Síntesis autónoma de políticas y adaptación | `OrganizationalPolicySynthesizer`, `FederatedBottleneckAnalyzer`, `AdaptiveWorkflowController`. | **NO**. Evocara no debe reescribir flujos de trabajo de los agentes ni diagnosticar cuellos de botella. | `REMOVE` | **Retirar** del núcleo. |
| **G56** | Gobernanza holística y consenso criptográfico | `PolicyLineageLedger` (blockchain local), `FederatedThresholdConsensusManager`, `PolicyDriftAuditor`. | **NO**. Una cadena de bloques local con detección de forks para políticas es sobreingeniería extrema. | `REMOVE` | **Retirar** del núcleo. |

---

## 6. Auditoría de la Federación y los 16 Gestores

WO-EVO-07 aisló la federación agrupando 16 gestores en `src/storage/subsystems/federation-subsystem.ts` e inicializándolos bajo demanda (*lazy loading*).

### Análisis de Acoplamiento y Consumo Real

1. **Cero Consumo en el Núcleo:** Ninguna operación de memoria persistente (`recordKnowledge`, `queryKnowledge`, `saveADR`, `getHandoff`, `registerSession`) consume ninguno de los 16 gestores.
2. **Bucle Cerrado Endogámico:** Los 16 gestores se consumen casi exclusivamente entre ellos mismos:
   - `FederatedAgentOrchestrator` llama a `AdaptiveWorkflowController`.
   - `AdaptiveWorkflowController` llama a `FederatedBottleneckAnalyzer` y `PolicyDriftAuditor`.
   - `PolicyDriftAuditor` llama a `PolicyLineageLedger`.
   - `PolicyLineageLedger` y `FederatedThresholdConsensusManager` llaman a `FederatedPolicyPromotionManager`.
3. **Costo Oculto de la Carga Diferida:**
   Aunque el arranque en frío no se penaliza (0 ms), **en el momento en que se invoca cualquier método de estos gestores, se generan 24 archivos de estado JSON dispersos en `.openmemory/`**, violando la limpieza del repositorio.
4. **Dictamen:** Los 16 gestores no forman parte de una capa de memoria de desarrollo. Deben salir definitivamente del roadmap del núcleo y marcarse para retiro ordenado en una Work Order dedicada.

---

## 7. Auditoría de R6 y Descomposición de `StorageEngine`

### Diagnóstico de `StorageEngine` (`src/storage.ts`)

`StorageEngine` continúa siendo un monolito de 6.616 líneas que acumula 5 responsabilidades dispares:
1. **Fachada de compatibilidad:** Re-exporta y expone accesos directos a todos los dominios.
2. **Servicio de Persistencia:** Maneja locks de archivo, escritura atómica y validación de rutas.
3. **Servicio de Aplicación:** Coordina transacciones entre sesiones, TMS y handoffs.
4. **Motor de Búsqueda:** Hidrata e indexa en memoria sobre `MiniSearch` y `BM25`.
5. **Enrutador de Federación:** Expone 16 propiedades getter hacia `FederationSubsystem`.

### Evaluación del Contrato de `WorkstreamTaskSubsystem`
El diseño histórico de R6 extrajo `WorkstreamTaskSubsystem`, pero lo acopló inyectando **21 dependencias** (métodos lambda que acceden a variables privadas del monolito).
- **Problema:** Si `WorkstreamTaskSubsystem` necesita leer ADRs, analizar TMS, escribir handoffs y manejar locks, significa que su frontera de responsabilidad no está delimitada.
- **Solución Propuesta:** Mantener las tareas estrictamente como metadatos asociados a la sesión de trabajo y delegar la orquestación avanzada de flujos de trabajo a herramientas externas (conforme a ADR-EVO-07).

---

## 8. Auditoría del Catálogo MCP y Aliases

### Reconciliación Canónica
- **Perfil Curado (`curated`):** 8 herramientas orientadas al flujo de trabajo del desarrollador en pair-programming con un LLM (`openmemory_status`, `query_knowledge`, `record_knowledge`, `get_adr`, `save_adr`, `get_handoff`, `update_handoff`, `analyze_knowledge_tms`).
- **Perfil Completo (`full`):** 88 herramientas reales.
- **Riesgo Identificado:** En `src/mcp.ts`, el método `CallToolRequestSchema` normaliza llamadas con alias `evocara_*` hacia `openmemory_*`, pero **no valida el perfil activo**, lo que permite a clientes externos saltarse la curaduría y ejecutar herramientas de bajo nivel o federadas si conocen el nombre.
- **Política de Compatibilidad y Deprecación Recomendada:**
  1. Mantener las 8 herramientas curadas como la API pública oficial soportada de Evocara.
  2. Ofrecer las herramientas extendidas de bajo nivel (inspección de locks, rotación de logs, diagnósticos) bajo un perfil administrativo explícito (`profile: "admin"`).
  3. Marcar las herramientas de orquestación, federación y consenso como `DEPRECATED` con advertencia de log, programando su eliminación definitiva en v2.0.0.

---

## 9. Matriz de Propiedad de Persistencia y Duplicación de Estado

### El Conflicto `StageEngine` vs `StorageEngine`
Se confirmó empíricamente una duplicación estructural de datos:
- **`StorageEngine`** persiste en `.openmemory/project-state.json` el estado canónico del proyecto (`projectName`, `currentPhase`, `activeGoal`, `tasks`, `roadmap`, `history`).
- **`StageEngine`** (`src/stage-engine.ts`) persiste en `.openmemory/stage-state.json` exactamente las mismas variables con mínimas variaciones de nombre (`currentStage` con getter deprecated `currentPhase`, `phaseStatus`, `activeGoal`, `activeTasks`, `roadmap`, `history`).
- **Impacto:** Cuando se inicializa el plugin de OpenCode o el servidor MCP, ambos motores corren concurrentemente, creando instancias separadas de `StorageEngine` y persistiendo datos redundantes que pueden desincronizarse.
- **Decisión Propuesta:** Establecer `.openmemory/project-state.json` como la **Única Fuente de Verdad (SSOT)** y desmantelar o externalizar `StageEngine`.

---

## 10. Mediciones de Inicialización y Huella Operativa

Las mediciones empíricas en `os.tmpdir()` validan el costo de la sobreingeniería:

```
+-------------------------------------------------------------+----------+----------+----------+
| Escenario Evaluado                                          | Tiempo   | Heap Diff| Archivos |
+-------------------------------------------------------------+----------+----------+----------+
| 1. Núcleo Mínimo (StorageEngine JSON)                       |  9,34 ms | +0,23 MB |  1 file  |
| 2. Servidor MCP Perfil Curado (8 tools)                     | 16,85 ms | +0,72 MB |  1 file  |
| 3. Servidor MCP Perfil Completo (88 tools)                  | 10,52 ms | +0,40 MB |  1 file  |
| 4a. Adaptador Claude Code                                   |  5,63 ms | +0,13 MB |  1 file  |
| 4b. Adaptador OpenCode (Storage + StageEngine)              |  8,17 ms | +0,26 MB |  1 file  |
| 5. Extensión Federada Bajo Demanda (16 gestores)            | 22,34 ms | +0,51 MB | 25 files |
+-------------------------------------------------------------+----------+----------+----------+
```

**Conclusión:** El núcleo de memoria es sumamente ligero y eficiente. La penalización de la federación no es de CPU inicial sino de **contaminación del disco**, multiplicando por 25 los archivos generados y por 3 los directorios en el repositorio local del usuario.

---

## 11. Arquitectura Objetivo Simplificada

### Diagrama Arquitectónico Objetivo (Evocara Racionalizado)

```mermaid
flowchart TD
    subgraph Clientes["Consumidores y Agentes Externos"]
        Claude["Claude Code"]
        Cursor["Cursor"]
        Cline["Cline"]
        OpenCode["OpenCode"]
        AntiGrav["Google Antigravity"]
        HumanDev["Desarrollador / CLI"]
    end

    subgraph Adapters["Capa de Adaptadores e Integración (src/adapters/)"]
        MCP["Servidor MCP (Perfil Curado: 8 Tools)"]
        CLI["CLI Unificada (evocara / openmemory)"]
        HarnessAdapters["Adaptadores Contextuales Ligeros"]
        Sanitizer["Memory Sanitizer (Anti-Prompt Injection)"]
    end

    subgraph AppServices["Capa de Aplicación y Coordinación"]
        SessionMgr["Gestor de Sesiones y Checkpoints"]
        HandoffMgr["Gestor de Continuidad y Handoff"]
        ContextPacker["Empaquetador de Contexto (ContextPacks)"]
    end

    subgraph MemoryCore["Núcleo de Memoria y Ciclo de Vida"]
        TMS["Truth Maintenance System (KnowledgeTMS)"]
        ADR["Gobernanza de Decisiones (ADRs MADR)"]
        Security["Seguridad de Rutas y Sanitización"]
        EventLog["Logger de Eventos y Procedencia (events.jsonl)"]
    end

    subgraph StorageRetrieval["Persistencia y Recuperación Local"]
        MiniSearchEng["MiniSearch Léxico BM25 (In-Memory)"]
        JSONAdapter["JSON File Adapter (Predeterminado)"]
        SQLiteAdapter["Node-SQLite Adapter (Opt-in Escala)"]
        LockMgr["Persistence Engine (Locks & Atomic Writes)"]
    end

    Clientes --> Adapters
    Adapters --> AppServices
    AppServices --> MemoryCore
    MemoryCore --> StorageRetrieval

    classDef core fill:#d4edda,stroke:#28a745,stroke-width:2px;
    classDef adapter fill:#d1ecf1,stroke:#17a2b8,stroke-width:2px;
    classDef storage fill:#fff3cd,stroke:#ffc107,stroke-width:2px;

    class MemoryCore,TMS,ADR,Security,EventLog core;
    class Adapters,MCP,CLI,HarnessAdapters,Sanitizer adapter;
    class StorageRetrieval,MiniSearchEng,JSONAdapter,SQLiteAdapter,LockMgr storage;
```

### Componentes que Quedan Fuera del Núcleo (Excluidos Definitivamente):
- Orquestadores multiagente (`FederatedAgentOrchestrator`).
- Motores de consenso distribuido y quórum criptográfico (`FederatedConsensusManager`, `FederatedThresholdConsensusManager`).
- Blockchains locales de políticas (`PolicyLineageLedger`).
- Controladores autorregulados de workflows (`AdaptiveWorkflowController`).
- Analizadores de cuellos de botella de flujos (`FederatedBottleneckAnalyzer`).
- Gestores ejecutables de Git hooks (`GitHooksManager`).
- Gobernanza de etapas en cascada waterfall (`StageEngine`, `MasterPrompt`).

---

## 12. Decisiones Arquitectónicas Propuestas para Aprobación

Se formulan 5 propuestas formales de decisión arquitectónica (ADR) que deben ser evaluadas y autorizadas para guiar las siguientes fases del Roadmap:

### Propuesta ADR-EVO-14: Desincorporación Definitiva de Subsistemas Federados y de Consenso
- **Estado Propuesto:** `PROPOSED` (Requiere autorización humana).
- **Decisión:** Retirar del árbol `src/` los 16 gestores federados de G50–G56, eliminando 8.210 líneas de código superfluo y 24 archivos de estado artificiales.

### Propuesta ADR-EVO-15: Unificación de Estado Canónico y Desmantelamiento de `StageEngine`
- **Estado Propuesto:** `PROPOSED`.
- **Decisión:** Consolidar `.openmemory/project-state.json` como la única fuente de verdad para el estado del proyecto, retirando `.openmemory/stage-state.json` y desacoplando el adaptador de OpenCode de la cascada de 12 fases.

### Propuesta ADR-EVO-16: Formalización del Catálogo MCP Curado y Política de Deprecación
- **Estado Propuesto:** `PROPOSED`.
- **Decisión:** Oficializar las 8 herramientas curadas como la superficie estándar de Evocara. Confinar las 80 herramientas restantes a perfiles de administración o deprecación controlada hacia v2.0.0.

### Propuesta ADR-EVO-17: Racionalización de Contratos de Persistencia y Fachada `StorageEngine`
- **Estado Propuesto:** `PROPOSED`.
- **Decisión:** Reducir la superficie de `StorageEngine` a una interfaz limpia orientada a servicios de aplicación, eliminando el contrato hipertrófico de 21 lambdas de `WorkstreamTaskSubsystem`.

### Propuesta ADR-EVO-18: Adopción del Patrón `write-file-atomic` en Persistencia JSON
- **Estado Propuesto:** `PROPOSED`.
- **Decisión:** Endurecer la persistencia en entornos Windows implementando reintentos exponenciales y archivos temporales únicos para evitar bloqueos por antivirus o indexadores (`EBUSY`/`EPERM`).

---

## 13. Priorización de Hallazgos

| Prioridad | Identificador | Hallazgo Técnico | Impacto | Acción Recomendada |
|---|---|---|---|---|
| **P0** | **FIND-SSOT-01** | Doble fuente de verdad entre `project-state.json` y `stage-state.json`, con 2 instancias concurrentes de StorageEngine en runtime. | Riesgo de inconsistencia y condición de carrera en disco. | Desacoplar `StageEngine` y consolidar en `project-state.json`. |
| **P1** | **FIND-SCOPE-01** | Presencia de 8.210 líneas de código federado (blockchain, consenso Ed25519, orquestación de agentes satélite) que violan el Charter. | Alta deuda de mantenimiento y confusión sobre el propósito del producto. | Programar retiro ordenado en la siguiente fase de refactorización. |
| **P1** | **FIND-PERS-01** | Bloqueos intermitentes de filesystem en Windows ante escrituras concurrentes (`EBUSY`). | Falla potencial en sesiones intensivas en Windows. | Implementar patrón atómico con reintentos (Fase de Endurecimiento). |
| **P2** | **FIND-MCP-01** | Servidor MCP expone 88 herramientas en perfil completo sin control de llamadas cruzadas en `CallToolRequestSchema`. | Saturación de contexto de tokens en agentes LLM. | Restringir el despachador al perfil activo y formalizar deprecaciones. |
| **P2** | **FIND-FACADE-01**| Monolito de `StorageEngine` retiene 104 métodos inline y 21 dependencias inyectadas en tareas. | Dificultad para pruebas unitarias aisladas y mantenimiento. | Simplificar contratos en subsistemas especializados. |
| **P3** | **FIND-SEM-01** | `SemanticRetrievalAdapter` opera con representaciones vectoriales simuladas en memoria. | Funcionalidad decorativa sin impacto real en la búsqueda. | Mantener estrictamente como opt-in experimental. |

---

## 14. Evidencia y Limitaciones

- **Limitaciones de la Auditoría:** No se ejecutaron modificaciones en archivos de producción (`src/`) para cumplir estrictamente con la regla de no regresión y preservar el staging Git preparado para release.
- **Entorno de Pruebas:** Las mediciones se realizaron con Node.js v24.22.2 en arquitectura win32-x64 utilizando directorios temporales sintéticos en `os.tmpdir()`.
- **Reproducibilidad:** Todos los scripts de recolección empírica utilizados durante la auditoría fueron preservados en `scratch/` dentro del directorio de trabajo de la sesión.

---

## 15. Criterios de Salida de Fase 2

- [x] Inventario real de módulos y clasificación CORE/ADAPTER/OPTIONAL/EXPERIMENTAL/REMOVE documentado.
- [x] Evaluación individual de los Hitos G50–G56 frente a los principios fundacionales realizada.
- [x] Auditoría exhaustiva de los 16 gestores federados completada.
- [x] Análisis de dependencias del subsistema R6 y sus contratos inyectados.
- [x] Auditoría de los 261 métodos públicos y responsabilidades de `StorageEngine`.
- [x] Reconciliación del catálogo MCP (8 herramientas curadas / 88 completas) y sus alias.
- [x] Mapa de propiedad de persistencia y duplicaciones de estado documentado.
- [x] Mediciones reproducibles de tiempo, memoria y huella de archivos en disco ejecutadas.
- [x] Arquitectura objetivo simplificada definida con diagrama Mermaid.
- [x] Decisiones arquitectónicas propuestas (ADR-EVO-14 a ADR-EVO-18) registradas.
- [x] Roadmap y Continuity Handoff actualizados.
- [x] Staging de release preservado intacto (100 entradas protegidas).
- [x] Cero modificaciones de código de producción no autorizadas.

---

## 16. Recomendación de la Siguiente Acción

Tras los hallazgos de esta auditoría, se recomienda encarecidamente al operador humano autorizar las siguientes fases de trabajo en este orden:

1. **Revisión y Aprobación de ADRs Propuestos:** Aprobar formalmente `ADR-EVO-14` (Desincorporación de Federación) y `ADR-EVO-15` (Unificación de Estado Canónico).
2. **Work Order de Simplificación y Poda (Fase 2.1):** Retirar físicamente los 16 gestores federados de `src/storage/domains/`, podar `src/stage-engine.ts` y limpiar el catálogo MCP.
3. **Work Order de Endurecimiento de Persistencia en Windows (Fase 3):** Implementar el patrón `write-file-atomic` y reintentos exponenciales sobre `JsonFileAdapter` una vez simplificada la arquitectura.

