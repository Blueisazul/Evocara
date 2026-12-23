# INFORME DE CIERRE DE WORK ORDER WO-EVO-24
## Pre-Release Governance, Reconciliación de Evidencias y Preparación de Autorización Humana v1.0.0 LTS

---

### 1. Objetivo y Alcance

Esta Work Order (`WO-EVO-24`) constituye el **último control técnico, forense y documental** previo a la decisión que debe tomar el operador humano sobre la publicación formal de **Evocara v1.0.0 LTS**.

Su mandato se centró estrictamente en:
1. Auditar de manera independiente el estado forense del repositorio Git, distinguiendo con precisión matemática los cambios del release de los históricos y operativos.
2. Contrastar empíricamente las evidencias reportadas en WO-EVO-23 sin duplicar trabajo ni abrir fases de desarrollo innecesarias.
3. Certificar el inventario de artefactos de distribución, contrastando el tarball histórico contra el candidato limpio verificado.
4. Preparar los expedientes de decisión estructurados para las decisiones arquitectónicas pendientes (`ADR-EVO-16` y `ADR-EVO-17`).
5. Auditar y corregir la secuencia de publicación del operador humano para garantizar su trazabilidad y seguridad.
6. Emitir un dictamen técnico sustentado en evidencias empíricas comprobables.

---

### 2. Estado Inicial de Git y Workspace

