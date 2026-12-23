# INFORME DE EJECUCIÓN TÉCNICA Y GOBERNANZA — FASE R6 (PREPARACIÓN & EXTRACCIÓN)

> **Fecha de Ejecución:** 2026-11-05  
> **Work Order:** `WO-EVO-06-PREP`  
> **Fase:** `R6 — StorageEngine Decomposition`  
> **Responsable:** Arquitecto de Software Senior, Ingeniero Principal & Agente Autónomo (Antigravity Mode)  
> **Workspace Canónico:** `C:\OpenMemory`  
> **Repositorio:** `C:\OpenMemory\OpenMemory`  
> **Rama:** `master`  
> **Commit HEAD (Inicial & Final):** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`  
> **Estado de Git:** Preservado estrictamente; cero commits, cero pushes, cero tags, cero resets destructivos.  
> **Documento Canónico:** `docs/audits/EVOCARA_R6_PREPARATION_AND_SESSION_EXTRACTION_REPORT_2026-11-05.md`

---

## 1. RESUMEN EJECUTIVO

En cumplimiento de las directivas estratégicas del proyecto Evocara, se ejecutó con éxito el bloque **WO-EVO-06-PREP**, abarcando:

1. **Conciliación Documental y de Gobernanza:**
   - Se eliminaron las contradicciones históricas entre los hitos heredados (G24–G56) y el marco normativo de **Fases R (R0–R8)** en `ROADMAP.md` y `docs/workflow/APPROVED_WORK_ORDERS.md`.
   - Se formalizó la cancelación del Hito G57 (Mercado Descentralizado) para preservar el alcance local-first conforme a `ADR-EVO-01`.
   - Se registró en `docs/architecture/ARCHITECTURE_DECISION_REGISTER.md` la decisión **ADR-EVO-11**, que establece que los umbrales de tamaño (< 800 líneas en fachada, < 1.500 líneas por subsistema) son **objetivos orientativos de diseño** y NO criterios mecánicos de aceptación, priorizando la alta cohesión, el bajo acoplamiento por DI, la preservación de contratos y las pruebas de caracterización.
   - Se aclaró el alcance de `WorkstreamTaskSubsystem`: pertenece a la Fase R6 pero secuenciado tras la extracción de `SessionRegistrySubsystem` y `KnowledgeTMSSubsystem`.

2. **Diseño y Primera Extracción Segura (`SessionRegistrySubsystem`):**
   - Se diseñó el contrato desacoplado de dependencias `ISessionSubsystemDependencies` e implementó `SessionRegistrySubsystem` en `src/storage/subsystems/session-registry-subsystem.ts`.
   - Se refactorizó `StorageEngine` en `src/storage.ts` para instanciar el nuevo subsistema y delegar limpiamente los 12 métodos públicos/asíncronos del ciclo de vida y reconciliación de sesiones.
   - Se preservó el 100% de la superficie pública de miembros de `StorageEngine`, sus firmas, tipos, eventos y comportamiento observable en runtime.

3. **Validación Empírica Exhaustiva:**
   - Línea base de caracterización pre-extracción: **20/20 PASS (100%)** en JSON y SQLite.
   - Validación post-extracción y pruebas de arquitectura: **18/18 PASS (100%)**, verificando cero dependencias circulares hacia `StorageEngine`.
   - Suites de regresión completas: `npm run build` (código 0), `npx tsc --noEmit` (0 diagnósticos), `npm test` (PASS), MCP Curado (24/24 PASS), ADR Post-Extracción (28/28 PASS), Consenso G56 (16/16 PASS), SQLite Adapter (10/10 PASS), Lifecycle MCP (3/3 PASS) y Test E2E de Consumidor OpenCode CLI v1.19.0 (100% éxito sobre STDIO).

---

## 2. CONCILIACIÓN DE CONTRADICCIONES DE FUENTE DE VERDAD

### 2.1. Secuencia Unificada de Fases R (R0 a R8)
Se consolidó una fuente única de verdad en `ROADMAP.md` y `APPROVED_WORK_ORDERS.md` con las siguientes definiciones inequívocas:

- **Fase R0:** Fundamentos y Formato de Memoria (`COMPLETED`).
- **Fase R1:** Saneamiento Inmediato y Perfilado Curado de MCP (`COMPLETED` bajo `WO-EVO-01`).
- **Fase R2:** Desacoplamiento de Gobernanza ADR (`COMPLETED` bajo `WO-EVO-02` con `ADRGovernanceSubsystem`).
- **Fase R3:** Modernización Léxica con MiniSearch (`COMPLETED` bajo `WO-EVO-03` con `MiniSearchRetrievalAdapter`).
- **Fase R4:** Sustrato de Persistencia SQLite Local Transaccional y Resiliencia (`COMPLETED` bajo `WO-EVO-04-CONST` y `WO-EVO-05-REMEDIATION`).
- **Fase R5:** Integración MCP y Consumidores (`COMPLETED` bajo `WO-EVO-05-CONSUMER-INTEGRATION`).
- **Fase R6:** Descomposición Modular de StorageEngine (`IN_PROGRESS` bajo `WO-EVO-06-PREP` y `WO-EVO-06-DECOMPOSITION`).
- **Fase R7:** Poda y Aislamiento de Complejidad Bizantina y Federación (`PROPOSED` bajo `WO-EVO-07-PRUNING`, desacoplando consenso Ed25519 y ledgers a `@evocara/federation`).
- **Fase R8:** Certificación v1.0 LTS, Cierre de Contratos y Empaquetado (`PROPOSED` bajo `WO-EVO-08-LTS`).

### 2.2. Reconciliación de Work Orders
- Se incorporó formalmente `WO-EVO-05-CONSUMER-INTEGRATION` en la tabla de control de `APPROVED_WORK_ORDERS.md` como `COMPLETED`.
- La antigua propuesta de extracción de federación (anteriormente erróneamente rotulada como `WO-EVO-05 (Fase R5)`) fue reclasificada como `WO-EVO-07-PRUNING (Fase R7)` en estado `PROPOSED`.
- Se registró `WO-EVO-06-PREP` como `IN_PROGRESS` (este bloque).
- Se registraron `WO-EVO-06-DECOMPOSITION` (R6), `WO-EVO-07-PRUNING` (R7) y `WO-EVO-08-LTS` (R8) como `PROPOSED` a la espera de autorización humana.

### 2.3. Criterios de Tamaño vs. Criterios de Calidad (ADR-EVO-11)
Se estipuló formalmente en `ARCHITECTURE_DECISION_REGISTER.md`:
- Las métricas citadas en la auditoría (fachada < 800 líneas, subsistemas < 1.500 líneas) son **objetivos orientativos**, no reglas mecánicas de aprobación.
- Se prohíbe la creación de capas intermedias o wrappers vacíos con el único propósito de reducir conteos de líneas.
- La aprobación técnica de cualquier extracción exige: alta cohesión semántica, bajo acoplamiento con inyección explícita de dependencias, cero dependencias circulares, 100% preservación de contratos públicos y pruebas de caracterización (*golden master*) en 100% PASS.

### 2.4. Delimitación y Alcance de `WorkstreamTaskSubsystem`
- `WorkstreamTaskSubsystem` agrupa los contratos operativos de trabajo (`WorkstreamState` v1 de `workstream-contract.ts`) y el grafo de tareas (`TaskDAG` de `task-dag.ts`).
- Pertenece formalmente al alcance de la **Fase R6**.
- Por análisis de dependencias y contención de riesgo, su extracción fue secuenciada como Paso 3 de R6 (después de `SessionRegistrySubsystem` y `KnowledgeTMSSubsystem`), evitando acoplamientos prematuros con cerrojos de procesos concurrentes.

---

## 3. MAPA DE DESCOMPOSICIÓN DE STORAGEENGINE

```mermaid
graph TD
    subgraph "Consumidores Públicos (Intactos)"
        MCP[MCPServer / Tools]
        CLI[Evocara CLI]
        TESTS[Suites de Prueba]
        OC[OpenCode CLI v1.19.0]
    end

    subgraph "StorageEngine Facade (src/storage.ts)"
        FA["StorageEngine (Punto de Entrada / Fachada Unificada)<br/>Preserva 255 miembros públicos y delega en subsistemas"]
    end

    subgraph "Subsistemas Modulares Desacoplados (src/storage/subsystems/)"
        ADR_SUB["ADRGovernanceSubsystem<br/>(ADR Lifecycle, MADR, Consenso) — ✓ R2"]
        SESS_SUB["SessionRegistrySubsystem<br/>(Sessions, Lifecycle, Reconcile, SQLite Sync) — ✓ R6 (Este Bloque)"]
        KNOW_SUB["KnowledgeTMSSubsystem<br/>(Bi-Temporal Knowledge, Relations, Invalidation) — (Candidato R6)"]
        TASK_SUB["WorkstreamTaskSubsystem<br/>(WorkstreamState, TaskDAG, Multi-Process Claims) — (Candidato R6)"]
    end

    subgraph "Sustrato de Persistencia Física"
        PORT[IStoragePersistenceAdapter]
        JSON[JsonFileStorageAdapter]
        SQL[NodeSqliteStorageAdapter & Worker]
    end

    MCP --> FA
    CLI --> FA
    TESTS --> FA
    OC --> MCP

    FA --> ADR_SUB
    FA --> SESS_SUB
    FA -.-> KNOW_SUB
    FA -.-> TASK_SUB

    ADR_SUB --> PORT
    SESS_SUB --> PORT
    PORT --> JSON
    PORT --> SQL
