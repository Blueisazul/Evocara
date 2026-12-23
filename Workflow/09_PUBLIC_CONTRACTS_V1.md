# CONTRATOS PÚBLICOS Y ESPECIFICACIÓN DE ESTABILIDAD v1.0.0 LTS
## Evocara Framework — Congelación Normativa de Interfaces y Garantías de Integración

---

### 1. Identidad y Propósito de Evocara v1.0.0 LTS

**Evocara** es una capa de memoria persistente, local-first, estructurada, bitemporal, selectiva, segura y auditable para agentes de desarrollo e inteligencia artificial.

- **Paquete:** `evocara`
- **Versión Normativa:** `1.0.0`
- **Licencia:** MIT
- **Entorno de Ejecución:** Node.js `>= 18.0.0` (Probado en LTS v20 y v24 en Win32, Linux y macOS).
- **Tipado:** TypeScript `5.x` con definiciones canónicas completas (`.d.ts`).
- **Principios Inviolables:**
  1. *Local-First:* Cero dependencias obligatorias de servicios cloud o APIs comerciales.
  2. *Fuente Única de Verdad (SSOT):* `.openmemory/project-state.json`.
  3. *Persistencia Fiable:* Escritura atómica con `fsync` y reintentos ante bloqueos (`EBUSY`/`EPERM`).
  4. *Independencia de Consumidores:* Adaptadores desacoplados sin subordinación al núcleo.
  5. *Búsqueda Determinista:* Motor léxico OSS `MiniSearch` integrado en memoria con soporte de acentos y tolerancia tipográfica.

---

### 2. Contrato de Paquete y Subpath Exports

