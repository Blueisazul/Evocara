# Technical Debt Register — Evocara
## Registro de Deuda Técnica, Hallazgos de Arquitectura y Riesgos

---

### 1. Resumen y Criterios de Gestión

Este registro cataloga problemas reales identificados en auditorías y verificaciones empíricas del código y entorno de Evocara. Cada ítem describe su evidencia, impacto, riesgo y vía de resolución para que futuros agentes aborden estas deudas en las fases correspondientes sin desviar el alcance activo.

---

### 2. Catálogo Clasificado de Deuda Técnica

#### DEBT-SEC-01: Vulnerabilidades Reportadas por `npm audit`
- **Ámbito:** Seguridad / Dependencias.
- **Estado Histórico:** En AE-001 (2026-12-23) se detectaron 13 vulnerabilidades totales (9 en producción: `cross-spawn` crítica, `@modelcontextprotocol/sdk`, `zod`, `body-parser` altas, y 5 moderadas transitivas).
- **Remediación AE-002 (2026-12-23):**
  - Actualizado `@modelcontextprotocol/sdk` a `^1.32.3`, `zod` a `^4.6.7`, `@opencode-ai/plugin` a `^1.19.6`, y añadidos `overrides` (`cross-spawn: ^7.1.2`, `zod: $zod`).
  - **`npm audit --omit=dev` (Producción): 0 vulnerabilidades (EXIT 0).**
  - **Excepción residual solo desarrollo (`devDependencies`):** Persisten 3 avisos en `@opencode-ai/plugin` (`effect` y `toml`), usado exclusivamente mediante `import type { Plugin }` en tiempo de compilación (`src/plugin.ts`) y excluido del paquete distribuible. Su eliminación requeriría degradar a `@opencode-ai/plugin@1.4.3` (breaking change upstream).
- **Estado:** `RESOLVED_IN_PRODUCTION` (Excepción upstream solo dev documentada).

---

#### DEBT-PER-01: Bloqueos de Concurrencia y Vulnerabilidad en Adaptador de Persistencia JSON
- **Ámbito:** Persistencia / Filesystem Windows.
- **Evidencia:** Diagnosticado en `WO-EVO-16` (Suite B). Resuelto y verificado empíricamente en `WO-EVO-18`.
- **Resolución:** Implementada la función `robustAtomicWriteFileSync` en `src/storage/core/persistence-engine.ts` e inyectada en `JsonFileStorageAdapter.atomicWrite`. Provee `fsyncSync`, bucle de 25 reintentos ante `EPERM`/`EBUSY`/`EACCES`, espera pasiva `Atomics.wait(15)` y eliminación de `.tmp` ante error, sin dependencias npm externas.
- **Verificación:** 8/8 pruebas empíricas de persistencia atómica exitosas en `.work/experiments/test-wo18-persistence-backup.ts` (TEST-A1 a TEST-A8) y CI empaquetado 6/6 PASS.
- **Estado:** `RESOLVED_AND_VERIFIED` (Completado en WO-EVO-18).

---

#### DEBT-BKUP-01: Omisión del Directorio de Investigaciones en Manifiesto de Backup
- **Ámbito:** Recuperación ante Desastres / Respaldo.
- **Evidencia:** Diagnosticado en `WO-EVO-16` (Suite E). Resuelto y verificado empíricamente en `WO-EVO-18`.
- **Resolución:** Extendido `BackupManager` (`src/storage/domains/backup-manager.ts`) y `StorageEngine` (`src/storage.ts`) para incluir `.openmemory/knowledge/researches/*.json` en snapshots y restauraciones, con hash criptográfico SHA-256 en `manifest.json`. Se validó preflight criptográfico determinista, tamper detection y compatibilidad retroactiva completa con backups legacy.
- **Verificación:** 10/10 pruebas empíricas de integridad y cobertura de backup exitosas en `.work/experiments/test-wo18-persistence-backup.ts` (TEST-B1 a TEST-B10).
- **Estado:** `RESOLVED_AND_VERIFIED` (Completado en WO-EVO-18).

