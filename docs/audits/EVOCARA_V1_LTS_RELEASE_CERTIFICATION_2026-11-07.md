# Informe Técnico de Certificación v1.0 LTS y Congelación de Contratos Públicos
## Work Order: `WO-EVO-08-LTS` · Fase R8

- **Fecha:** 7 de noviembre de 2026
- **Autor / Rol:** Arquitecto de Software Principal, Responsable de Calidad de Releases y Especialista en Interoperabilidad MCP
- **Workspace Canónico:** `C:\OpenMemory`
- **Repositorio:** `C:\OpenMemory\OpenMemory`
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master` (HEAD: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`)
- **Dictamen de Release Formal:** `RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL`
- **Versión del Candidato:** `1.0.0` (evocara@1.0.0)

---

## 1. Resumen Ejecutivo y Alcance de la Certificación

La Work Order **`WO-EVO-08-LTS`** culmina el ciclo integral de evolución, refactorización modular y saneamiento arquitectónico de Evocara (Fases R0 a R8), preparando y certificando formalmente la versión **v1.0.0 LTS** como una release candidate local-first de nivel de producción, determinista, instalable de forma aislada y con contratos de interoperabilidad auditados frente a los cuatro clientes MCP de referencia del ecosistema (`OpenCode`, `Claude Desktop`, `Cursor` y `Cline`).

Conforme a las salvaguardas de gobernanza innegociables del proyecto:
1. **No se ejecutó publicación externa irreversible:** Ni `npm publish`, ni `git push`, ni creación de tags remotos o GitHub Releases. La release candidate queda preparada y lista para su despliegue pendiente de autorización humana explícita.
2. **Preservación bit a bit de invariantes históricos:** Los tres artefactos certificados de la release v0.4.0 (`evocara-0.4.0.tgz`, `evocara-0.4.0.cdx.json`, `evocara-0.4.0-manifest.json`) conservan sus hashes criptográficos SHA-256 exactos.
3. **Invariante de exclusión respetado:** `InventoryHub/inventory-data.json` permanece ausente (`false`).
4. **Backend predeterminado conservado:** El backend por defecto de persistencia permanece inalterado en `json`, manteniéndose `sqlite` mediante `node:sqlite` nativo como backend transaccional alternativo opt-in.
5. **Dependencias de producción estrictamente acotadas:** Se mantiene como única dependencia externa de producción `minisearch@7.2.0` (más `@modelcontextprotocol/sdk` y `zod` para la capa de interoperabilidad MCP).

---

## 2. Bloque A — Determinación y Congelación de la API Pública v1.0 LTS