Evocara declara formalmente **10 subpath exports** en [`package.json`](file:///C:/Evocara/package.json). Todos ellos disponen de implementación JavaScript y definiciones `.d.ts`:

| Subpath Export | Target JS Runtime | Target Declaración `.d.ts` | Estado SemVer | Símbolos Garantizados en API Pública |
|---|---|---|:---:|---|
| **`.`** (Root) | `./dist/index.js` | `./dist/index.d.ts` | **STABLE** | `StorageEngine`, `StageEngine`, `createMCPServer`, `closeMCPServer`, `MasterPromptEngine` |
| **`./storage`** | `./dist/storage.js` | `./dist/storage.d.ts` | **STABLE** | `StorageEngine`, interfaces de tipos (`ADRRecord`, `ResearchRecord`, `KnowledgeItem`), path security |
| **`./stage-engine`** | `./dist/stage-engine.js` | `./dist/stage-engine.d.ts` | **STABLE** | `StageEngine` (adaptador DI para OpenCode) |
| **`./master-prompt`**| `./dist/master-prompt.js`| `./dist/master-prompt.d.ts`| **STABLE** | `loadMasterPromptMarkdown`, `PHASE_DEFINITIONS`, `MASTER_PHASE_ORDER` |
| **`./installer`** | `./dist/installer.js` | `./dist/installer.d.ts` | **STABLE** | `installOpenMemory`, `installEvocara`, `uninstallEvocara`, `initEvocaraInteractive` |
| **`./plugin`** | `./dist/plugin.js` | `./dist/plugin.d.ts` | **STABLE** | `OpenMemoryPlugin`, export por defecto para harnesses |
| **`./mcp`** | `./dist/mcp.js` | `./dist/mcp.d.ts` | **STABLE** | `createMCPServer`, `closeMCPServer`, `CURATED_MCP_TOOLS`, `EVOCARA_CURATED_MCP_TOOLS` |
| **`./cli`** | `./dist/cli.js` | `./dist/cli.d.ts` | **STABLE** | Punto de entrada CLI para binarios `evocara` y `openmemory` |
| **`./package.json`** | `./package.json` | — | **STABLE** | Metadatos y resolución estándar |
| **`./adapters`** | `./dist/adapters/index.js` | `./dist/adapters/index.d.ts` | **STABLE** | `createAgentAdapter`, `OpenCodeAdapter`, `ClaudeCodeAdapter`, `ClineAdapter`, `AntigravityAdapter` |

---

### 3. Catálogo Canónico del Servidor MCP

El servidor MCP opera por defecto en **perfil curado (`profile: "curated"`)** y prefijo estándar (`prefix: "openmemory"`), admitiendo también prefijo `evocara` y `dual`:

```
Cliente MCP ───> [Handshake: ListTools] ───> Anuncia exactamente 8 herramientas
            ───> [Invocación: CallTool] ───> Guardián GAP-SEC-01 valida pertenencia
                                              ├─ Si pertenece: ejecuta normalizador y handler
                                              └─ Si no pertenece: 403 Forbidden (fail-closed)
```

#### Matriz Canónica de las 8 Herramientas Curadas

| # | ID Interno | Nombre Público (`openmemory`) | Nombre Público (`evocara`) | Perfil | Tipo Operación | Parámetros de Entrada (`inputSchema`) | Efectos Secundarios / Garantías |
|---|---|---|---|:---:|:---:|---|---|
| 1 | `openmemory_status` | `openmemory_status` | `evocara_status` | `curated` & `full` | Lectura | `{}` | Solo lectura. Devuelve resumen contextual del proyecto en Markdown. |
| 2 | `openmemory_query_knowledge` | `openmemory_query_knowledge` | `evocara_query_knowledge` | `curated` & `full` | Lectura | `{ query: string, category?: string, itemType?: string, classification?: string, minScore?: number, limit?: number, projectId?: string, includeObsolete?: boolean, explain?: boolean }` | Solo lectura. Indexación léxica `MiniSearch`. Aislamiento fail-closed de proyectos. |
| 3 | `openmemory_record_knowledge` | `openmemory_record_knowledge` | `evocara_record_knowledge` | `curated` & `full` | Escritura | `{ topic: string, category?: string, summary?: string, items?: KnowledgeItem[], agentId: string, sessionId: string, supersedesItemId?: string, evaluationRationale?: string, evidenceReference?: string }` | Escritura atómica en `researches/*.json` y re-indexación `MiniSearch`. **Auto-enrollment transparente de sesión**. |
| 4 | `openmemory_get_adr` | `openmemory_get_adr` | `evocara_get_adr` | `curated` & `full` | Lectura | `{ adrId?: string }` | Solo lectura. Recupera decisiones en formato MADR. |
| 5 | `openmemory_save_adr` | `openmemory_save_adr` | `evocara_save_adr` | `curated` & `full` | Escritura | `{ title: string, status?: string, date?: string, context: string, decision: string, consequences?: string, agentId: string, sessionId: string }` | Escritura atómica en `.openmemory/adrs/*.md`. **Auto-enrollment transparente de sesión**. |
| 6 | `openmemory_get_handoff` | `openmemory_get_handoff` | `evocara_get_handoff` | `curated` & `full` | Lectura | `{}` | Solo lectura. Devuelve contenido de `.openmemory/handoff.md`. |
| 7 | `openmemory_update_handoff` | `openmemory_update_handoff` | `evocara_update_handoff` | `curated` & `full` | Escritura | `{ activeGoal?: string, activePhase?: string, progressSummary?: string[], nextSteps?: string[], agentId: string, sessionId: string }` | Escritura atómica en `handoff.md`. **Auto-enrollment transparente de sesión**. |
| 8 | `openmemory_analyze_knowledge_tms` | `openmemory_analyze_knowledge_tms` | `evocara_analyze_knowledge_tms` | `curated` & `full` | Lectura | `{ detailed?: boolean, researchId?: string, itemId?: string }` | Solo lectura. Devuelve reporte JSON de diagnóstico de consistencia y linaje TMS. |

#### Reglas de Prefijos y Normalización
- **`prefix: "openmemory"` (Default):** Expone las herramientas con prefijo `openmemory_`.
- **`prefix: "evocara"`:** Expone las herramientas con prefijo `evocara_`.
- **`prefix: "dual"`:** Expone las 8 herramientas con ambos prefijos (16 entradas). El despachador interno normaliza cualquier llamada con prefijo `evocara_` hacia la implementación canónica sin duplicación de código.
- **Herramientas de Compatibilidad del Perfil `full`:** El perfil `full` está reservado exclusivamente para diagnóstico interno, inspección de cerrojos y gestión de tareas DAG. Las herramientas federadas históricas de consenso Ed25519 o policy-ledger han sido formalmente desincorporadas (`RETIRED`).

---

### 4. Contratos de Persistencia y Almacenamiento

Evocara garantiza dos motores de almacenamiento local sin intermediación remota:

#### A. Persistencia JSON Predeterminada (Canónica)
- **Ubicación:** Directorio `.openmemory/` en la raíz del proyecto.
- **Fuente Única de Verdad (SSOT):** `.openmemory/project-state.json`.
- **Garantía de Escritura Atómica:** Implementada mediante `robustAtomicWriteFileSync` (`PersistenceEngine`):
  - Escritura previa en archivo temporal (`.tmp`).
  - Sincronización a disco con `fsyncSync`.
  - Reemplazo atómico con bucle de 25 reintentos y esperas de 15 ms para tolerar bloqueos de indexadores en Windows (`EBUSY`/`EPERM`).
  - Limpieza garantizada de huérfanos `.tmp`.
- **Búsqueda Léxica Integrada:** Motor `MiniSearch` universal en memoria hidratado desde el estado JSON persistente.

#### B. Persistencia SQLite Local (Optativa)
- **Activación:** Mediante variable de entorno `OPENMEMORY_STORAGE_BACKEND=sqlite`.
- **Motor:** Módulo nativo `node:sqlite` sin dependencias externas compiladas.
- **Modo:** WAL (Write-Ahead Logging) transaccional con paridad de esquema 1:1 frente a JSON.

#### C. Aislamiento Multi-Proyecto Estricto (GAP-ISO-01)
- Cada servidor MCP y cada instancia de `StorageEngine` se confina estrictamente al directorio del proyecto instanciado.
- La validación dinámica `validateDomainId` y el confinamiento de rutas `resolveSecurePath` rechazan cualquier intento de Path Traversal (`../`) o consultas cruzadas no autorizadas con denegación fail-closed (`403 Forbidden`).

---

### 5. Contratos de Integración de Adaptadores

Evocara soporta cuatro entornos de agentes mediante contratos desacoplados:

| Adaptador | Entorno Objetivo | Nivel de Soporte | Mecanismo de Integración | Garantías y Limitaciones |
|---|---|:---:|---|---|
| **`OpenCodeAdapter`** | OpenCode CLI | `SUPPORTED_AND_TESTED` | Plugin de Ciclo de Vida + MCP | Inyección de `ScopedContextPack`, delimitación segura `<untrusted_memory_data>` y checkpoint de pre-compactación. |
| **`ClaudeCodeAdapter`**| Claude Desktop / Code | `SUPPORTED_AND_TESTED` | MCP STDIO + Prompt Snippet | Snippet persistente inyectable en system prompt y etiquetado XML (`CLAUDE_KNOWLEDGE_QUERY`). |
| **`ClineAdapter`** | Cline (VS Code) | `SUPPORTED_WITH_LIMITATIONS` | MCP STDIO con `autoApprove` | **Limitación Formal:** Requiere configurar manualmente `autoApprove` para las 4 herramientas de lectura para evitar interrupciones de usuario en el panel UI. |
| **`AntigravityAdapter`**| Google Antigravity | `SUPPORTED_AND_TESTED` | Híbrido CLI + MCP | Soporte dual de prefijos `evocara` y `openmemory`. |

---

### 6. Política de Versionado SemVer y Estabilidad de v1.0.0

Evocara sigue estrictamente [Semantic Versioning 2.0.0](https://semver.org/):

1. **Garantía dentro de v1.x (Parches y Menores):**
   - No se alterarán los nombres públicos ni los esquemas de entrada/salida de las 8 herramientas curadas.
   - No se eliminará ningún subpath export declarado en `package.json`.
   - La estructura de `.openmemory/project-state.json` mantendrá compatibilidad hacia atrás mediante migraciones idempotentes de esquema.
   - Las mejoras en la fachada `StorageEngine` preservarán los métodos públicos existentes mediante delegación.
2. **Política de Deprecación:**
   - Cualquier método o herramienta que deba sustituirse será marcado con anotación `@deprecated` en TypeScript y registrará advertencias en logs de diagnóstico durante al menos un ciclo menor antes de su retiro.
3. **Cambios Reservados para v2.0.0 (Breaking Changes):**
   - El retiro físico de métodos de conveniencia de `StorageEngine`.
   - El cambio del nombre por defecto de los prefijos de herramientas MCP.
   - La alteración de esquemas de datos incompatibles sin migrador automático.

---

### 7. Elementos Internos No Garantizados en API Pública

Los siguientes elementos son **detalles de implementación interna** y quedan expresamente excluidos de las garantías de estabilidad pública de v1.0.0:
- El contenido y estructura del directorio `.work/`.
- La estructura interna de archivos en `archive/federated-domains/`.
- Las funciones no exportadas en `src/storage/subsystems/`.
- Los scripts temporales de prueba o caracterización en `tests/` o `.work/experiments/`.

---

### 8. Evidencias de Pruebas Asociadas a los Contratos

La validez y cumplimiento de estos contratos públicos está respaldada empíricamente por:
- `tests/multi-consumer-integration.test.ts` (11 checks PASS): Valida matriz de 4 consumidores y cliente MCP estándar.
- `tests/memory-continuity-scenarios.test.ts` (4 escenarios PASS): Valida continuidad, TMS, aislamiento y persistencia crash.
- `tests/subpath-contracts.test.ts` (10 checks PASS): Valida los 10 subpath exports y sus tipos `.d.ts`.
- `tests/lts-clean-packaging.test.ts` (5 checks PASS): Valida instalación de caja negra en sandbox limpio sin dependencias de dev.
- `tests/mcp-security.test.ts` (9 checks PASS): Valida el guardián de autorización en runtime `GAP-SEC-01`.
- `tests/multi-project-isolation.test.ts` (8 checks PASS): Valida el confinamiento fail-closed de proyectos.