#### DEBT-RET-01: Benchmark Comparativo Formal entre MiniSearch y SQLite FTS5
- **Ámbito:** Recuperación Léxica / Rendimiento.
- **Evidencia:** Ejecutado y resuelto empíricamente en `WO-EVO-18` (`OSS/evaluations/WO-EVO-18-RETRIEVAL-BENCHMARK.md`) sobre un corpus sintético independiente de 500 documentos en 5 proyectos.
- **Resultados:** SQLite FTS5 demostró latencias p50 de 0.359 ms y p99 de 2.765 ms con 9.20 ms de tiempo de indexación. MiniSearch demostró p50 de 0.527 ms con 13.03 ms de indexación en memoria, requiriendo calibración de umbral de score (`minScore >= 0.20`) para consultas fuera de dominio. Built-in BM25 demostró 100% K=0 precisión pero sufre latencias de 40.3 ms a 265 ms.
- **Resolución:** Adoptada estrategia híbrida: MiniSearch predeterminado en memoria para JSON con filtro de relevancia calibrado, y SQLite FTS5 nativo cuando el backend relacional está activo.
- **Estado:** `RESOLVED_IN_PHASE_4` (Completado en WO-EVO-18).

---

#### DEBT-ARC-01: Desacoplamiento Completo de Módulos Federados Residuales
- **Ámbito:** Arquitectura / Complejidad.
- **Evidencia:** Aunque `FederationSubsystem` aisló la carga diferida (ADR-EVO-12), aún existen 16 archivos de dominio y subsistema (8.210 LOC) que residen físicamente junto a los dominios centrales de memoria.
- **Impacto:** Incremento innecesario en la superficie de mantenimiento del núcleo de persistencia.
- **Prioridad:** `P1` (Elevada por auditoría WO-EVO-15).
- **Riesgo:** Confusión de límites de producto y dispersión de estado.
- **Propuesta de Resolución:** Desincorporar definitivamente los 16 gestores federados conforme a la propuesta `ADR-EVO-14`.
- **Estado:** `EVALUATED_READY_FOR_PRUNING` (Propuesto en WO-EVO-15).

---

#### DEBT-ARC-02: Duplicación de Estado Canónico entre `StageEngine` y `StorageEngine`
- **Ámbito:** Persistencia / Integridad de Datos.
- **Evidencia:** Identificado empíricamente en WO-EVO-15. `StageEngine` (`stage-state.json`) duplica el 80 % de campos de `project-state.json` (`activeGoal`, `tasks`, `currentPhase`, `roadmap`). Además, `StageEngine` instancia internamente un segundo `StorageEngine` en runtime.
- **Impacto:** Inconsistencia de estado y posibles condiciones de carrera entre agentes OpenCode y otros clientes.
- **Prioridad:** `P0` (Crítica para la integridad de datos).
- **Riesgo:** Desincronización silenciosa de metas y fases activas.
- **Propuesta de Resolución:** Desmantelar `StageEngine` y consolidar `project-state.json` como Fuente Única de Verdad (ADR-EVO-15).
- **Estado:** `OPEN` (Programado para Fase 2.1).

---

#### DEBT-ARC-03: Contaminación del Filesystem por Instanciación Diferida de la Federación
- **Ámbito:** Filesystem / Limpieza del Workspace.
- **Evidencia:** Al invocar los 16 gestores de `FederationSubsystem`, se crean automáticamente 20 directorios y 24 archivos JSON de base de datos en `.openmemory/` (`adaptations/`, `conflicts/`, `consensus/`, `orchestrator/`, `policy-ledger/`, etc.).
- **Impacto:** Polución masiva del directorio local del usuario sin que se utilicen dichas capacidades.
- **Prioridad:** `P1` (Alta).
- **Riesgo:** Persistencia de artefactos huérfanos y lentitud en sincronizaciones Git.
- **Propuesta de Resolución:** Retiro físico de los gestores y sus inicializadores de filesystem (ADR-EVO-14).
- **Estado:** `OPEN` (Programado para Fase 2.1).

---

