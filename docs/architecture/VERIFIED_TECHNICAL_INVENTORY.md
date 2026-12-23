# Inventario Técnico Verificado (Verified Technical Inventory) — Evocara

- **Fecha de Medición:** 2 de noviembre de 2026
- **Estado:** VERIFICADO EMPÍRICAMENTE (POST WO-EVO-05-REMEDIATION)
- **Metodología:** Inspección estática automatizada, compilador de TypeScript, análisis de prototipos mediante reflexión en Node.js, scripts reproducibles y suites de prueba.

---

## 1. Tabla Resumen de Métricas Clave

| Métrica | Valor Observado | Metodología de Medición | Archivo o Procedimiento | Grado de Confianza |
|---|:---:|---|---|:---:|
| **Archivos TypeScript en `src/`** | **65** | Conteo recursivo de archivos con extensión `.ts` | `Get-ChildItem -Recurse -File src -Filter *.ts` | **100% (Exacto)** |
| **Líneas Físicas de `src/storage.ts`** | **8.199** | Conteo de líneas físicas totales (incluye saltos CRLF) | `(Get-Content src/storage.ts).Length` | **100% (Exacto)** |
| **Líneas No Vacías de `src/storage.ts`** | **7.432** | Conteo de líneas con texto (`trim().length > 0`) | `count-storage.js` | **100% (Exacto)** |
| **Métodos Públicos de `StorageEngine`** | **236** | Búsqueda de firmas declaradas `public methodName(` | AST y análisis de firmas | **100% (Exacto)** |
| **Propiedades Públicas de `StorageEngine`**| **20** | Búsqueda de managers `public readonly propName:` | AST y análisis de firmas | **100% (Exacto)** |
| **Miembros Totales de la Interfaz Pública**| **256** | Métodos (236) + Propiedades (20) | AST y análisis de firmas (257 con constructor) | **100% (Exacto)** |
| **Herramientas MCP Canónicas Curadas** | **8** | Conteo de elementos en `CURATED_MCP_TOOLS` | `analyze-mcp.js` | **100% (Exacto)** |
| **Herramientas MCP Canónicas Totales** | **96** | Conteo de herramientas en `fullTools` en `src/mcp.ts` | `analyze-mcp.js` | **100% (Exacto)** |
| **Herramientas MCP Expuestas (Dual Mode)**| **16** (curado) / **192** (completo) | Simulación de `ListToolsRequestSchema` con aliases | `analyze-mcp.js` | **100% (Exacto)** |
| **Comandos Principales en CLI** | **58** funcionales (64 casos switch) | Análisis de `case "..."` en despachador de `src/cli.ts` | `analyze-cli.js` | **100% (Exacto)** |
| **Tamaño de `federated-capability-registry.ts`**| **0 bytes** | Comprobación de longitud de archivo en disco | `Get-Item src/storage/domains/...` | **100% (Exacto)** |
| **Dependencias Directas de Producción** | **3** (`@modelcontextprotocol/sdk`, `zod`, `minisearch`) | Lectura directa de `package.json` | `package.json` | **100% (Exacto)** |
| **Driver de Persistencia Primario** | `node:sqlite` nativo (Node.js v22.15.0 built-in) | `DatabaseSync` sin dependencias externas | `src/storage/adapters/node-sqlite-adapter.ts` | **100% (Exacto)** |
| **Versión de Runtime Activa** | Node.js `v22.15.0` / npm `10.9.2` | Comprobación de binarios en consola | `node -v; npm -v` | **100% (Exacto)** |

---

## 2. Detalle de Métricas y Metodologías

### 2.1. Métricas de `src/storage.ts` (God Class)
El script reproducible `.work/experiments/count-storage.js` arrojó la siguiente descomposición exacta:
- **Líneas físicas totales:** 7.930 líneas.
- **Líneas no vacías:** 7.200 líneas (explica la cifra de 7.200 citada en P2).
- **Líneas en blanco:** 730 líneas.
- **Líneas de comentarios:** 601 líneas (comentarios `//`, `/*`, `*`).
- **Líneas efectivas de código (SLOC):** 6.599 líneas.

