# WO-EVO-20 — AUDITORÍA INTEGRAL DE ALINEACIÓN ARQUITECTÓNICA, VISIÓN ORIGINAL Y DIRECCIÓN ESTRATÉGICA DE EVOCARA

**Fecha de Auditoría:** 2026-11-08  
**Autor:** Senior Software Architect, Principal Architect & Independent Technical Auditor  
**Workspace Canónico:** `C:\Evocara`  
**HEAD Local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`  
**Índice Git:** **100 entradas staged intactas preservadas** (0 modificaciones de código, 0 commits)  
**Principio Rector:** *La evidencia del repositorio tiene prioridad absoluta sobre las afirmaciones de los informes.*

---

## 1. Resumen Ejecutivo

La presente auditoría somete a evaluación crítica, exhaustiva e independiente el estado real del repositorio `Evocara`, contrastándolo contra su **Carta Fundacional (`00_PROJECT_CHARTER.md`)**, la línea base de arquitectura, el historial de Work Orders (WO-EVO-13 a WO-EVO-18) y el código fuente compilable en `src/` (43.393 LOC distribuidas en 69 archivos).

### Hallazgos Principales:
1. **Divergencia Crítica de Alcance (Invasión de Responsabilidades del Agente):**
   Evocara nació como una *capa de memoria estructurada, local-first y determinista*. Sin embargo, entre los hitos G50–G56 se incorporaron 16 gestores federados (6.628 LOC) que implementan orquestación multiagente, votación Ed25519, consenso bizantino y cadenas de bloques locales (`policy-lineage-ledger.ts`). Además, `StageEngine` (709 LOC) y `master-prompt.ts` (210 LOC) operan como un orquestador de ejecución en cascada de 12 fases, duplicando el rol de agentes como OpenCode.
2. **Duplicación de Estado y Conflicto SSOT (`project-state.json` vs `stage-state.json`):**
   Existen dos esquemas prácticamente idénticos persistidos en archivos separados. `StageEngine` instancia su propio `StorageEngine` secundario en runtime, provocando colisiones de I/O y potenciales condiciones de carrera.
3. **Discrepancia entre Arquitectura Declarada y Código Real de Recuperación:**
   Aunque ADR-EVO-03 declaró la adopción de `MiniSearch` como motor léxico primario, la función neurálgica `StorageEngine.queryKnowledgeItems` en modo JSON por defecto **no utiliza MiniSearch**, sino un escaneo lineal secuencial O(N) artesanal. Más grave aún: el filtro de aislamiento entre proyectos contiene **nombres de dominio de prueba cableados a fuego (*hardcoded*)** (`["orderservice", "billingservice", "inventoryhub"]`).
4. **Fuga en la Superficie MCP Curada:**
   En `src/mcp.ts`, el manejador `ListToolsRequestSchema` anuncia solo 8 herramientas curadas, pero `CallToolRequestSchema` carece de filtro de perfil, permitiendo que cualquier cliente LLM invoque cualquiera de las 88 herramientas internas.
5. **Inconsistencia Histórica WO-EVO-17 vs WO-EVO-18:**
   Se constató que el informe alojado externamente como `WO-EVO-17.txt` fue rotulado internamente como `WO-EVO-18` (Fase 4 OSS), mientras que la Work Order de robustez del núcleo (Fase 3) también fue numerada como `WO-EVO-18`. En el repositorio local no existe archivo `WO-EVO-17`, habiéndose registrado ambos bajo variantes de WO-EVO-18.
6. **Robustez de Persistencia Demostrada:**
   El núcleo de persistencia atómica (`robustAtomicWriteFileSync`) y el sistema de copias de seguridad de investigaciones (`BackupManager`) quedaron sólidamente verificados en WO-EVO-18 (18/18 tests PASS).

---

## 2. Dictamen de Alineación con la Visión Original

### **Dictamen Oficial:** `VISION_NOT_YET_ACHIEVED`

**Fundamentación Técnica:**  
Aunque Evocara ha resuelto con excelencia la persistencia durable a nivel de sistema de archivos (P1 y P2) y cuenta con un modelo epistémico potente (`KnowledgeTMS`), **la visión fundacional no está cumplida**. El producto presenta una sobrecarga arquitectónica de más de 15.300 líneas de código fuera de alcance (35% del codebase), su motor de búsqueda en modo predeterminado evade la librería adoptada y depende de dominios hardcodeados, la superficie MCP no protege eficazmente la ventana de contexto, y el recorrido end-to-end de 13 pasos no ha sido validado con un consumidor CLI real en producción.

---

## 3. Estado Real del Repositorio

| Parámetro | Valor Verificado en el Repositorio | Estado de Integridad |
|---|---|---|
| **Workspace Canónico** | `C:\Evocara` | Verificado y activo |
| **HEAD Local** | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | 3 commits por delante de origin |
| **Rama Activa** | `master` | Sincronización lineal |
| **Tags en Git** | `v0.3.0`, `v0.3.1`, `v0.4.0` | **`v1.0.0` NO existe como tag Git** |
| **Índice Git (Staging)** | **100 archivos preparados** | Intactos; preparados para commit de release |
| **Código Fuente (`src/`)** | 69 archivos TypeScript / **43.393 LOC** | Compila limpio (`tsc` exit 0) |
| **Dependencias de Producción** | `@modelcontextprotocol/sdk`, `minisearch`, `zod` | 3 paquetes herméticos en `package.json` |
| **Directorio `tests/`** | **INEXISTENTE en raíz** | Tests ubicados en `.work/experiments/` (untracked) |
| **Espacio `OSS/`** | `OSS_REGISTRY.md`, 4 evaluaciones, 1 reporte | `OSS/repositories/` vacío (0 clones locales) |
| **Fallback de Reversibilidad**| `C:\OpenMemory` | Intacto y preservado |

---

## 4. Comparación entre Visión Fundacional y Arquitectura Actual

| Principio | Objetivo Fundacional | Implementación Actual en Código | Veredicto | Desviación Identificada |
|---|---|---|:---:|---|
| **P1. Local-first** | Funcionamiento 100% offline sin servicios remotos obligatorios | JSON local y SQLite nativo en disco; transporte STDIO en MCP | **`ALIGNED`** | Ninguna en el núcleo; respeta la premisa local. |
| **P2. Coste Cero** | 0 dependencias de APIs comerciales o bases vectoriales de pago | BM25/MiniSearch en memoria; sin consumo de OpenAI/Anthropic embeddings | **`ALIGNED`** | Sin llamadas a APIs de pago para almacenamiento o consulta. |
| **P3. OSS First** | Investigar y reutilizar librerías maduras antes de codificar | `minisearch` adoptado formalmente; análisis de MemPalace, Mem0, Graphiti | **`PARTIALLY_ALIGNED`** | Se adoptó `minisearch` en ADR-03 pero `StorageEngine.queryKnowledgeItems` sigue usando BM25 manual inline. |
| **P4. Simplicidad Proporcional** | No introducir gestores o abstracciones sin necesidad justificada | 16 gestores federados (6.628 LOC), consensos Ed25519, ledger blockchain | **`MISALIGNED`** | Sobrediseño masivo (Hitos G50–G56) impropio de una capa de memoria local. |
| **P5. Independencia del Consumidor** | Sustrato neutral para múltiples agentes (Claude, Cline, Cursor, OpenCode) | `StageEngine` acoplado a fases de OpenCode; `master-prompt.ts` monolítico | **`PARTIALLY_ALIGNED`** | Adaptadores existen, pero el núcleo exporta gobernanza exclusiva de OpenCode. |
| **P6. Memoria Selectiva** | Almacenar conocimiento duradero; no historiales de chat ni ruido | Modelos `ResearchRecord` y `ADRRecord` estructurados con categorías | **`PARTIALLY_ALIGNED`** | Carece de filtro semántico automático para descartar verborrea antes de guardar. |
| **P7. Trazabilidad** | Autoría, fecha, procedencia y evidencia criptográfica | `KnowledgeItem.provenance` registra `agentId`, `sessionId`, `timestamp`, `evidence` | **`ALIGNED`** | Trazabilidad completa y metadatos persistentes. |
| **P8. Evolución Controlada** | No ampliar el alcance por entusiasmo técnico | Expansión a federación, orquestación de agentes y blockchain local | **`MISALIGNED`** | Evocara intentó absorber el rol del orquestador y la red distribuida. |
| **Lifecycle y TMS** | Gestión de contradicciones, supersedencia y obsolescencia | `KnowledgeTMS` y `KnowledgeTMSSubsystem` con bi-temporalidad (G30) | **`PARTIALLY_ALIGNED`** | Implementado con rigor lógico, pero hipertrofiado (3.215 LOC) y no filtra en búsqueda por defecto. |
| **Continuidad** | Reconstrucción ágil de contexto entre sesiones | `handoff.md`, checkpoints de sesión y `ScopedContextPackBuilder` | **`PARTIALLY_ALIGNED`** | Fragmentado entre `project-state.json` y `stage-state.json`. |
| **Aislamiento** | Prevención de contaminación cruzada entre proyectos | Aislamiento por carpeta `.openmemory/`; filtros en queries | **`PARTIALLY_ALIGNED`** | Filtro de queries contiene dominios hardcodeados en texto plano (`orderservice`, etc.). |
| **Mantenibilidad** | Arquitectura comprensible, testeable y modular | `src/storage.ts` (6.023 LOC), `src/mcp.ts` (4.065 LOC), `src/cli.ts` (3.000 LOC) | **`MISALIGNED`** | Ficheros monolíticos gigantescos con mezcla de capas y lógica inline. |

---

## 5. Evolución Arquitectónica y Cambios de Rumbo

```mermaid
graph TD
    A[OpenMemory v0.1-v0.3<br/>Memoria local simple JSON] --> B[G30-G35: TMS y Bi-temporalidad<br/>Formalización epistemológica]
    B --> C[G50-G56: Explosión de Complejidad<br/>16 Gestores Federados, Consenso Ed25519, Blockchain]
    C --> D[Fase R6-R7: Intento de Contención<br/>Extracción de Subsistemas y Lazy Loading]
    D --> E[WO-EVO-15: Auditoría de Alcance<br/>Propuesta de Poda ADR-14 a ADR-18]
    E --> F[WO-EVO-16 / 18: Endurecimiento Core<br/>Persistencia robusta y Backups probados]
    F --> G[Estado Actual: Núcleo Sólido pero<br/>Rodeado de 15.300 LOC de Grasa Federada]