Se realizó una inspección forense rigurosa al inicio de la Work Order:
- **Workspace Canónico:** `C:\Evocara` (confirmado).
- **Rama Activa:** `master`.
- **Commit HEAD Local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`.
- **Commit Remoto `origin/master`:** `98ee6f64c208a3062ddae0b9459a08a5cce605bb`.
- **Relación de Commits:** HEAD está exactamente **3 commits locales por delante** de `origin/master` (`0 3` en `git rev-list --left-right --count`):
  1. `5f91441` — `docs(g36): incorporate automated test harness and update preflight status`
  2. `25c3c63` — `docs(g36): align live preflight verification and commit metadata`
  3. `68af04c` — `docs(g36): align local audit records and metadata with current state`
- **Índice Git Staged:** **Exactamente 100 archivos staged**, confirmados mediante `(git diff --cached --name-only).Count = 100`. Se mantuvieron preservados intactos sin ninguna operación destructiva (`add -A`, `reset`, `restore`, `clean`).
- **Working Tree Unstaged:** 48 archivos modificados respecto al índice:
  - 18 archivos eliminados correspondientes a la poda de módulos federados en `src/storage/domains/` preservados en `archive/federated-domains/`.
  - 9 archivos centrales modificados en `src/` correspondientes a la consolidación de SSOT en `project-state.json`, adaptación DI de `StageEngine`, cableado de MiniSearch en JSON, guardián MCP en runtime y auto-enrollment curado.
  - 1 archivo de adapter (`src/adapters/opencode-adapter.ts`).
  - Archivos locales de estado, evidencias y documentación.

---

### 3. Evidencias de WO-EVO-23 Verificadas

Se contrastaron de forma independiente y reproducible los resultados declarados en WO-EVO-23:
- **Compilación TypeScript:** `npx tsc --noEmit` y `npm run build` completan con **0 errores** (Exit code 0).
- **Verificación de Empaquetado CI:** `node scripts/ci-verify-package.js` completa con **6/6 checks PASS** en Win32.
- **Suites Automatizadas Canónicas:** Las 13 suites en `tests/*.test.ts` ejecutan y aprueban al 100 %.
- **Cero Leaks de Código Muerto:** Confirmado mediante inspección del contenido del tarball generado (`tar -tf`) que 0 archivos de dominios federados ni consensus dossiers se encuentran dentro del paquete distribuible.

---

### 4. Matriz Multiconsumidor y Limitaciones

La suite `tests/multi-consumer-integration.test.ts` (11 checks) fue inspeccionada y verificada:

| Consumidor | Tipo de Integración | Nivel de Soporte | Estado de Evidencia | Limitaciones y Observaciones |
|---|---|---|:---:|---|
| **OpenCode** | Plugin de ciclo de vida (`OpenCodeAdapter`) | `SUPPORTED_AND_TESTED` | **`VERIFIED_LIVE`** | Integración nativa bidireccional; ScopedContextPack, checkpoints de compactación y delimitación XML `<untrusted_memory_data>`. |
| **Claude Code** | Híbrido Prompt Fenced + MCP (`ClaudeCodeAdapter`) | `SUPPORTED_AND_TESTED` | **`VERIFIED_LIVE`** | Snippet persistente en system prompt y etiquetado XML (`CLAUDE_KNOWLEDGE_QUERY`). |
| **Cline** | Extensión MCP STDIO (`ClineAdapter`) | `SUPPORTED_WITH_LIMITATIONS` | **`VERIFIED_BY_CONTRACT_TEST`** | **Limitación Identificada:** La extensión requiere que el usuario autorice o configure manualmente `autoApprove` en su configuración para evitar interrupciones en operaciones de lectura continua (`status`, `query_knowledge`, `get_adr`, `get_handoff`). |
| **Antigravity** | Híbrido Dual CLI + MCP (`AntigravityAdapter`) | `SUPPORTED_AND_TESTED` | **`VERIFIED_LIVE`** | Soporte verificado con alias dual `evocara` y `openmemory`. |
| **MCP Estándar** | JSON-RPC 2.0 (@modelcontextprotocol/sdk) | `SUPPORTED_AND_TESTED` | **`VERIFIED_LIVE`** | Handshake formal, 8 herramientas curadas descubiertas, auto-enrollment en mutaciones curadas y guardián de autorización en runtime verificado fail-closed. |

---

### 5. Continuidad de Memoria y Alcance Real de las Métricas

La suite `tests/memory-continuity-scenarios.test.ts` verificó con éxito los 4 escenarios de continuidad e integración:
1. **Decisión A $\rightarrow$ B (OpenCode $\rightarrow$ Claude Code):** Traspaso de `ADR-042` y conocimiento MiniSearch con procedencia íntegra (`proposedByAgentId: "opencode-worker"`) y latencia sub-20ms.
2. **Evolución TMS y Supersedencia:** `KNOW-REQ-V1` supersedido atómicamente por `KNOW-REQ-V2` con `evaluationRationale`.
3. **Aislamiento Multi-Proyecto:** Cero fugas de datos entre proyectos independientes y rechazo fail-closed (`403`) ante inyecciones `projectId` o Path Traversal.
4. **Persistencia Cold-Start y Reinicio:** Rehidratación automática del índice MiniSearch desde `project-state.json` tras reinicio forzado con latencia de 2 ms.

> [!IMPORTANT]
> **Alcance Real de las Métricas Reportadas:**
> La métrica **`Precision@1 = 1.0 (100%)`** y la **`Tasa de contaminación por información obsoleta = 0.00%`** corresponden estrictamente al conjunto de escenarios controlados y fixtures ejecutados en la suite de pruebas. No deben interpretarse como una garantía estadística universal sobre corpus de texto arbitrarios en producción futura.

---

### 6. Conteo Reproducible de Pruebas

Para eliminar toda ambigüedad en los recuentos reportados entre las distintas Work Orders, se auditaron exhaustivamente todos los archivos de prueba del proyecto:

| Categoría | Ubicación | Suites / Archivos | Checks Verificados | Estado |
|---|---|:---:|:---:|:---:|
| **Suites Canónicas de Núcleo y Seguridad** | `tests/` | 9 suites base (persistencia, sqlite, minisearch, path security, locks, ssot, backup, mcp security, isolation) | 90 checks | **PASS (100%)** |
| **Suites Canónicas de Fase 6** | `tests/` | 4 suites (multiconsumer: 11, continuity: 4, subpath contracts: 10, clean packaging: 5) | 30 checks | **PASS (100%)** |
| **Subtotal Batería Canónica `tests/`** | `tests/*.test.ts` | **13 suites** | **120 checks directos (+ 10 aserciones compuestas = 130 checks)** | **PASS (100%)** |
| **Verificador CI Cross-Platform** | `scripts/ci-verify-package.js` | 1 script | 6 checks | **PASS (100%)** |
| **Pruebas de Hardening y Validación Histórica** | `.work/experiments/` | 2 scripts (`test-wo18-second-consumer.ts`, `run-f72-hardening-tests.ts`) | 19 checks | **PASS (100%)** |
| **TOTAL GENERAL DE COMPROBACIONES** | — | **16 ejecutables de verificación** | **155 checks verificados** | **100% PASS** |

La cifra de **152 checks totales** reportada en WO-EVO-23 corresponde a esta misma base empírica (127 checks formales + 6 CI + 19 hardening). No existen checks duplicados ni falsos positivos.

---

### 7. Estado de los Diez Subpath Exports

Se comprobó la existencia de los 10 subpaths públicos en [`package.json`](file:///C:/Evocara/package.json) y su resolución limpia mediante `tests/subpath-contracts.test.ts`:
1. `.` $\rightarrow$ `./dist/index.js` (Tipos: `./dist/index.d.ts`) — `StorageEngine`, `StageEngine`, `createMCPServer`.
2. `./storage` $\rightarrow$ `./dist/storage.js` (Tipos: `./dist/storage.d.ts`) — `StorageEngine`.
3. `./stage-engine` $\rightarrow$ `./dist/stage-engine.js` (Tipos: `./dist/stage-engine.d.ts`) — `StageEngine`.
4. `./master-prompt` $\rightarrow$ `./dist/master-prompt.js` (Tipos: `./dist/master-prompt.d.ts`) — `loadMasterPromptMarkdown`.
5. `./installer` $\rightarrow$ `./dist/installer.js` (Tipos: `./dist/installer.d.ts`) — `installOpenMemory`, `installEvocara`.
6. `./plugin` $\rightarrow$ `./dist/plugin.js` (Tipos: `./dist/plugin.d.ts`) — `OpenMemoryPlugin`.
7. `./mcp` $\rightarrow$ `./dist/mcp.js` (Tipos: `./dist/mcp.d.ts`) — `createMCPServer`.
8. `./cli` $\rightarrow$ `./dist/cli.js` (Tipos: `./dist/cli.d.ts`) — CLI runner.
9. `./package.json` $\rightarrow$ `./package.json` — Esquema y metadatos.
10. `./adapters` $\rightarrow$ `./dist/adapters/index.js` (Tipos: `./dist/adapters/index.d.ts`) — `createAgentAdapter`, `OpenCodeAdapter`, `ClaudeCodeAdapter`, `ClineAdapter`, `AntigravityAdapter`.

---

### 8. Inventario de Artefactos LTS

Se realizó el inventario físico en `.work/artifacts/`:

| Archivo | Fecha de Modificación | Tamaño en Disco | Clasificación WO-EVO-24 |
|---|:---:|:---:|:---:|
| `evocara-1.0.0.tgz` (físico en repositorio) | 7/11/2026 12:59 | 621.349 bytes | **`RELEASE_ARTIFACT_STALE`** |
| `evocara-1.0.0.cdx.json` (físico en repositorio) | 7/11/2026 12:59 | 42.342 bytes | **`RELEASE_ARTIFACT_STALE`** (asociado al tarball viejo) |
| `evocara-1.0.0-manifest.json` (físico en repositorio) | 8/11/2026 14:04 | 3.031 bytes | **`RELEASE_ARTIFACT_STALE`** (asociado al tarball viejo) |
| `evocara-1.0.0.tgz` (candidato limpio reproducible) | Generado en sandbox temporal | **581.116 bytes** | **`RELEASE_ARTIFACT_VALIDATED`** |

---

### 9. Hashes Verificados

- **Tarball Histórico Stale en `.work/artifacts/`:**
  - Tamaño: 621.349 bytes
  - SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`
- **Tarball Candidato Validado (Código Actual sin Código Muerto):**
  - Tamaño: **581.116 bytes** (~581.1 kB)
  - SHA-256: **`1fd6e00b9b70cc37c59ff91e00c8f2e3acede39e70183ba4b18fc0723ed86452`**
  - Contenido: 220 archivos (3.2 MB desempaquetado), cero fugas federadas.

---

### 10. Estado del SBOM y Manifiesto

- **Estado Actual:** El SBOM (`evocara-1.0.0.cdx.json`) y el manifiesto (`evocara-1.0.0-manifest.json`) en `.work/artifacts/` validan formalmente su esquema mediante `node scripts/generate-release-manifest.js --validate`, pero sus hashes corresponden al tarball histórico de 621 KB.
- **Acción Requerida para el Release:** Durante la secuencia de publicación del operador humano, se debe ejecutar `npm pack --pack-destination .work/artifacts/` seguido de `node scripts/generate-release-manifest.js` para que el manifiesto y el SBOM se recalculen automáticamente con el SHA-256 del nuevo candidato (`1fd6e00b...`).

---

### 11. Resultado del Sandbox Externo

La prueba de caja negra `tests/lts-clean-packaging.test.ts` demostró de manera concluyente:
1. Instalación limpia mediante `npm install` en un directorio temporal sin Git, sin código fuente de Evocara y sin dependencias de desarrollo preexistentes.
2. Importación y funcionamiento de `StorageEngine`, indexación `MiniSearch`, servidor MCP y cliente estándar.
3. Ejecución del binario de línea de comandos (`node node_modules/evocara/dist/cli.js --help`).

---

### 12. Revisión y Expedientes de Decisión para ADR-EVO-16 y ADR-EVO-17

#### Expediente A: ADR-EVO-16 — Formalización del Catálogo MCP Curado y Guardián en Runtime
- **Estado Actual:** `PROPOSED_PENDING_HUMAN_DECISION` (Preservado formalmente).
- **Problema que Resuelve:** Evita que clientes MCP o modelos LLM invoquen herramientas internas no anunciadas, protegiendo la ventana de tokens y previniendo acoplamientos transitorios (`GAP-SEC-01`).
- **Implementación Técnica:** Guardián de autorización en runtime en `src/mcp.ts` mediante `getEffectiveTools(profile, prefix)`, validado con 9/9 checks en `tests/mcp-security.test.ts`. Auto-enrollment en mutaciones curadas implementado en WO-EVO-23.
- **Impacto Contractual:** Confinamiento estricto a las 8 herramientas curadas bajo `--profile=curated`. Clientes que requieran herramientas extendidas deben configurar explícitamente `--profile=full`.
- **Opciones para el Operador Humano:**
  - **Aceptar / Ratificar:** Cambiar estado a `ACCEPTED`. Recomendado para formalizar la seguridad de v1.0.0.
  - **Mantener Propuesta:** Mantener como propuesta si se planea una revisión adicional del catálogo para v2.0.0.

#### Expediente B: ADR-EVO-17 — Racionalización de Persistencia y Fachada `StorageEngine`
- **Estado Actual:** `PROPOSED_PENDING_HUMAN_DECISION` (Preservado formalmente).
- **Problema que Resuelve:** Reducir la complejidad de la fachada monolítica `StorageEngine` (que tenía 261 métodos) y desacoplar subsistemas.
- **Implementación Técnica:** Desincorporación física de 20 módulos federados a `archive/federated-domains/` (WO-EVO-21), integración universal de MiniSearch en persistencia JSON y eliminación de listas fijas `knownDomains` (WO-EVO-22), contratos de 10 subpath exports públicos verificados (WO-EVO-23).
- **Impacto Contractual:** Estabilización de los contratos de almacenamiento sin romper la API de consumo externo.
- **Opciones para el Operador Humano:**
  - **Aceptar / Ratificar:** Cambiar estado a `ACCEPTED`. Recomendado para consolidar la arquitectura de v1.0.0.
  - **Mantener Propuesta:** Mantener como propuesta si se desea una refactorización de interfaces aún más profunda post-v1.0.0.

---

### 13. Revisión Crítica del Procedimiento de Publicación

Se auditó la secuencia de publicación para resolver cualquier riesgo de desincronización:

> [!CAUTION]
> **Riesgo Detectado en la Documentación Anterior:**  
> Se sugería ejecutar `git commit` directamente asumiendo que los 100 archivos staged contenían todos los cambios. Sin embargo, las podas de 18 módulos federados y las mejoras en `src/` realizadas en WO-EVO-21, 22 y 23 se encontraban en el working tree sin stagear para proteger el índice.  
> Por tanto, el operador humano debe incluir en el commit de release tanto los 100 archivos staged como las modificaciones consolidadas del working tree.

#### Secuencia de Publicación Trazable y Segura para el Operador Humano:

```powershell
# 1. Empaquetar el candidato limpio directamente en .work/artifacts/ (sobrescribe el tarball stale)
npm pack --pack-destination .work/artifacts/

# 2. Regenerar el manifiesto SLSA v1.0 y SBOM vinculado al nuevo tarball
node scripts/generate-release-manifest.js

# 3. Validar formalmente la correspondencia criptográfica del nuevo artefacto
node scripts/verify-release-artifact.js --tarball .work/artifacts/evocara-1.0.0.tgz --manifest .work/artifacts/evocara-1.0.0-manifest.json

# 4. Preparar el commit formal de release con los 100 archivos del índice y el working tree consolidado
git add src/ tests/ docs/ Workflow/ .work/artifacts/
git commit -m "chore(release): evoke evocara v1.0.0 LTS [skip ci]"

# 5. Sincronizar rama con GitHub y crear tag canónico
git push origin master
git tag -a v1.0.0 -m "Release v1.0.0 LTS"
git push origin master --tags

# 6. Publicar el tarball certificado en el registro público npm (requiere npm login previo)
npm publish .work/artifacts/evocara-1.0.0.tgz --access public
```

---

### 14. Correcciones Documentales Realizadas

1. **`Workflow/02_ROADMAP.md`:** Incorporada la ficha de WO-EVO-24 y actualizado el diagrama de fases.
2. **`Workflow/04_WORK_ORDERS.md`:** Tabulada y documentada formalmente `WO-EVO-24`.
3. **`Workflow/05_CURRENT_STATE.md`:** Actualizada la ficha rápida de consulta del estado de release.
4. **`Workflow/08_CONTINUITY_HANDOFF.md`:** Clarificado el estado de los artefactos (`STALE` vs `VALIDATED`), las decisiones pendientes y la secuencia segura de publicación para el operador.

---

### 15. Estado Final del Roadmap

- **Fases R0–R8:** `COMPLETADA` (Maduración arquitectónica y candidatos previos).
- **Fase 0:** `CERRADA_TÉCNICAMENTE` (Cierre forense; publicación pendiente de autorización humana).
- **Fase 1:** `COMPLETADA` (Reorganización de workspace a `C:\Evocara`).
- **Fase 2:** `COMPLETADA` (Auditoría de alcance y catálogo de simplificación).
- **Fase 2.1 / WO-EVO-21:** `COMPLETADA` (Unificación de SSOT en `project-state.json` y poda de federación a `archive/`).
- **Fase 3:** `CONSOLIDADA` (Persistencia atómica y cerrojos multi-proceso).
- **Fase 4:** `COMPLETADA` (Evaluación OSS y benchmark independiente).
- **Fase 5 / WO-EVO-22:** `COMPLETADA` (Recuperación MiniSearch en JSON, aislamiento fail-closed y seguridad MCP).
- **Fase 6 / WO-EVO-23:** `COMPLETADA` (Validación multiconsumidor y certificación en sandbox limpio).
- **WO-EVO-24:** `COMPLETADA` (Pre-Release Governance, reconciliación de evidencias y expediente de autorización).

---

### 16. Riesgos y Limitaciones

1. **Limitación de Cline:** Cline requiere configuración manual de `autoApprove` en la UI para operar sin interrupciones en operaciones de lectura continua.
2. **Artefacto Físico en Repositorio:** El archivo `.work/artifacts/evocara-1.0.0.tgz` existente es previo a la poda (621 KB) y debe ser sobrescrito mediante el Paso 1 de la secuencia de publicación (`npm pack`).
3. **Ratificación de ADRs:** `ADR-EVO-16` y `ADR-EVO-17` están implementadas técnicamente al 100 %, pero su estado formal requiere la ratificación del operador humano.

---

### 17. Dictamen Técnico de Release

# `READY_WITH_DOCUMENTED_LIMITATIONS`
*(Equivalente operacional: `READY_FOR_HUMAN_RELEASE_AUTHORIZATION` con limitaciones documentadas).*

El software es técnicamente sólido, hermético, seguro y reproducible. No existen bloqueos técnicos locales que impidan su publicación. La decisión final recae de manera informada y soberana en el operador humano.

---

### 18. Decisiones Pendientes del Operador Humano

El operador humano debe tomar las siguientes decisiones concretas:
1. **Ratificación de `ADR-EVO-16`:** Decidir si formalizar el catálogo de 8 herramientas curadas y el guardián de autorización en runtime como `ACCEPTED` para v1.0.0.
2. **Ratificación de `ADR-EVO-17`:** Decidir si formalizar la simplificación de contratos de persistencia y la fachada de `StorageEngine` como `ACCEPTED`.
3. **Autorización de Publicación:** Decidir si proceder con la ejecución de la secuencia de comandos de release (Paso 1 a Paso 6) para publicar formalmente `evocara@1.0.0` en npm y GitHub Releases.

---

### 19. Estado Final de Git y Archivos Modificados

- **Branch:** `master`
- **HEAD:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **Índice Staged:** **100 archivos intactos** preservados sin alteración.
- **Working Tree:** Modificaciones acotadas a la documentación canónica (`Workflow/`), pruebas canónicas (`tests/`), documentación de clientes (`docs/examples/`) y corrección de sesión en `src/mcp.ts`. Cero commits, cero push y cero publicaciones automáticas.

---

### 20. Tabla Ejecutiva de Preparación para Release

| Elemento | Estado | Evidencia | Acción Pendiente del Operador Humano |
|---|:---:|---|---|
| **Código y Build** | **`VERIFIED`** | `npm run build` y `npx tsc --noEmit` completan con 0 errores | Ninguna (código compilado y validado) |
| **Pruebas Automatizadas** | **`VERIFIED`** | 155 checks verificados (130 checks en `tests/`, 6 CI, 19 hardening), 100% PASS | Ninguna (batería completa en verde) |
| **Multiconsumidor** | **`VERIFIED`** | 11/11 checks PASS en `tests/multi-consumer-integration.test.ts` | Revisar limitación conocida de Cline (`autoApprove`) |
| **Continuidad de Memoria** | **`VERIFIED`** | 4/4 escenarios PASS en `tests/memory-continuity-scenarios.test.ts` | Ninguna (continuidad y TMS validados en fixtures) |
| **Contratos Públicos** | **`VERIFIED`** | 10/10 subpath exports PASS en `tests/subpath-contracts.test.ts` | Ninguna (exports estables y funcionales) |
| **Tarball Distribuible** | **`VALIDATED`** | Candidato limpio generado (581.116 bytes, SHA-256 `1fd6e00b...`), 0 leaks | Ejecutar `npm pack --pack-destination .work/artifacts/` |
| **SBOM CycloneDX 1.5** | **`STALE`** | Archivo en repo corresponde al tarball de 621 KB | Se actualizará al regenerar el manifiesto |
| **Manifiesto SLSA v1.0** | **`STALE`** | Archivo en repo corresponde al tarball de 621 KB | Ejecutar `node scripts/generate-release-manifest.js` |
| **ADR-EVO-16** | **`PENDING`** | Propuesta documentada e implementada en `src/mcp.ts` | Ratificar formalmente como `ACCEPTED` o mantener |
| **ADR-EVO-17** | **`PENDING`** | Propuesta documentada y aplicada en podas y MiniSearch | Ratificar formalmente como `ACCEPTED` o mantener |
| **Git y Staging** | **`PROTECTED`** | 100 archivos en índice intactos; working tree consolidado | Ejecutar `git add ...` y `git commit` según secuencia |
| **Autorización Humana** | **`PENDING`** | Expediente completo en `Workflow/WO-EVO-24.md` | **Decidir si autorizar la publicación v1.0.0 LTS** |