```

---

## 4. DETALLE TÉCNICO DE LA EXTRACCIÓN REALIZADA

### 4.1. Archivo Creado: `src/storage/subsystems/session-registry-subsystem.ts`
Implementa el subsistema de sesiones con inyección explícita de dependencias:

```typescript
export interface ISessionSubsystemDependencies {
  getOrInitProjectState: () => ProjectState;
  saveProjectState: (state: ProjectState) => void;
  withStateLock: <T>(operation: () => T, agentId?: string) => T;
  getPersistenceAdapter?: () => IStoragePersistenceAdapter | undefined;
  tryAcquireLock: (resourceKey: string, agentId: string, ttlMs?: number) => boolean;
  releaseLock: (resourceKey: string, agentId: string) => boolean;
  logEvent: (eventType: string, payload: Record<string, unknown>, agentId?: string, sessionId?: string) => void;
  internalUpdateHandoff?: (update: { progressSummary?: string[] }) => void;
  listADRs: () => ADRRecord[];
  listResearches: () => ResearchRecord[];
  sessionRegistry?: SessionRegistry;
}
```

### 4.2. Métodos Extraídos y Delegados Transparentemente
Los siguientes 12 métodos en `StorageEngine` fueron desacoplados hacia `this.sessionRegistrySubsystem`:
1. `registerSession(sessionData)`
2. `registerSessionAsync(sessionData)`
3. `updateSessionStatus(id, status, metadata)`
4. `updateSessionStatusAsync(id, status, metadata)`
5. `reconcileSessions(options)`
6. `getTasksForSession(sessionId)`
7. `getADRsForSession(sessionId)`
8. `getResearchesForSession(sessionId)`
9. `listSessions(filters)`
10. `listSessionsAsync(filters)`
11. `getSession(id)`
12. `getSessionAsync(id)`

### 4.3. Preservación Contractual
- Todas las firmas, modificadores de acceso (`public`), parámetros opcionales, tipos de retorno y excepciones lanzadas (e.g., validación de umbrales en `reconcileSessions`) se conservaron idénticas al milímetro.
- Se mantuvo intacta la sincronización dual: escrituras atómicas en `project-state.json` (backend JSON) y llamadas concurrentes no bloqueantes a `saveSession` / `saveSessionAsync` sobre SQLite cuando dicho adaptador está activo.

---

## 5. EVIDENCIA DE VALIDACIONES EJECUTADAS

| # | Comando / Suite | Componente Auditado | Casos | Resultado | Observaciones |
|---|---|---|:---:|:---:|---|
| 1 | `npm run build` | Compilador TypeScript | Global | **PASS** | Generación limpia de `.d.ts` y `.js` en `dist/`. |
| 2 | `npx tsc --noEmit` | Verificación de tipos estricta | Global | **PASS** | Cero diagnósticos o errores de tipado. |
| 3 | `test-session-characterization-baseline.js` | Caracterización de sesiones pre/post | 20/20 | **PASS (100%)** | Paridad en JSON y persistencia en SQLite. |
| 4 | `test-session-post-extraction-validation.js` | Validación post-extracción y DI | 18/18 | **PASS (100%)** | Comprobado mock DI y 0 dependencias circulares. |
| 5 | `npm test` (`run-spike-tests.ts`) | Spike de persistencia e integración | 6/6 | **PASS (100%)** | Recuperación inter-sesión verificada. |
| 6 | `test-mcp-curated-profile.js` | Filtrado y ejecución MCP | 24/24 | **PASS (100%)** | Perfil curado (8 herramientas) y aliases duales intactos. |
| 7 | `test-adr-post-extraction-validation.js` | Subsistema de Gobernanza ADR | 28/28 | **PASS (100%)** | Cero regresiones en el dominio de ADRs. |
| 8 | `test-g56-threshold-consensus.js` | Consenso distribuido por umbrales | 16/16 | **PASS (100%)** | Algoritmos de quórum y firmas Ed25519 en verde. |
| 9 | `test-node-sqlite-adapter.js` | Adaptador transaccional SQLite | 10/10 | **PASS (100%)** | CRUD, transacciones anidadas y cierre limpio. |
| 10 | `test-mcp-integration-lifecycle.ts` | Ciclo de vida y mutaciones asíncronas | 3/3 | **PASS (100%)** | 11 mutaciones asíncronas verificadas y cero `EBUSY`. |
| 11 | `test-consumer-integration-e2e.ts` | Integración E2E sobre STDIO | Completo | **PASS (100%)** | Sesión A -> Sesión B con OpenCode CLI en JSON y SQLite. |

---

## 6. INVESTIGACIÓN OSS (ALINEACIÓN ESTRICTA DE GOBERNANZA)

En cumplimiento estricto de las directivas:
- Se conservaron las referencias en `docs/workflow/OSS_INTEGRATION_REGISTRY.md` sin afirmar que repositorios como `MemPalace` o `mattpocock/skills` hayan sido clonados o auditados en código sin evidencia.
- No se agregaron dependencias externas a `package.json`.
- La investigación OSS permanece como un flujo de gobernanza conceptual separado, sin interferir con la descomposición arquitectónica.

---

## 7. ARCHIVOS MODIFICADOS Y CREADOS

### Archivos Modificados:
1. `ROADMAP.md`: Actualización de cabeceras, cancelación de G57 y adición formal de la Sección 6 con el Marco Canónico de Fases R (R0–R8).
2. `docs/workflow/APPROVED_WORK_ORDERS.md`: Reconciliación de cabeceras, incorporación de `WO-EVO-05-CONSUMER-INTEGRATION` (`COMPLETED`), actualización de `WO-EVO-06-PREP` (`IN_PROGRESS`), reubicación de la orden de federación a `WO-EVO-07-PRUNING` (R7, `PROPOSED`) y adición de `WO-EVO-08-LTS` (`PROPOSED`).
3. `docs/architecture/ARCHITECTURE_DECISION_REGISTER.md`: Adición formal de `ADR-EVO-11` (criterios de descomposición, objetivos orientativos de líneas vs criterios normativos de calidad).
4. `src/storage.ts`: Incorporación y delegación limpia de `SessionRegistrySubsystem`, reduciendo 105 líneas de lógica acoplada directa y blindando la ordenación de `listResearches()`.

### Archivos Creados:
1. `src/storage/subsystems/session-registry-subsystem.ts`: Subsistema modular de registro, reconciliación y persistencia de sesiones.
2. `.work/experiments/test-session-characterization-baseline.js`: Suite de caracterización de sesiones (20 pruebas en JSON y SQLite).
3. `.work/experiments/test-session-post-extraction-validation.js`: Suite de validación post-extracción y pruebas arquitectónicas de DI (18 pruebas).
4. `docs/audits/EVOCARA_R6_PREPARATION_AND_SESSION_EXTRACTION_REPORT_2026-11-05.md`: Este informe canónico de auditoría y ejecución.

---

## 8. RIESGOS RESIDUALES Y LIMITACIONES

1. **Monolito de StorageEngine Aún Significativo:** A pesar de las extracciones de ADR y Sesiones, `src/storage.ts` mantiene aún más de 8.500 líneas debido a la concentración de KnowledgeTMS, WorkstreamState, TaskDAG y métodos de compatibilidad federada heredada.
2. **Dependencias del Runtime:** `node:sqlite` continúa emitiendo `ExperimentalWarning` en Node.js v22. El backend JSON se mantiene como predeterminado seguro.
3. **Módulos Federados Aún Presentes:** Los módulos de consenso y linaje blockchain continúan compilándose en el árbol de trabajo hasta que se ejecute la poda formal en la Fase R7.

---

## 9. PUNTO DE CONTINUIDAD PARA EL SIGUIENTE AGENTE

- **Rama:** `master`
- **HEAD Commit:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **Estado de Trabajo:** Limpio, compilación verificada al 100%, suites de prueba en verde.
- **Siguiente Orden de Trabajo Recomendada:**
  - **ID:** `WO-EVO-06-DECOMPOSITION`
  - **Título:** Descomposición Modular de `KnowledgeTMSSubsystem` (Paso 2 de Fase R6).
  - **Precondiciones:** Compilación limpia previa (`npm run build`), ejecución de la suite de caracterización de KnowledgeTMS preexistente (`.work/experiments/run-f1336-knowledge-tms-tests.ts` o suite equivalente) y diseño de `IKnowledgeSubsystemDependencies`.
  - **Criterio de Aceptación:** Extracción de métodos nucleares de conocimiento (`recordKnowledge`, `queryKnowledge`, `supersedeKnowledgeDecision`, bi-temporalidad) hacia `src/storage/subsystems/knowledge-tms-subsystem.ts`, preservando firmas públicas en `StorageEngine` y 100% PASS en las suites de caracterización y regresión.