```

### Hitos Determinantes de Desviación:
1. **Hitos G50 a G56 (La Deriva Federada):**  
   Se introdujo una visión distorsionada donde Evocara debía sincronizar múltiples workspaces independientes mediante algoritmos de tolerancia a fallos bizantinos, firmas criptográficas y ledgers de auditoría inmutables. Esta complejidad no responde a ninguna necesidad de un desarrollador en su máquina local.
2. **Fase R7 (Aislamiento Cosmético):**  
   ADR-EVO-12 introdujo `FederationSubsystem` con carga bajo demanda (*lazy loading*). Esto mejoró el tiempo de arranque en frío, pero **no eliminó la complejidad**: el código sigue en `src/`, expuesto en `StorageEngine`, cableado en MCP y aumentando la superficie de ataque y mantenimiento.
3. **Persistencia Paralela de OpenCode (`StageEngine`):**  
   Para dar soporte a OpenCode, en lugar de consumir la memoria de Evocara a través de su API pública, se construyó un motor de estados paralelo (`stage-state.json`) que duplica a `project-state.json`.

---

## 6. Matriz de Clasificación de Módulos (69 Archivos en `src/`)

Se clasificaron exhaustivamente los 69 archivos de `src/`:

| Clasificación | Cantidad | LOC Estimadas | % del Código | Descripción |
|---|:---:|:---:|:---:|---|
| **`CORE`** | 26 | ~22.500 | 51,8 % | Persistencia atómica, TMS, ADRs, tareas, MCP básico, contexto |
| **`ADAPTER`** | 8 | ~1.550 | 3,6 % | Adaptadores de clientes (Claude, Cline, OpenCode, Antigravity) |
| **`OPTIONAL`** | 7 | ~1.800 | 4,1 % | Persistencia opt-in SQLite (`node:sqlite`), migraciones, health |
| **`EXPERIMENTAL`** | 1 | ~180 | 0,4 % | Adaptador semántico vectorial local |
| **`REMOVE`** | **26** | **~15.300** | **35,3 %** | 16 gestores federados, StageEngine, master-prompt, blockchain |
| **`UNRESOLVED`** | 1 | ~2.055 | 4,7 % | `workstream-contract.ts` (monolito de 2.055 LOC que requiere partición) |
| **TOTAL** | **69** | **43.393** | **100 %** | |

### Detalle de los 26 Módulos Clasificados como `REMOVE`:
1. `src/stage-engine.ts` (709 LOC) — Duplicación SSOT y orquestación externa.
2. `src/master-prompt.ts` (210 LOC) — Definición de fases de OpenCode ajena a memoria.
3. `src/storage/core/policy-governance.ts` (339 LOC) — Gobernanza federada.
4. `src/storage/core/telemetry-federation.ts` (395 LOC) — Telemetría federada distribuida.
5. `src/storage/domains/adaptive-workflow-controller.ts` (374 LOC) — Control de workflow de agente.
6. `src/storage/domains/agent-resilience-telemetry.ts` (159 LOC) — Telemetría redundante.
7. `src/storage/domains/contract-dependency-analyzer.ts` (990 LOC) — Análisis de contratos federados.
8. `src/storage/domains/federated-agent-orchestrator.ts` (579 LOC) — Orquestación multiagente.
9. `src/storage/domains/federated-bottleneck-analyzer.ts` (375 LOC) — Análisis de cuellos de botella externos.
10. `src/storage/domains/federated-capability-registry.ts` (8 LOC) — Stub vacío sin funcionalidad.
11. `src/storage/domains/federated-consensus.ts` (320 LOC) — Consenso distribuido Ed25519.
12. `src/storage/domains/federated-continuity-synthesizer.ts` (347 LOC) — Síntesis entre workspaces.
13. `src/storage/domains/federated-policy-promotion.ts` (392 LOC) — Promoción corporativa de políticas.
14. `src/storage/domains/federated-semantic-index.ts` (213 LOC) — Índice semántico distribuido.
15. `src/storage/domains/federated-threshold-consensus.ts` (453 LOC) — Votación bizantina.
16. `src/storage/domains/federated-workflow-dag.ts` (239 LOC) — DAGs federados.
17. `src/storage/domains/git-hooks-manager.ts` (290 LOC) — Inyección invasiva de git hooks en host.
18. `src/storage/domains/governed-conflict-resolution.ts` (179 LOC) — Votación de conflictos.
19. `src/storage/domains/organizational-policy-synthesizer.ts` (382 LOC) — Políticas empresariales.
20. `src/storage/domains/policy-drift-auditor.ts` (278 LOC) — Auditoría de drift regulatorio.
21. `src/storage/domains/policy-lineage-ledger.ts` (396 LOC) — Blockchain local con bloques SHA-256.
22. `src/storage/domains/sandbox-migration-executor.ts` (448 LOC) — Ejecutor de migración en sandboxes.
23. `src/storage/domains/workspace-federation.ts` (1.123 LOC) — Red de federación de repositorios.
24. `src/storage/subsystems/federation-subsystem.ts` (211 LOC) — Fachada agregadora de federación.
25. *Herramientas MCP Federadas en `src/mcp.ts`* (~2.200 LOC asociadas).
26. *Comandos CLI Federados en `src/cli.ts`* (~1.700 LOC asociadas).

---

## 7. Evaluación del Núcleo de Memoria

### 7.1. Captura
- **Estado Actual:** Manual y semi-estructurada vía `saveResearch` o tool `openmemory_record_knowledge`.
- **Fortalezas:** Sanitización de prompt injection (`memory-sanitizer.ts`), esquematización Zod en MCP, procedencia obligatoria.
- **Debilidades:** No existe política de poda pre-ingesta; un agente puede almacenar cadenas de texto gigantescas o irrelevantes saturando el almacenamiento JSON.

### 7.2. Persistencia
- **Estado Actual:** JSON por defecto, SQLite nativo optativo (`node:sqlite`).
- **Fortalezas:** Cierre exitoso de `DEBT-PER-01` en WO-EVO-18. `robustAtomicWriteFileSync` garantiza sincronización física con `fsync`, tolerancia a contienda de Windows (25 reintentos) y purga de temporales `.tmp`.
- **Debilidades:** El adaptador de backup (`BackupManager`) solo respalda `researches/*.json`, omitiendo ítems guardados individualmente en `knowledge/*.json` (`DEBT-BKUP-02`).

### 7.3. Recuperación
- **Estado Actual:** Fracturado y contradictorio.
- **Hallazgo Crítico:** `StorageEngine.queryKnowledgeItems` **ignora `MiniSearch`** en modo JSON y ejecuta un bucle lineal sobre todos los archivos leídos de disco.
- **Vulnerabilidad de Aislamiento:** En `src/storage.ts` (línea 3068 y 3224), el código contiene:
  ```typescript
  const knownDomains = ["orderservice", "billingservice", "inventoryhub"];
  ```
  Esto significa que el filtrado de proyectos no es dinámico ni seguro: depende de que el proyecto se llame literalmente como uno de los tres nombres de prueba sintéticos del benchmark G25. En cualquier proyecto real, este filtro queda inoperante.

### 7.4. Lifecycle y TMS
- **Estado Actual:** Truth Maintenance System con modelado bi-temporal (`validFrom`/`validUntil`), estados epistémicos y relaciones (`SUPERSEDES`, `CONTRADICTS`).
- **Evaluación:** Lógicamente impecable pero sobredimensionado en líneas de código (1.637 LOC en `knowledge-tms.ts` + 1.578 LOC en `knowledge-tms-subsystem.ts`). Además, las consultas de búsqueda estándar no excluyen por defecto los ítems en estado `SUPERSEDED`, devolviendo información obsoleta a menos que el agente consulte explícitamente el TMS.

### 7.5. Continuidad
- **Estado Actual:** Dividido entre `handoff.md`, `SessionRegistry` y `StageEngine`.
- **Evaluación:** `handoff.md` es un patrón excelente, legible por humanos y agentes. Sin embargo, la persistencia dual en `stage-state.json` genera divergencias sobre cuál es la fase activa del proyecto.

---

## 8. Simplificación y Registro Priorizado de Deuda Técnica

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PIRÁMIDE DE DEUDA TÉCNICA DE EVOCARA                     │
│                                                                             │
│   [ BLOCKER ]  DEBT-SSOT-01 (Duplicación project-state vs stage-state)       │
│   [ CRITICAL ] DEBT-MCP-01 (Bypass de perfil curado en CallTool)            │
│   [ CRITICAL ] DEBT-RET-02 (Bypass de MiniSearch y dominios hardcodeados)   │
│   [ HIGH ]     DEBT-FED-01 (15.300 LOC de dispersión federada a podar)      │
│   [ HIGH ]     DEBT-TMS-01 (Duplicación TMS y no exclusión de obsoletos)    │
│   [ MEDIUM ]   DEBT-BKUP-02 (Omisión de knowledge/*.json en BackupManager)  │
│   [ MEDIUM ]   DEBT-TST-01 (Directorio tests/ ausente; scripts untracked)   │
│   [ LOW ]      DEBT-SEC-01 (11 advertencias de auditoría npm en devDeps)    │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Tabla de Deuda Técnica Priorizada:

| ID | Severidad | Componentes Afectados | Impacto Técnico | Coste de Corrección | Recomendación Inmediata |
|---|:---:|---|---|:---:|---|
| **`DEBT-SSOT-01`** | **`BLOCKER`** | `src/stage-engine.ts`, `src/storage.ts` | Doble instancia de `StorageEngine`, carreras en disco y estado bifurcado | Medio (2 días) | Desmantelar `StageEngine`, consolidar SSOT en `project-state.json` (ADR-EVO-15). |
| **`DEBT-MCP-01`** | **`CRITICAL`** | `src/mcp.ts` | Desborde de ventana de contexto; LLMs invocan herramientas federadas no anunciadas | Bajo (0.5 días) | Añadir validación estricta de perfil en `CallToolRequestSchema` (ADR-EVO-16). |
| **`DEBT-RET-02`** | **`CRITICAL`** | `src/storage.ts` (L3068, L3224) | Rendimiento O(N) lento en JSON; fuga cross-project en repositorios no-demo | Medio (1.5 días) | Conectar `MiniSearch` en `queryKnowledgeItems` y derivar aislamiento del path real. |
| **`DEBT-FED-01`** | **`HIGH`** | 16 gestores en `src/storage/domains/` | 15.300 LOC de código muerto aumentan superficie de bug y coste de mantenimiento | Medio (2 días) | Poda física y desincorporación formal conforme a ADR-EVO-14. |
| **`DEBT-TMS-01`** | **`HIGH`** | `knowledge-tms.ts`, `subsystems/` | 3.215 LOC duplicadas; recuperación de memorias obsoletas por defecto | Medio (1.5 días) | Unificar subsistema y filtrar por defecto ítems sustituidos (`lifecycleState != SUPERSEDED`). |
| **`DEBT-BKUP-02`**| **`MEDIUM`** | `src/storage/domains/backup-manager.ts` | Pérdida de ítems standalone en `knowledge/*.json` durante restauraciones | Bajo (0.5 días) | Extender `BackupManager` para incluir `knowledge/*.json`. |
| **`DEBT-TST-01`** | **`MEDIUM`** | Raíz del proyecto, `.gitignore` | Repositorio clonado carece de tests rastreados; `npm test` frágil para OSS | Bajo (1 día) | Crear `tests/` canónico y migrar suites estables desde `.work/experiments/`. |
| **`DEBT-SEC-01`** | **`LOW`** | `package.json`, `package-lock.json` | 11 advertencias en `npm audit` en paquetes de tooling secundario | Mínimo (0.5 días)| Actualizar overrides en devDependencies sin alterar runtime bundle. |

---

## 9. Evaluación de la Investigación Open Source (OSS)

Se auditó el contenido del directorio `OSS/` y el archivo canónico `OSS/OSS_REGISTRY.md`:

1. **MemPalace (`KEEP_AS_REFERENCE`):**
   - *Evaluación:* Aporta la metáfora espacial del Método de Loci (Wings/Drawers). Se rechazó acertadamente su adopción directa debido a su dependencia pesada de Python y ChromaDB (500 MB+).
2. **Mem0 (`REJECT`):**
   - *Evaluación:* Se determinó correctamente que Mem0 basa su pipeline en llamadas continuas a APIs propietarias de LLMs y bases vectoriales en la nube, violando los principios P1 y P2 de Evocara.
3. **Graphiti (`ADAPT_PATTERN`):**
   - *Evaluación:* Se adaptó el concepto de grafos bi-temporales e invalidación de aristas contradictorias dentro de `KnowledgeTMS`. Se rechazó la dependencia del servidor Neo4j/FalkorDB.
4. **MiniSearch (`ADOPT`):**
   - *Evaluación:* Licencia MIT, 0 dependencias nativas, excelente en benchmarks de memoria (p50: 0.52 ms). Sin embargo, como se evidenció en la Auditoría 3, **su adopción en el código de producción está incompleta**.
5. **SQLite FTS5 (`ADOPT`):**
   - *Evaluación:* Líder en latencia (p50: 0.35 ms) sin dependencias externas gracias a `node:sqlite`. Adoptado para modo SQLite.

*Conclusión OSS:* La investigación documental fue de alto nivel, pero existió una brecha entre la evaluación teórica y la integración física de MiniSearch en el flujo principal de `StorageEngine`.

---

## 10. Validación Real del Producto

### 10.1. Arneses de Protocolo vs Consumidores Reales
- **Realidad Comprobada:** Las pruebas existentes (`test-consumer-integration-e2e.ts`, `test-wo18-persistence-backup.ts`, etc.) utilizan el SDK de TypeScript `@modelcontextprotocol/sdk/client` simulando llamadas programáticas a través de STDIO.
- **Brecha:** No existe evidencia reproducible en el repositorio de una prueba longitudinal ejecutada directamente por el binario interactivo de OpenCode, Claude Code o Cursor en un entorno de desarrollo real de varios días.

### 10.2. Evaluación del Escenario Fundacional Obligatorio (13 Pasos)

| Paso del Escenario | Capacidad en Código | Verificado en Test de Protocolo | Verificado con Agente Real | Estado |
|---|:---:|:---:|:---:|:---:|
| 1. Crear un proyecto | `StorageEngine.ensureStorageStructure` | Sí (`test-consumer-integration-e2e.ts`) | No documentado | `VERIFIED_BY_HARNESS` |
| 2. Registrar una decisión importante | `StorageEngine.saveADR` / `save_adr` | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 3. Registrar un requisito | `StorageEngine.saveResearch` (tag: requirement) | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 4. Registrar un hecho con procedencia | `KnowledgeItem.provenance` | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 5. Cerrar la sesión | `SessionRegistry.closeSession` | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 6. Reiniciar el agente o proceso | Recarga desde disco JSON | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 7. Recuperar conocimiento relevante | `queryKnowledgeItems` / `query_knowledge` | Sí (pero usando BM25 artesanal) | No documentado | `PARTIAL_BY_HARNESS` |
| 8. Actualizar una decisión | `ADRGovernance.supersedeADR` | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 9. Reconocer decisión anterior como sustituida | `KnowledgeTMS.analyzeTMS` | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 10. Evitar recuperar obsoletos como vigentes | Filtrado por lifecycle | **No por defecto en query simple** | No documentado | **`FAILED_IN_CODE`** |
| 11. Generar un context pack pertinente | `ScopedContextPackBuilder` | Sí | No documentado | `VERIFIED_BY_HARNESS` |
| 12. Evitar mezclar de otro proyecto | Contención en `.openmemory` | Sí (en disco; roto en queries no-demo) | No documentado | **`PARTIAL_IN_CODE`** |
| 13. Continuar trabajando sin repetir | Lectura de `handoff.md` | Sí | No documentado | `VERIFIED_BY_HARNESS` |

---

## 11. Estado del Release v1.0.0 LTS

- **Artefactos en Staging:** Exactamente 100 archivos staged preparados en el índice de Git.
- **Tarball Generado:** `evocara-1.0.0.tgz` (621.349 bytes, SHA-256: `370bcff0e934...`).
- **SBOM CycloneDX:** Presente y conforme (42.342 bytes).
- **Manifiesto SLSA:** Presente y conforme (3.031 bytes).
- **Veredicto de Publicación:** **`RELEASE_PREPARED_BUT_NOT_PUBLISHED`**.
  - No se ha realizado `git commit` formal de release.
  - No se ha creado el tag `v1.0.0` en Git.
  - No se ha realizado `git push origin master`.
  - No se ha publicado en `npm` (`npm publish`).
  - No se ha generado GitHub Release.

---

## 12. Evaluación Estratégica: Qué Mantener, Corregir, Eliminar o Replantear

### A. MANTENER (Núcleo Esencial)
1. **Primitiva Atómica [`robustAtomicWriteFileSync`](file:///C:/Evocara/src/storage/core/persistence-engine.ts#L56):** Es la garantía de oro para persistencia local-first en Windows y POSIX sin dependencias externas.
2. **Sistema de Backups Transaccionales (`BackupManager`):** Motor de pre-vuelo criptográfico con SHA-256, tamper detection y rollback en dos fases.
3. **Protocolo Handoff (`handoff.md` / `HandoffContinuity`):** Mecanismo simple, legible por humanos y extremadamente eficaz para continuidad de sesiones.
4. **Gobierno de Decisiones de Arquitectura (`ADRGovernance`):** Gestión de MADRs con historial inmutable.
5. **Memory Sanitizer (`memory-sanitizer.ts`):** Barrera de seguridad esencial contra prompt injection en memorias no confiables.
6. **Adaptador SQLite Local (`NodeSqliteStorageAdapter`):** Excelente alternativa opt-in de cero dependencias para proyectos que escalen.

### B. CORREGIR (Intención Correcta, Implementación Deficiente)
1. **Motor de Búsqueda en `StorageEngine.queryKnowledgeItems`:** Conectar obligatoriamente `MiniSearchAdapter` en memoria para modo JSON; eliminar el bucle manual O(N) y **eliminar los nombres de dominio hardcodeados** (`orderservice`, etc.).
2. **Gating de Seguridad en `src/mcp.ts`:** En `CallToolRequestSchema`, validar inmediatamente `if (profile === "curated" && !CURATED_MCP_TOOL_NAMES.includes(name)) throw new Error(...)`.
3. **Filtro de Supresión de Obsoletos:** En las consultas de memoria, excluir por defecto aquellos ítems marcados como `SUPERSEDED` o `DEPRECATED` en el TMS.
4. **Cobertura de Backup en `BackupManager`:** Incluir `knowledge/*.json` además de `researches/*.json`.
5. **Estructura de Tests:** Mover suites estables desde `.work/experiments/` a una carpeta canónica rastreada `tests/`.

### C. ELIMINAR (Complejidad Injustificada que Distrae del Propósito)
1. **Los 16 Gestores Federados de `src/storage/domains/` (~6.628 LOC):** Desincorporar definitivamente conforme a `ADR-EVO-14`.
2. **`FederationSubsystem` (`src/storage/subsystems/federation-subsystem.ts`):** Retirar la fachada lazy.
3. **`src/stage-engine.ts` (709 LOC):** Desmantelar y consolidar en `project-state.json` conforme a `ADR-EVO-15`.
4. **`src/master-prompt.ts` (210 LOC):** Eliminar del núcleo de Evocara (debe residir en OpenCode).
5. **`git-hooks-manager.ts` (290 LOC):** Eliminar gestión automática invasiva de git hooks.
6. **`policy-lineage-ledger.ts` (396 LOC):** Eliminar blockchain local innecesaria.
7. **Herramientas MCP y Comandos CLI Federados (~3.900 LOC):** Retirar herramientas no curadas de consenso, votación y federación.

### D. REPLANTEAR (Cambiar de Posición Arquitectónica)
1. **`workstream-contract.ts` (2.055 LOC):** Actualmente es un monolito inmanejable. Debe replantearse como un validador ligero de esquemas de tareas y dependencias DAG, delegando el estado a `project-state.json`.
2. **`KnowledgeTMSSubsystem` (1.578 LOC):** Fusionar el wrapper de I/O con la lógica de dominio de `knowledge-tms.ts`, eliminando la duplicación estructural.

---

## 13. Cumplimiento de los 5 Pilares Fundacionales

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ESTADO DE LOS 5 PILARES FUNDACIONALES                    │
│                                                                             │
│  [PILAR 1] Captura Selectiva                  ──► [ PARCIALMENTE CUMPLIDO ] │
│  [PILAR 2] Memoria Persistente y Confiable    ──► [ CUMPLIDO AL 100% ]      │
│  [PILAR 3] Recuperación Contextual Explicable ──► [ PARCIALMENTE CUMPLIDO ] │
│  [PILAR 4] Mantenimiento del Conocimiento     ──► [ SUSTANCIALMENTE CUMPL. ]│
│  [PILAR 5] Continuidad e Interoperabilidad    ──► [ PARCIALMENTE CUMPLIDO ] │
└─────────────────────────────────────────────────────────────────────────────┘
```

1. **Captura Selectiva:** Requiere un mecanismo de filtro de relevancia semántica para rechazar ruido conversacional antes de persistir.
2. **Memoria Persistente y Confiable:** Plenamente alcanzada tras WO-EVO-18 (`robustAtomicWriteFileSync` y `BackupManager` transaccional).
3. **Recuperación Contextual:** Latencias y explicabilidad demostradas, pero requiere corregir la integración de MiniSearch y eliminar dominios hardcodeados.
4. **Mantenimiento del Conocimiento:** TMS y bi-temporalidad operativos; falta auto-supresión de ítems sustituidos en búsquedas generales.
5. **Continuidad e Interoperabilidad:** MCP funcional sobre STDIO, pero requiere resolver el conflicto SSOT y probar con agentes reales.

---

## 14. Roadmap Estratégico Recomendado

```mermaid
flowchart TD
    W20[WO-EVO-20: Auditoría Integral<br/>ESTADO ACTUAL] --> W21[WO-EVO-21: Racionalización Arquitectónica y Poda<br/>PRIORIDAD MÁXIMA]
    W21 --> W22[WO-EVO-22: Unificación de Búsqueda y MCP Gating<br/>MiniSearch Real + Filtro Curado]
    W22 --> W23[WO-EVO-23: Validación End-to-End con Agente Real<br/>Prueba Longitudinal 13 Pasos]
    W23 --> W24[WO-EVO-24: Release Formal v1.0.0 LTS<br/>Commit, Tag y Publicación npm]
```

### Detalle de Fases de la Hoja de Ruta:
- **Prioridad 1 (Inmediata) — `WO-EVO-21: Poda de Federación y Unificación SSOT` (Fase 2.1 Formal):**
  - Firma y aprobación formal de `ADR-EVO-14` y `ADR-EVO-15`.
  - Extracción física de 15.300 LOC (16 gestores federados, `StageEngine`, `master-prompt.ts`).
  - Consolidación de `project-state.json` como Fuente Única de Verdad.
- **Prioridad 2 — `WO-EVO-22: Corrección del Motor de Recuperación y Blindaje MCP`:**
  - Sustitución del escaneo O(N) por `MiniSearch` en modo JSON; eliminación de dominios hardcodeados.
  - Blindaje estricto de `CallToolRequestSchema` en perfil curado.
- **Prioridad 3 — `WO-EVO-23: Validación Real del Escenario Fundacional (13 Pasos)`:**
  - Ejecución del ciclo de 13 pasos con OpenCode CLI y Claude Code interactivo.
- **Prioridad 4 — `WO-EVO-24: Publicación Formal del Release v1.0.0 LTS`:**
  - Commit oficial, tag `v1.0.0`, push a `origin/master` y publicación en registro npm.

---

## 15. Propuesta Formal de Siguiente Work Order

### **`WO-EVO-21 — RACIONALIZACIÓN ARQUITECTÓNICA, UNIFICACIÓN SSOT Y PODA DE SUBSISTEMAS NO CANÓNICOS`**

- **Objetivo:** Ejecutar la simplificación postergada desde WO-EVO-15, eliminando 15.300 líneas de código fuera de alcance para devolver a Evocara a su perímetro fundacional.
- **Acciones Concretas:**
  1. Formalizar aprobación de `ADR-EVO-14` y `ADR-EVO-15`.
  2. Eliminar físicamente los 16 gestores de `src/storage/domains/` y `FederationSubsystem`.
  3. Desmantelar `src/stage-engine.ts` y `src/master-prompt.ts`.
  4. Retirar getters federados de `src/storage.ts` y herramientas federadas de `src/mcp.ts`.
  5. Consolidar la persistencia de estado exclusivamente en `.openmemory/project-state.json`.
  6. Verificar que la compilación TypeScript (`tsc`) se mantiene en 0 errores y el bundle se reduce en más del 30 %.

---

## 16. Decisiones que Requieren Aprobación Humana

Las siguientes decisiones son irreversibles y requieren autorización explícita:

1. **Aprobación de `ADR-EVO-14`:** Autorización para eliminar físicamente del repositorio los 16 gestores federados (6.628 LOC).
2. **Aprobación de `ADR-EVO-15`:** Autorización para desmantelar `StageEngine` y retirar `stage-state.json`.
3. **Retirada de Contratos de Exportación:** Eliminar `./stage-engine` y `./master-prompt` de `package.json#exports`.
4. **Ejecución del Release v1.0.0:** Autorización para realizar `git commit`, `git tag v1.0.0`, `git push` y `npm publish`.

---

## 17. Limitaciones de la Auditoría

- La auditoría se ejecutó en modalidad de solo lectura sobre el código fuente de producción, preservando intacto el staging de Git.
- No se levantaron procesos interactivos con clientes comerciales de LLMs para evitar consumo de tokens de pago externos.
- La evaluación de rendimiento se basó en los benchmarks de 500 documentos ya existentes y el análisis de complejidad algorítmica del código fuente.