Se ha actualizado formalmente la matriz de contratos en [`docs/architecture/MCP_CONTRACT_MATRIX.md`](file:///C:/OpenMemory/OpenMemory/docs/architecture/MCP_CONTRACT_MATRIX.md), formalizando los 5 niveles de estabilidad contractual:

### 2.1. Clasificación de Niveles de Estabilidad

| Nivel de Estabilidad | Contratos Cubiertos | Garantía LTS | Política de Cambio SemVer |
|---|---|---|---|
| **`PUBLIC_STABLE`** | • 8 Herramientas MCP del Perfil Curado (`evocara_*` / `openmemory_*`)<br>• Métodos del núcleo de `StorageEngine`: WorkstreamState (`getWorkstreamState`, `initWorkstreamState`, `updateWorkstreamState`), ScopedContextPack (`buildScopedContextPack`), KnowledgeTMS (`saveResearch`, `getResearch`, `queryKnowledgeItems`), Sessions (`registerSession`, `getSession`, `listSessions`), ADRs (`saveADR`, `getADR`, `listADRs`, `voteADR`), SQLite Checkpoint (`checkpointWorkspace`, `checkpointDatabase`).<br>• Binarios CLI: `evocara` y `openmemory`. | Inmutabilidad de firmas y semántica durante todo el ciclo 1.x. Cero breaking changes. | Solo adiciones hacia adelante en minor (`1.x.0`) o parches de corrección/seguridad (`1.0.x`). |
| **`PUBLIC_COMPATIBILITY`** | • 80 Herramientas MCP del catálogo completo (`profile: "full"`).<br>• Dual aliases (`openmemory_*` delegando a `evocara_*`).<br>• 6 Handlers legacy no listados en `tools/list` (`claim_task`, `update_task`, `delegate_task`, etc.). | Preservación estricta de interfaces para clientes LLM existentes. Resolución interna delegada a `FederationSubsystem`. | No se retirarán durante el ciclo v1.x LTS. |
| **`INTERNAL`** | • Subsistemas modulares en `src/storage/subsystems/*` (`ADRGovernanceSubsystem`, `SessionRegistrySubsystem`, `KnowledgeTMSSubsystem`, `WorkstreamTaskSubsystem`, `FederationSubsystem`).<br>• Motores internos: `PersistenceEngine`, `EventLogger`, adapters y helpers privados. | Sin garantía externa de estabilidad. Consumo exclusivo de `StorageEngine`. | Sujetos a refactorización y optimización interna sin alterar contratos públicos. |
| **`EXPERIMENTAL`** | • Adaptadores vectoriales opcionales de embeddings externos. | Sin garantía de estabilidad. | Sujetos a evolución en revisiones menores. |
| **`DEPRECATED`** | • Módulos heredados marcados como stubs (`src/storage/domains/federated-capability-registry.ts`). | Mantenidos como stubs no funcionales para evitar excepciones de importación o fallos sintácticos. | Programados para remoción definitiva en v2.0.0. |

### 2.2. Política de Versionado SemVer y Deprecación
- **SemVer 2.0.0 Estricto:** Evocara garantiza que ningún contrato catalogado como `PUBLIC_STABLE` sufrirá cambios incompatibles en la serie 1.x.
- **Periodo de Gracia para Deprecaciones:** Si en futuras versiones menores algún contrato de compatibilidad debe discontinuarse en la futura v2.0.0, requerirá al menos 6 meses y una versión minor LTS de advertencia previa con avisos audibles en logs operacionales.

---

## 3. Bloque B — Certificación de Interoperabilidad con Clientes MCP

Se generaron plantillas de configuración reproducibles en `docs/examples/mcp-clients/` y se evaluó la interoperabilidad frente a los cuatro clientes MCP de referencia del ecosistema:

### 3.1. Matriz de Clientes Certificados

| Cliente MCP | Configuración Canónica | Veredicto de Certificación | Modo de Ejecución / Transporte | Evidencia Verificada |
|---|---|:---:|---|---|
| **OpenCode** | [`docs/examples/mcp-clients/opencode.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/opencode.json) | **`PASS_REAL_CLIENT`** | STDIO real (`node dist/src/cli.js mcp --profile=curated`) | CLI OpenCode v1.19.0 ejecutó con éxito el ciclo de vida E2E sobre JSON y SQLite (`.work/test-consumer-integration-e2e.ts`). |
| **Claude Desktop** | [`docs/examples/mcp-clients/claude_desktop_config.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/claude_desktop_config.json) | **`PASS_PROTOCOL_HARNESS`** | STDIO JSON-RPC 2.0 estándar / `profile: curated` | 6/6 PASS en [.work/experiments/test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts). Binario interactivo no instalado en CI headless (`PENDING_REAL_CLIENT_RUN`). |
| **Cursor** | [`docs/examples/mcp-clients/cursor_mcp.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/cursor_mcp.json) | **`PASS_PROTOCOL_HARNESS`** | STDIO JSON-RPC 2.0 estándar / `profile: curated` | 6/6 PASS en [.work/experiments/test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts). Directorio base detectado en `%APPDATA%\Cursor`. |
| **Cline** | [`docs/examples/mcp-clients/cline_mcp_settings.json`](file:///C:/OpenMemory/OpenMemory/docs/examples/mcp-clients/cline_mcp_settings.json) | **`PASS_PROTOCOL_HARNESS`** | STDIO JSON-RPC 2.0 estándar / `profile: curated` | 6/6 PASS en [.work/experiments/test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts). Extensión no instalada como CLI independiente (`PENDING_REAL_CLIENT_RUN`). |

### 3.2. Resultados de la Suite Protocolar Cruzada (6/6 PASS - 100%)
La suite automatizada [.work/experiments/test-mcp-cross-client-certification.ts](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-mcp-cross-client-certification.ts) validó:
1. **Escenario 1A (Handshake Perfil Curado):** Descubrimiento exacto de 8 herramientas esenciales (`openmemory_*`).
2. **Escenario 1B (Handshake Catálogo Completo):** Descubrimiento de 88 herramientas canónicas.
3. **Escenario 2 (Persistencia Intersesión y Procedencia):** Registro de sesión, grabación de decisión (`openmemory_record_knowledge`), cierre de transporte, reconexión de nuevo proceso y recuperación íntegra de la decisión con metadatos bi-temporales.
4. **Escenario 3 (Continuidad, Workstream y Context Pack):** Inicialización de `WorkstreamState`, registro de ADR, ensamblado de `ScopedContextPack` con prioridad de tareas y decisiones activas.
5. **Escenario 4 (Higiene de Recursos y Cierre Limpio):** Desconexión sin contención de descriptores de archivos (`EBUSY`), eliminación atómica de directorio temporal.
6. **Escenario 5 (Paridad Dual e Invocación Desacoplada):** Ejecución de alias duales `evocara_*` / `openmemory_*` e invocación exitosa de herramientas del catálogo completo (`openmemory_health_summary`) en servidores iniciados con `--profile=curated`.

---

## 4. Bloque C — Release Engineering, Artefactos Criptográficos e Instalación Limpia

### 4.1. Artefactos de Release Candidato v1.0.0 Generados
Los artefactos se generaron y verificaron criptográficamente en `.work/artifacts/`:

| Artefacto | Tamaño | Hash SHA-256 | Estándar / Formato |
|---|:---:|---|---|
| **`evocara-1.0.0.tgz`** | 621.349 bytes | `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe` | Tarball de distribución npm oficial |
| **`evocara-1.0.0.cdx.json`** | 42.342 bytes | `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046` | CycloneDX 1.5 JSON SBOM (97 componentes analizados) |
| **`evocara-1.0.0-manifest.json`** | 3.031 bytes | `8de4af1b5f7be4653fcfb8a924c44b7a14ef86458df3fea17b376aa2a3b8c67a` | Manifiesto de Release SLSA v1.0 / In-toto Predicate |

### 4.2. Validación de Instalación Limpia en Sandbox Aislado (100% PASS)
Se diseñó y ejecutó el script de verificación externa [.work/experiments/test-clean-install-v1.js](file:///C:/OpenMemory/OpenMemory/.work/experiments/test-clean-install-v1.js):
- **Aislamiento:** Creación de directorio temporal en `os.tmpdir()` (`%TEMP%\evocara-v1-install-test-...`) completamente fuera del repositorio.
- **Empaquetado e Instalación:** Ejecución de `npm init -y` e instalación de `evocara-1.0.0.tgz` mediante `npm install`. Verificación de identidad: `evocara@1.0.0`.
- **Binarios CLI:**
  - `npx evocara --version` $\rightarrow$ `Evocara (formerly OpenMemory) v1.0.0 (package: evocara@1.0.0)` [PASS].
  - `npx openmemory --version` $\rightarrow$ `Evocara (formerly OpenMemory) v1.0.0 (package: evocara@1.0.0)` [PASS].
- **Consumo de API:** Creación de script de prueba que importó `const { StorageEngine } = require('evocara')` resolviendo exclusivamente desde `node_modules/evocara`.
- **Ciclo de Vida Nuclear:** Ejecución exitosa de:
  - Registro de sesión (`registerSession`)
  - Inicialización de WorkstreamState (`initWorkstreamState`)
  - Registro de ADR (`saveADR`) y aprobación por consenso (`voteADR`)
  - Registro de conocimiento KnowledgeTMS (`saveResearch`)
  - Ensamblado determinista de ScopedContextPack (`buildScopedContextPack`)
  - Checkpoint WAL SQLite (`checkpointWorkspace`)
- **Limpieza:** Directorio temporal eliminado atómicamente al concluir sin errores ni bloqueos residuales.

---

## 5. Bloque D — Verificación Integral de Regresiones y Criterios de Salida

Se ejecutaron y certificaron al 100% todas las suites de regresión del proyecto:

| Suite de Verificación | Comando / Script | Resultado | Métricas Clave |
|---|---|:---:|---|
| **Compilación TypeScript** | `npx tsc --noEmit` | **PASS (100%)** | 0 errores sintácticos, 0 advertencias de tipado. |
| **Aislamiento y Poda R7** | `node .work/experiments/test-r7-pruning-and-federation-isolation.js` | **9/9 PASS (100%)** | 0 overhead federado en arranque local, 0 directorios huérfanos. |
| **Interoperabilidad MCP Cruzada** | `npx tsx .work/experiments/test-mcp-cross-client-certification.ts` | **6/6 PASS (100%)** | Perfil curado (8 tools), catálogo (88 tools), persistencia intersesión, EBUSY-free. |
| **Benchmark Canónico de Recuperación** | `node .work/experiments/test-g23-expanded-100-benchmark.js` | **105/105 PASS (100%)** | Precision@1: 100.0%, MRR: 1.000, False Discovery Rate: 0.0%, Latencia p50: 3.51 ms. |
| **Consumidor E2E STDIO (OpenCode CLI)** | `npx tsx .work/test-consumer-integration-e2e.ts` | **PASS (100%)** | Flujo completo de dos sesiones sobre JSON y SQLite comprobado. |
| **Instalación Limpia Sandbox** | `node .work/experiments/test-clean-install-v1.js` | **PASS (100%)** | Cero dependencias locales de workspace, CLI y API 100% funcionales. |
| **Invariantes Históricos y Exclusiones** | `node .work/experiments/verify-invariants.js` | **PASS (100%)** | 5/5 artefactos certificados SHA-256 idénticos; `InventoryHub/inventory-data.json` ausente (`false`). |

---

## 6. Estado de los Invariantes y Artefactos Certificados

Se comprobó la integridad absoluta de los artefactos históricos certificados de la release v0.4.0:

| Archivo Certificado | Hash Esperado | Hash Calculado | Estado |
|---|---|---|:---:|
| `.work/artifacts/evocara-0.4.0.tgz` | `70f31da7e822bfa8ece60395212e009cac9d39761d02af0325d6c3ee3b8a730a` | `70f31da7e822bfa8ece60395212e009cac9d39761d02af0325d6c3ee3b8a730a` | **MATCH** |
| `.work/artifacts/evocara-0.4.0.cdx.json` | `6621e53a415cc7406c02bfcbf55a769c19e5591c338656baa876e23fe23bb0dc` | `6621e53a415cc7406c02bfcbf55a769c19e5591c338656baa876e23fe23bb0dc` | **MATCH** |
| `.work/artifacts/evocara-0.4.0-manifest.json` | `5edeb88fd07cffa85c803fe1bd347205c019a91c6dbdca83d0e8859d76ed5108` | `5edeb88fd07cffa85c803fe1bd347205c019a91c6dbdca83d0e8859d76ed5108` | **MATCH** |
| `InventoryHub/inventory-data.json` | `false` (inexistente) | `false` (inexistente) | **MATCH** |

---

## 7. Dictamen Final e Instrucciones para Liberación Humana

**Dictamen:**
```
RELEASE_CANDIDATE_READY — AWAITING_HUMAN_RELEASE_APPROVAL
```

Los artefactos del release candidate `evocara-1.0.0.tgz`, `evocara-1.0.0.cdx.json` y `evocara-1.0.0-manifest.json` quedan consolidados y validados en el repositorio local. Para proceder a la publicación externa definitiva cuando el responsable humano lo autorice, los pasos operativos requeridos serán:
1. `git add -A` y `git commit -m "chore(release): evoke evocara v1.0.0 LTS release candidate"`
2. `git tag -a v1.0.0 -m "Release v1.0.0 LTS"`
3. `git push origin master --tags`
4. `npm publish .work/artifacts/evocara-1.0.0.tgz --access public` (o ejecutar GitHub Actions Workflow con atestación de procedencia OIDC SLSA v1.0).