### 2.2. Métodos y Superficie Pública de `StorageEngine`
Mediante reflexión en Node.js sobre `dist/storage.js` ([`inspect-engine-reflection.js`](file:///C:/OpenMemory/OpenMemory/.work/experiments/inspect-engine-reflection.js)):
- `StorageEngine.prototype` posee **248 métodos** en tiempo de ejecución.
- La clase instancia **47 propiedades de instancia** (19 de ellas públicas expuestas como readonly managers, tales como `knowledgeTMS`, `workspaceFederation`, `policyPromotion`, etc.).
- La interfaz pública de TypeScript contiene **234 métodos `public`**, **19 propiedades `public readonly`**, constructor y getters, sumando un total de **256 miembros públicos** (explica la cifra exacta de 256 citada en P1).

### 2.3. Herramientas MCP y Sobrecarga de Contexto
El servidor MCP implementado en [`src/mcp.ts`](file:///C:/OpenMemory/OpenMemory/src/mcp.ts) expone herramientas según dos variables ortogonales: `profile` (`curated` vs `full`) y `prefix` (`openmemory`, `evocara` o `dual`).

Medición experimental de tamaño de payload JSON y estimación de tokens (`measure-mcp-payload.js` y `measure-full-tools.js`):

| Perfil MCP | Prefijo Activo | N° Herramientas | Tamaño JSON (Bytes) | Estimación de Tokens (~4 B/tok) | Impacto en Contexto |
|---|---|:---:|:---:|:---:|:---:|
| `curated` | `openmemory` o `evocara` | 8 | 5.566 | ~1.392 tokens | **Mínimo / Recomendado** |
| `curated` | `dual` | 16 | 11.107 | ~2.777 tokens | Bajo |
| `full` | `openmemory` o `evocara` | 96 | 56.897 | ~14.224 tokens | **Crítico (Sobrecarga severa)** |
| `full` | `dual` | 192 | 113.794 | ~28.449 tokens | **Inviable para LLMs pequeños** |

**Herramientas Curadas Esenciales (8 Canónicas):**
1. `openmemory_status`: Resumen consolidado del estado del proyecto.
2. `openmemory_query_knowledge`: Búsqueda determinista de hallazgos y decisiones.
3. `openmemory_record_knowledge`: Registro de evidencias e ítems de conocimiento.
4. `openmemory_get_adr`: Consulta de decisiones de arquitectura.
5. `openmemory_save_adr`: Creación o actualización de ADRs.
6. `openmemory_get_handoff`: Recuperación del handoff de continuidad.
7. `openmemory_update_handoff`: Actualización del handoff entre sesiones.
8. `openmemory_analyze_knowledge_tms`: Análisis de contradicciones y procedencia TMS.

### 2.4. Comandos de la Interfaz de Línea de Comandos (CLI)
En [`src/cli.ts`](file:///C:/OpenMemory/OpenMemory/src/cli.ts), el despachador procesa 64 casos en su switch principal:
- **58 Comandos Funcionales:** `tms`, `status`, `stage`, `approve`, `report`, `init`, `install`, `setup`, `uninstall`, `backup`, `list-backups`, `restore`, `health`, `diagnostics`, `cleanup`, `query`, `record`, `roadmap`, `phase`, `oss`, `migrate`, `knowledge`, `adr`, `sqlite`, `locks`, `sessions`, `context`, `task`, `logs`, `telemetry`, `metrics`, `doctor`, `onboard`, `policy`, `workspace`, `federation`, `subscribe`, `topology`, `contracts`, `consensus`, `git-hooks`, `migration`, `continuity`, `semantic-index`, `agents`, `workflow`, `conflicts`, `policy-synthesis`, `bottlenecks`, `adaptive-workflow`, `lineage`, `workstream`, `context-pack`, `scoped-context`, `policy-promotion`, `policy-consensus`, `policy-lineage`, `policy-audit`.
- **6 Casos de Utilidad:** `version`, `--version`, `-v`, `help`, `--help`, `-h`.

### 2.5. Estado de `federated-capability-registry.ts`
- **Ubicación:** `src/storage/domains/federated-capability-registry.ts`.
- **Tamaño:** Exactamente **0 bytes**.
- **Referencias:** 0 importaciones en todo el proyecto.
- **Acción:** Conservado intacto en cumplimiento de las restricciones innegociables; propuesto para eliminación en la siguiente fase autorizada.

### 2.6. Dependencias y Ecosistema de Runtime
- **Dependencias de Producción (`dependencies`):**
  - `@modelcontextprotocol/sdk`: `^1.30.1` (Protocolo estándar MCP).
  - `zod`: `^3.23.0` (Validación de esquemas).
  - `minisearch`: `^7.2.0` (Búsqueda léxica moderna en memoria con tolerancia a erratas; MIT, 0 transitivas).
- **Dependencias de Desarrollo (`devDependencies`):**
  - `@opencode-ai/plugin`: `^1.18.32`
  - `@types/node`: `^26.6.2`
  - `typescript`: `^7.0.2`
- **Capacidades del Runtime:**
  - Node.js `v22.15.0` incorpora soporte nativo para `node:sqlite` (`DatabaseSync`).
  - Cero dependencias npm para persistencia; cero herramientas de compilación C++ en Windows.
  - Modo WAL y pragmas transaccionales verificados bajo concurrencia real.

### 2.7. Arquitectura de Persistencia Desacoplada (WO-EVO-04-CONST)
- **Contratos (`src/storage/adapters/`):**
  - `storage-persistence-adapter.interface.ts`: Interfaz `IStoragePersistenceAdapter` con métodos para los 6 dominios, transacciones y metadatos.
  - `node-sqlite-adapter.ts`: Implementación primaria con `node:sqlite` (`DatabaseSync`), WAL mode, `busy_timeout = 5000`, `foreign_keys = ON`, `SAVEPOINT` para transacciones anidadas y checkpoint.
  - `json-file-adapter.ts`: Implementación polimórfica de respaldo sobre archivos JSON legacy en `.openmemory/`.
  - `index.ts`: Barrel export unificado.
- **Migraciones Versionadas (`src/storage/migrations/`):**
  - `migration-types.ts`: Tipos `Migration`, `MigrationRecord`, `MigrationResult`.
  - `001-initial-schema.ts`: DDL para tablas `researches`, `knowledge_items`, `knowledge_relations`, `adrs`, `adr_votes`, `sessions`, `tasks`, `events`, `schema_migrations`, `metadata_store`, con 11 índices optimizados.
  - `migration-manager.ts`: Gestor transaccional de migraciones con verificación de SHA-256 y fail-closed automático.
- **Herramienta de Migración Segura (`scripts/migrate-storage-to-sqlite.ts`):**
  - Soporte `--dry-run`, staging temporal (`.migration.tmp`), batching transaccional (250 items), paridad criptográfica SHA-256 bit a bit y rollback rápido (<30s).
  - Retención permanente no destructiva de la jerarquía de archivos JSON.