#### DEBT-ARC-04: Hipertrofia de Contrato en `WorkstreamTaskSubsystem`
- **Ámbito:** Modularidad / Acoplamiento.
- **Evidencia:** `WorkstreamTaskSubsystem` recibe 21 dependencias inyectadas en su constructor, incluyendo acceso directo a estado raw, handoff, researches, ADRs y locks de `StorageEngine`.
- **Impacto:** Falso desacoplamiento que complica el mantenimiento y las pruebas unitarias.
- **Prioridad:** `P2` (Media).
- **Riesgo:** Acoplamiento bidireccional encubierto.
- **Propuesta de Resolución:** Simplificar el contrato hacia servicios desacoplados de persistencia (ADR-EVO-17).
- **Estado:** `OPEN` (Programado para Fase 2.1 / 3).

---

#### DEBT-MCP-01: Despacho no Restringido de Herramientas en Servidor MCP (GAP-SEC-01)
- **Ámbito:** Protocolo MCP / Seguridad de Contexto.
- **Evidencia:** Reconfirmado críticamente en WO-EVO-20 (`Workflow/10_ARCHITECTURE_GAP_REGISTER.md`). `CallToolRequestSchema` en `src/mcp.ts` (L1662) normaliza llamadas y despacha cualquiera de las 88 herramientas registradas, sin validar si la herramienta solicitada pertenece al perfil activo (`curated`).
- **Impacto:** Clientes o LLMs pueden invocar herramientas de bajo nivel o federadas fuera del flujo curado.
- **Prioridad:** `P1` (Alta).
- **Riesgo:** Ejecución accidental o ataque indirecto contra subsistemas no auditados.
- **Propuesta de Resolución:** Filtrar dinámicamente el switch de ejecución según el perfil activo (ADR-EVO-16) en `WO-EVO-21`.
- **Estado:** `RESOLVED_AND_VERIFIED` (Implementado en `src/mcp.ts` L1670-1702; verificado en `tests/mcp-security.test.ts` 9/9 PASS).

---

#### DEBT-RET-02: Bypass de MiniSearch en Modo JSON y Dominios Hardcodeados (GAP-RET-01 / GAP-ISO-01)
- **Ámbito:** Motor de Búsqueda / Aislamiento Multidominio.
- **Evidencia:** Auditado en WO-EVO-20 y re-auditado en AE-001. MiniSearch fue cableado en `StorageEngine` para JSON en WO-EVO-22, pero `knownDomains` seguía presente en `scoped-context-pack.ts` y `knowledge-tms-subsystem.ts`.
- **Resolución AE-002 (2026-12-23):** Eliminación total de `knownDomains` en `src/` (0 ocurrencias verificadas); aislamiento dinámico fail-closed probado con identificadores arbitrarios en `tests/ae002-remediation-verification.test.ts`.
- **Estado:** `RESOLVED_AND_VERIFIED` (Cerrado completamente en AE-002).

---

#### DEBT-TMS-01: Desconexión de Persistencia Atómica en TMS (GAP-TMS-01)
- **Ámbito:** TMS / Persistencia.
- **Evidencia:** Auditado en WO-EVO-20. `KnowledgeTMSSubsystem` maneja su persistencia interna mediante escrituras JSON que no aprovechan de forma homogénea las garantías de `robustAtomicWriteFileSync`.
- **Impacto:** Riesgo residual de inconsistencia en metadatos de madurez de conocimiento ante bloqueos de archivos en Windows.
- **Prioridad:** `P2` (Media).
- **Propuesta de Resolución:** Reemplazar llamadas directas por el adaptador atómico unificado.
- **Estado:** `OPEN` (Programado para WO-EVO-21 / Saneamiento TMS).

---

#### DEBT-TST-01: Ausencia de Directorio Canónico `tests/` en el Raíz (GAP-TEST-01)
- **Ámbito:** Calidad y Verificación Continua.
- **Evidencia:** Auditado en WO-EVO-20. No existe un directorio `tests/` o `test/` en el árbol raíz de Git. Todas las suites de pruebas unitarias e integración se encuentran dispersas bajo `.work/experiments/`, que está explícitamente ignorado por `.gitignore`.
- **Impacto:** Imposibilidad de ejecutar pruebas estandarizadas en entornos CI limpios sin reconstruir arneses temporales; las pruebas no quedan versionadas en los releases oficiales.
- **Prioridad:** `P1` (Alta).
- **Riesgo:** Regresiones inadvertidas al evolucionar el código sin un arnés formal de testing en Git.
- **Propuesta de Resolución:** Crear `tests/` canónico con suites estructuradas e integrarlo en `npm test` y CI.
- **Resolución AE-002 (2026-12-23):** `tests/` cuenta con 15 suites canónicas conectadas a `npm test` (`scripts/run-canonical-tests.js`), `npm run test:coverage` (`scripts/measure-coverage.js` con V8 nativo) y `.github/workflows/ci.yml` usando `tsx` en `devDependencies`.
- **Estado:** `RESOLVED_AND_VERIFIED` (Cerrado completamente en AE-002).

---

#### DEBT-DIS-01: Procedencia SLSA Asignada a Working Tree a la Espera del Commit Oficial
- **Ámbito:** Cadena de Suministro / Distribución.
- **Evidencia:** Identificado en WO-EVO-13. El commit local `5f91441` no contiene el código de `1.0.0` (tenía versión `0.4.0`), por lo que la procedencia formal del candidato actual proviene del árbol de trabajo (*working tree*).
- **Impacto:** El manifiesto de procedencia SLSA no puede apuntar a un commit final inmutable hasta que el operador humano ejecute el commit formal de release.
- **Prioridad:** `P0` (Crítica para el paso de publicación, no bloqueante para el desarrollo interno).
- **Riesgo:** Si no se enmienda el manifiesto al hacer el commit, la atestación de procedencia apuntará a un commit desfasado.
- **Propuesta de Resolución:** El runbook de autorización humana incluye el paso explícito: `git commit`, `node scripts/generate-release-manifest.js`, `git commit --amend --no-edit`.
- **Estado:** `READY_FOR_HUMAN_TRIGGER` (Preparado y documentado en el runbook de WO-EVO-13).

---

#### DEBT-DOC-01: Residuos Documentales en Archivos de Evidencias Anteriores
- **Ámbito:** Documentación Histórica.
- **Evidencia:** Algunos informes en `.work/evidence/` y borradores históricos mencionan nombres de carpetas antiguas (`C:\OpenMemory`) o tamaños preliminares desfasados.
- **Impacto:** Nulo en tiempo de compilación o runtime; menor sobrecarga cognitiva en análisis forenses.
- **Prioridad:** `P3` (Baja).
- **Riesgo:** Confusión para agentes que lean archivos sin verificar fechas de vigencia.
- **Propuesta de Resolución:** La consolidación de la gobernanza en `C:\Evocara\Workflow\` establece los 8 documentos canónicos como la única fuente de verdad vigente, relegando `.work/reports/` a archivo histórico inmutable.
- **Estado:** `MITIGATED` (Resuelto por la consolidación de la Fase 1).

---

### 3. Actualización de Gobernanza y Pendientes (AE-005 — 2026-12-23)

- **`ADR-EVO-16` y `ADR-EVO-17`:** Ratificados expresamente como **`ACCEPTED`** por el responsable humano del proyecto el 2026-12-23 (posterior a AE-004). La hipertrofia de fachada en `src/storage.ts` (5.060 LOC) queda formalmente catalogada como deuda técnica controlada y diferida a `v2.0.0` (`DEFERRED_POST_V1`).
- **Pendientes técnicos abiertos (no bloqueantes para consolidación `v1.0.0`):**
  1. `DEBT-SEC-DEV-01`: 3 avisos upstream en `devDependencies` (`@opencode-ai/plugin` -> `effect`/`toml`, excluidos del paquete distribuido; `npm audit --omit=dev` = 0).
  2. `DEBT-CI-REMOTE-01`: Evidencia real de la matriz Linux (`ubuntu-latest`) y macOS (`macos-latest`) en GitHub Actions pendiente de autorización humana de `git push`.
  3. `DEBT-V2-FACADE-01`: Simplificación estructural de `StorageEngine` (`5.060 LOC`) y unificación de `knowledge-tms.ts` + `knowledge-tms-subsystem.ts` (`2.870 LOC`) planificadas para `v2.0.0` conforme a `ADR-EVO-17`.
  4. `DEBT-HYGIENE-01`: Conservación total vigente por política AE-005 (0 borrados/movimientos de los archivos untracked e históricos).

