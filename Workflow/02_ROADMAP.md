# Master Roadmap — Evocara
## Plan Director y Estado de Fases Arquitectónicas

---

### 1. Resumen Ejecutivo del Estado del Roadmap

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           ESTADO GLOBAL DE FASES                                │
│                                                                                 │
│  [FASE R0-R8]  Maduración de Arquitectura y Descomposición ──► [ COMPLETADA ]   │
│  [FASE 0]      Cierre Forense y Reproducible v1.0.0 LTS    ──► [ CERRADA* ]     │
│  [FASE 1]      Reorganización de Workspace y Gobernanza    ──► [ COMPLETADA ]   │
│  [FASE 2]      Auditoría de Alcance y Simplificación       ──► [ COMPLETADA** ] │
│  [FASE 3]      Endurecimiento de Persistencia y Núcleo     ──► [ CONSOLIDADA ]  │
│  [FASE 4]      Evaluación OSS, Benchmark y Multiconsumidor ──► [ COMPLETADA ]   │
│  [WO-EVO-20]   Auditoría Visión Original & Brechas         ──► [ AUDITADA ]     │
│  [FASE 2.1]    Racionalización, SSOT y Poda de Federación  ──► [ COMPLETADA ]   │
│  [FASE 5]      Recuperación Contextual y Aislamiento (WO22)──► [ COMPLETADA ]   │
│  [FASE 6]      Validación Multiconsumidor y LTS (WO-EVO-23)──► [ COMPLETADA ]   │
│  [WO-EVO-24]   Pre-Release Governance & Autorización LTS   ──► [ VERIFICADA ]   │
│  [WO-EVO-25]   Cierre de Gobernanza y Congelación Contratos──► [ COMPLETADA*** ]│
│                                                                                 │
│  * Fase 0 cerrada técnicamente; publicación sujeta a autorización humana.       │
│  ** Fase 2 y WO-EVO-20 dictaminaron: VISION_NOT_YET_ACHIEVED (superada en F5-F6)│
│  *** WO-EVO-25 completada: Contratos congelados en 09_PUBLIC_CONTRACTS_V1.md.   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

### 2. Detalle de Fases

#### Fase R0 – R8: Maduración de Arquitectura y Candidato v1.0.0 LTS
- **Objetivo:** Refactorizar la arquitectura monolítica original, desacoplar subsistemas (TMS, Workstream Tasks), aislar la complejidad de federación (Lazy Federation), integrar MiniSearch y preparar el candidato formal v1.0.0 LTS.
- **Estado:** `COMPLETED`.
- **Evidencia de Cierre:** Informes técnicos `docs/audits/EVOCARA_R6_*`, `EVOCARA_R7_*`, `EVOCARA_V1_LTS_RELEASE_CERTIFICATION_2026-11-07.md`.
- **Salida:** 69 archivos TypeScript en `src/`, 10 subpath exports, 8 herramientas MCP curadas.

---

#### Fase 0: Cierre Forense y Reproducible del Release v1.0.0
- **Objetivo:** Resolver inconsistencias de procedencia SLSA, reconciliar discrepancias documentales de tamaño, certificar la reproducibilidad binaria bit a bit, validar el consumo externo y preparar el staging hermético.
- **Estado:** `CLOSED_TECHNICALLY — AWAITING_HUMAN_AUTHORIZATION`.
- **Dictamen:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`.
- **Criterios Cumplidos:**
  - Integridad SHA-256 verificada: Tarball `evocara-1.0.0.tgz` (`370bcff0...`), SBOM (`48fb5d04...`), Manifiesto (`5103fa...`).
  - Procedencia aclarada: Working tree post-R8.
  - Reproducibilidad binaria: 100 % idéntica bit a bit en dos sandboxes limpios independientes.
  - Smoke test de consumidor externo: 10/10 subpath exports e instanciación de `StorageEngine` verificados.
  - Staging Git explícito: 100 entradas preparadas en el índice (81 añadidos, 19 modificados).
- **Condiciones Externas Pendientes (Requieren Autorización Humana):**
  1. Ejecución del commit de release.
  2. Firma criptográfica / push a `origin master`.
  3. Creación y push del git tag `v1.0.0`.
  4. Publicación en el registro público de npm (`npm publish`).
  5. Creación de GitHub Release con atestación SLSA.
- **Evidencia de Cierre:** `Workflow/history/WO-EVO-13-RELEASE-CLOSURE.md`.

---

#### Fase 1: Reorganización del Workspace y Consolidación de la Gobernanza
- **Objetivo:** Establecer `C:\Evocara` como único workspace canónico, crear el espacio de investigación `OSS/`, unificar la gobernanza en `Workflow/` sin duplicados contradictorios, preservar el índice de Git y cambios locales intactos, y asegurar reversibilidad total con `C:\OpenMemory` intacto.
- **Estado:** `COMPLETED` (`PHASE_1_COMPLETED_WITH_EXTERNAL_PENDING`).
- **Criterios Cumplidos:**
  - Workspace canónico `C:\Evocara` operativo y funcional.
  - Respaldo pre-migración verificado con restauración al 100 % en sandbox temporal.
  - Preservación exacta del índice Git (100 entradas staged, 15 unstaged modified).
  - Espacio `OSS/` estructurado (`repositories/`, `evaluations/`, `reports/`, `OSS_REGISTRY.md`).
  - Gobernanza unificada en `Workflow/` (8 documentos canónicos + historial).
  - Verificación CI de empaquetado y compilación TypeScript limpios (0 errores).
  - `C:\OpenMemory` y copia de descargas intactos.
- **Evidencia de Cierre:** `Workflow/WO-EVO-14-WORKSPACE-GOVERNANCE.md` y `Workflow/WORKSPACE_MIGRATION_MANIFEST.md`.

---

#### Fase 2: Auditoría de Alcance y Simplificación Arquitectónica
- **Objetivo:** Auditar el código físico en `src/`, contrastar los Hitos G50–G56 con el Project Charter, evaluar los 16 gestores federados, inspeccionar `StorageEngine` y subsistemas R6, reconciliar el catálogo MCP (8 curadas vs 88 completas), medir huella de arranque y definir la arquitectura objetivo simplificada.
- **Estado:** `COMPLETED_WITH_PENDING_DECISIONS` (`WO-EVO-15`).
- **Criterios Cumplidos:**
  - Inventario clasificado de los 69 módulos de `src/` (CORE, ADAPTER, OPTIONAL, EXPERIMENTAL, REMOVE).
  - Auditoría de los 16 gestores federados (8.210 LOC, 24 archivos de estado artificiales).
  - Identificación de conflicto de persistencia entre `StorageEngine` y `StageEngine` (`project-state.json` vs `stage-state.json`).
  - Mediciones empíricas de arranque en frío y consumo de memoria.
  - Registro de propuestas formales ADR-EVO-14 a ADR-EVO-18.
- **Evidencia de Cierre:** `Workflow/WO-EVO-15-ARCHITECTURE-SCOPE-AUDIT.md` y `Workflow/WO-EVO-15-ARCHITECTURE-INVENTORY.md`.

---

#### Fase 2.1: Racionalización de Código, Poda de Federación y Unificación SSOT
- **Objetivo:** Ejecutar la refactorización física derivada de WO-EVO-15: retirar los gestores federados de `src/storage/domains/`, preservar `StageEngine` como adaptador de flujo mediante inyección de dependencias (`StorageEngine`) y consolidar `.openmemory/project-state.json` como Fuente Única de Verdad (SSOT).
- **Estado:** `COMPLETED` (Ejecutada y verificada formalmente bajo `WO-EVO-21`).
- **Resolución:** SSOT consolidado en `project-state.json`; `stage-state.json` migrado y retirado; `StageEngine` refactorizado sin estado propio; 20 archivos federados archivados en `archive/federated-domains/`.

---

#### Fase 3: Endurecimiento de Persistencia, Concurrencia y Fiabilidad del Núcleo
- **Objetivo:** Mitigar bloqueos intermitentes de archivos en Windows mediante estrategias atómicas robustas (patrón `write-file-atomic`), fsync transaccional, recuperación automática de locks huérfanos, validación de paridad JSON/SQLite, seguridad de rutas y ciclo de vida TMS.
- **Estado:** `CORE_HARDENED_AND_VERIFIED` (`WO-EVO-16` y `WO-EVO-18`).
- **Criterios Cumplidos en Caracterización y Cierre de Deudas:**
  - Resolución empírica de `DEBT-PER-01`: Función `robustAtomicWriteFileSync` con fsync y 25 reintentos en `JsonFileStorageAdapter` (Suite 18/18 PASS: TEST-A1 a TEST-A8).
  - Resolución empírica de `DEBT-BKUP-01`: Extensión de `BackupManager` a `researches/*.json` con hash SHA-256 y compatibilidad legacy (Suite 18/18 PASS: TEST-B1 a TEST-B10).
  - Validación de persistencia atómica en Windows y purga de huérfanos (Suite B: 7/7 PASS).
  - Exclusión mutua de cerrojos y revocación de stale locks (Suite C: 4/4 PASS).
  - Resiliencia ante JSON truncado, archivos de 0 bytes y backup restore (Suite D: 4/4 PASS).
  - Restauración E2E y preflight criptográfico SHA-256 (Suite E: 2/2 PASS).
  - Paridad lógica 100% JSON/SQLite e idempotencia en 11 tablas (Suite F: 2/2 PASS).
  - Neutralización de 9/9 vectores de Path Traversal y Prompt Injection fencing (Suite G: 3/3 PASS).
  - Supersedencia de decisiones, detección de contradicciones y MADR (Suite H: 3/3 PASS).
  - Calidad de recuperación: Precision@1 = 1.0, supresión K=0 y latencia MiniSearch < 50ms (Suite I: 5/5 PASS).
- **Condicionante para Cierre Arquitectónico Total:** Ejecución física de la Fase 2.1 (poda de los 16 gestores federados tras autorización humana).
- **Evidencias:** `Workflow/WO-EVO-16-MEMORY-CORE-ROBUSTNESS.md`, `Workflow/WO-EVO-16-ROBUSTNESS-TEST-MATRIX.md`, `Workflow/WO-EVO-18-MEMORY-CORE-RELIABILITY.md` y `Workflow/WO-EVO-18-CORE-ROBUSTNESS-AND-ARCHITECTURAL-GATES.md`.

---

#### Fase 4: Evaluación OSS, Benchmark Independiente y Validación Multiconsumidor
- **Objetivo:** Investigación y evaluación comparativa de soluciones OSS de memoria (MemPalace, Mem0, Graphiti), benchmark cuantitativo independiente de 500 documentos (MiniSearch vs BM25 nativo vs SQLite FTS5), auditoría de persistencia y validación de integración multiconsumidor mediante el protocolo estándar MCP y adaptadores externos.
- **Estado:** `COMPLETED` (`PHASE_4_COMPLETED` bajo WO-EVO-18).
- **Criterios Cumplidos:**
  - Evaluación bajo 12 dimensiones de MemPalace, Mem0 y Graphiti con decisiones formales (`ADAPT_PATTERN`, `KEEP_AS_REFERENCE`, `REJECT`).
  - Benchmark independiente sobre 500 documentos y 30 consultas: MiniSearch (p50: 0.52ms), FTS5 (p50: 0.35ms, p99: 2.76ms), BM25 nativo (100% K=0 precisión).
  - Auditoría de persistencia atómica: ratificación de la autosuficiencia de `PersistenceEngine` y descarte de la dependencia externa `write-file-atomic`.
  - Validación de integración en vivo sobre transporte STDIO con cliente MCP estándar y `ClaudeCodeAdapter` (9/9 PASS).
  - Actualización de `OSS/OSS_REGISTRY.md` con las 5 evaluaciones concluidas.
- **Evidencia de Cierre:**
  - `OSS/evaluations/WO-EVO-18-OSS-COMPONENT-EVALUATION.md`
  - `OSS/evaluations/WO-EVO-18-RETRIEVAL-BENCHMARK.md`
  - `OSS/evaluations/WO-EVO-18-PERSISTENCE-EVALUATION.md`
  - `OSS/evaluations/WO-EVO-18-SECOND-CONSUMER-VALIDATION.md`
  - `OSS/reports/WO-EVO-18-PHASE-4-REPORT.md`

---

#### Auditoría WO-EVO-20: Auditoría Integral de Alineación Arquitectónica y Visión Original
- **Objetivo:** Auditar exhaustivamente la alineación de Evocara con su visión fundacional, contrastar la evidencia física del repositorio contra los reportes históricos, catalogar brechas arquitectónicas y emitir la dirección estratégica recomendada.
- **Estado:** `AUDIT_COMPLETED` (Dictamen Oficial: `VISION_NOT_YET_ACHIEVED`).
- **Hallazgos Clave:**
  1. *Desviación por Federación:* 15.300+ LOC (35,3 % de `src/`) dedicados a orquestación y consenso bizantino no canónicos.
  2. *Bifurcación de SSOT:* `StageEngine` compite con `StorageEngine` y crea race conditions entre `project-state.json` y `stage-state.json`.
  3. *Motor de Búsqueda:* `MiniSearch` se ignora en el flujo de consulta JSON por defecto, ejecutando un escaneo O(N).
  4. *Fuga de Herramientas MCP:* 88 herramientas internas ejecutables a través de `CallTool` sin verificación de perfil.
- **Evidencias:**
  - `Workflow/09_AUDIT_VISION_ALIGNMENT.md`
  - `Workflow/10_ARCHITECTURE_GAP_REGISTER.md`

---

#### Fase 2.1 / WO-EVO-21: Racionalización Arquitectónica, Unificación SSOT y Poda de Federación
- **Objetivo:** Ejecutar la poda controlada de los 16 gestores federados de `src/storage/domains/`, archivar la investigación histórica en `archive/federated-domains/`, resolver la duplicación de `StorageEngine`/`StageEngine`, unificar el SSOT en `project-state.json`, establecer una suite versionada en `tests/` y estabilizar el empaquetado CI.
- **Estado:** `COMPLETED_AND_VERIFIED` (`WO-EVO-21`, 2026-11-09).
- **Criterios Cumplidos:**
  - Bloque 0: Procedencia de `C:\Evocara` reconstruida y demostrada (Opción B/D con HEAD 5f91441 y snapshot SHA-256 verificado).
  - Bloque 1: Suite reproducible versionada en `tests/` con 5 suites fundamentales (84/84 tests PASS: persistencia, SQLite, MiniSearch, path security, locks multi-proceso).
  - Bloque 2: Inventario de responsabilidades y dependencias completado.
  - Bloque 3: SSOT unificado en `project-state.json`, `StageEngine` adaptado con inyección de `StorageEngine`, `stage-state.json` purgado y migrado (7/7 tests PASS en `tests/state-unification.test.ts`).
  - Bloque 4: Desincorporación física de 20 archivos federados de `src/`, preservados en `archive/federated-domains/`; depuración de `src/storage.ts`, `src/cli.ts` y `src/mcp.ts`.
  - Bloque 5: Verificación OSS-First de MiniSearch con soporte de acentos y typos (14/14 tests PASS).
  - Bloque 6: TypeScript limpio (`npx tsc --noEmit` 0 errores) y empaquetado verificado con `scripts/ci-verify-package.js` (6/6 PASS).
- **Evidencias:** `Workflow/WO-EVO-21.md`, `tests/`.

---

#### Fase 5 / WO-EVO-22: Recuperación Contextual, Aislamiento Multi-Proyecto y Seguridad MCP
- **Objetivo:** Cerrar las brechas funcionales restantes identificadas en WO-EVO-20: cableado estricto de `MiniSearch` en modo JSON (`GAP-RET-01`), bloqueo riguroso de `CallTool` en MCP a las 8 herramientas curadas (`GAP-SEC-01`), aislamiento contextual multi-proyecto dinámico y hermético (`GAP-ISO-01`) y validación de captura selectiva.
- **Estado:** `COMPLETED — EMPIRICALLY_VERIFIED (100% PASS: 122/122 checks)`.
- **Evidencias:** `Workflow/WO-EVO-22.md`, `tests/lexical-query-integration.test.ts`, `tests/mcp-authorization-guard.test.ts`, `tests/multi-project-isolation.test.ts`.

---

#### Fase 6 / WO-EVO-23: Validación Multiconsumidor, Estabilización de Contratos y Certificación LTS v1.0.0
- **Objetivo:** Demostrar operabilidad multiconsumidor real, verificar continuidad de memoria entre sesiones/procesos, certificar los 10 subpath exports públicos, validar el empaquetado determinista en sandbox limpio sin repo y dejar el candidato LTS v1.0.0 listo para autorización humana.
- **Estado:** `COMPLETED — EMPIRICALLY_VERIFIED (100% PASS)`.
- **Dictamen Final:** `READY_FOR_HUMAN_RELEASE_AUTHORIZATION`.
- **Criterios Cumplidos:**
  1. *Matriz Multiconsumidor Verificada:* OpenCode (`VERIFIED_LIVE`), Claude Code (`VERIFIED_LIVE`), Cline (`VERIFIED_BY_CONTRACT_TEST`), Antigravity (`VERIFIED_LIVE`), y Cliente Estándar MCP over STDIO/InMemory (`VERIFIED_LIVE`) (11/11 checks PASS en `tests/multi-consumer-integration.test.ts`).
  2. *Continuidad y Métricas TMS Demostradas:* Continuidad de decisiones entre consumidores heterogéneos, evolución con supersedencia TMS (Precision@1 = 1.0, 0% contaminación), aislamiento estricto (0% fuga) y persistencia cold-start ante crash (4/4 escenarios PASS en `tests/memory-continuity-scenarios.test.ts`).
  3. *Contratos Públicos y Subpath Exports:* 10/10 subpath exports de `package.json` verificados sin fugas ni dependencias rotas (10/10 PASS en `tests/subpath-contracts.test.ts`).
  4. *Empaquetado y Sandbox Limpio:* Tarball histórico `.work/artifacts/evocara-1.0.0.tgz` catalogado como `RELEASE_ARTIFACT_STALE`; nuevo tarball generado y probado en sandbox limpio (`npm install` externo + smoke script + binario CLI), catalogado como `RELEASE_ARTIFACT_VALIDATED` (5/5 PASS en `tests/lts-clean-packaging.test.ts`).
  5. *Reconciliación Documental:* Docs de MCP corregidos (nota sobre CallTool eliminada; guardián `GAP-SEC-01` documentado); SSOT confirmado en `project-state.json`; `StageEngine` aclarado como adaptador DI.
- **Evidencias:** `Workflow/WO-EVO-23.md`, `tests/multi-consumer-integration.test.ts`, `tests/memory-continuity-scenarios.test.ts`, `tests/subpath-contracts.test.ts`, `tests/lts-clean-packaging.test.ts`.

---

#### WO-EVO-24: Pre-Release Governance, Reconciliación de Evidencias y Preparación de Autorización Humana v1.0.0 LTS
- **Objetivo:** Ejecutar el último control técnico y documental de release: auditar el estado forense de Git (100 staged + 48 unstaged), verificar los 152 checks totales y los 130 checks en `tests/`, evaluar la correspondencia criptográfica de artefactos (`RELEASE_ARTIFACT_STALE` en `.work/artifacts/` vs `RELEASE_ARTIFACT_VALIDATED` de 581 KB), preparar los expedientes de decisión para `ADR-EVO-16` y `ADR-EVO-17`, auditar el procedimiento de publicación y emitir el dictamen formal para el operador humano.
- **Estado:** `COMPLETED — EMPIRICALLY_VERIFIED`.
- **Dictamen Final:** **`READY_WITH_DOCUMENTED_LIMITATIONS`** (Candidato técnicamente apto para publicación bajo autorización humana).
- **Criterios Cumplidos:**
  1. *Auditoría Forense Git:* Confirmados exactamente 100 archivos en el staged index y 48 archivos modificados en working tree correspondientes a la poda de 18 módulos federados y a la unificación de SSOT.
  2. *Desglose Exacto de Pruebas:* Verificados 130 checks en las 13 suites canónicas de `tests/`, 6 checks en `scripts/ci-verify-package.js` y 19 checks en scripts de hardening (155 checks verificados en total).
  3. *Certificación Criptográfica de Artefactos:* Identificada la necesidad de regenerar el tarball y manifiesto en `.work/artifacts/` mediante `npm pack` y `generate-release-manifest.js` durante la secuencia de release.
  4. *Expediente de Decisiones:* Elaboradas las fichas de decisión para `ADR-EVO-16` (Guardián MCP) y `ADR-EVO-17` (Racionalización de StorageEngine).
  5. *Procedimiento de Publicación Seguro:* Secuencia paso a paso trazable y libre de riesgos documentada para el operador.
- **Evidencias:** `Workflow/WO-EVO-24.md`.

---

#### WO-EVO-25: Cierre de Gobernanza Arquitectónica, Resolución de ADR y Congelación de Contratos Públicos v1.0.0 LTS
- **Objetivo:** Resolver las ambigüedades arquitectónicas de `ADR-EVO-16` y `ADR-EVO-17`, reconstruir y normalizar la matriz canónica del catálogo MCP (8 herramientas curadas con prefijos, esquemas y auto-enrollment), congelar los contratos públicos de v1.0.0 LTS en un documento normativo de referencia y reconciliar toda la documentación del repositorio.
- **Estado:** `COMPLETED — GOVERNANCE_FROZEN`.
- **Criterios Cumplidos:**
  1. *ADR-EVO-16 Resuelto:* Explicada su relación de extensión y blindaje sobre `ADR-EVO-04`; formalizada la matriz canónica de 8 herramientas curadas con normalización de prefijos (`openmemory_`, `evocara_`, `dual`), guardián de autorización en runtime y auto-enrollment; recomendación de ratificación como `ACCEPTED`.
  2. *ADR-EVO-17 Resuelto:* Evaluada su relación con `ADR-EVO-02`; congelada la fachada pública de `StorageEngine` para v1.0.0 LTS para no romper compatibilidad SemVer 1.x; delimitada la deuda técnica tolerable (métodos de delegación) de los defectos críticos; refactorizaciones destructivas diferidas a v2.0.0; recomendación de ratificación acotada como `ACCEPTED`.
  3. *Contratos Públicos Congelados:* Creado el documento normativo canónico `Workflow/09_PUBLIC_CONTRACTS_V1.md` cubriendo paquete, subpath exports, MCP, persistencia, adaptadores y SemVer.
  4. *Aclaración Histórica de Herramientas:* Resuelto el origen del mensaje "29 MCP tools" (cadena estática hardcodeada en `ci-verify-package.js`) y de "88 herramientas" (catálogo previo de federación y consenso ya retirado).
  5. *Preservación Estricta de Git:* 100 archivos en el índice staged preservados intactos; cero commits o push.
- **Evidencias:** `Workflow/09_PUBLIC_CONTRACTS_V1.md`, `Workflow/WO-EVO-25.md`.

---

#### WO-EVO-26: Validación Final de Código, Build y Compatibilidad Multiconsumidor para Evocara v1.0.0 LTS
- **Objetivo:** Ejecutar la auditoría final del Bloque B (Código y compatibilidad): validar la concordancia exacta entre código fuente, build y paquete npm, realizar la regresión integral de pruebas, purgar residuos de empaquetado y delimitar empíricamente el nivel de soporte de los consumidores soportados (OpenCode, Claude Code, Antigravity, Cline, MCP Estándar, Cursor).
- **Estado:** `COMPLETED — EMPIRICALLY_VERIFIED (100% PASS)`.
- **Dictamen Final:** **`READY_WITH_DOCUMENTED_LIMITATIONS`** / **`READY_FOR_HUMAN_RELEASE_AUTHORIZATION`**.
- **Criterios Cumplidos:**
  1. *Concordancia Código / Build / Paquete:* Identificados y eliminados 60 archivos compilados huérfanos de módulos federados en `dist/` pre-poda; compilación limpia ejecutada con 147 archivos en `dist/` mapeados 1:1 a los 49 `.ts` de `src/`; tarball limpio verificado con exactamente 160 archivos y 464.118 bytes (SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`). Cero fugas de código federado.
  2. *Corrección y Estabilización MCP:* Subsanada la falta de auto-enrollment transparente de sesiones en mutaciones curadas (`record_knowledge`, `update_handoff`) en `src/mcp.ts` conforme a `ADR-EVO-16`; agregada cabecera esperada en `openmemory_analyze_knowledge_tms`.
  3. *Regresión Integral de Pruebas:* 13 suites canónicas ejecutadas con 146/146 checks aprobados (100% PASS); verificador CI completado con 6/6 checks PASS (`scripts/ci-verify-package.js`).
  4. *Matriz Multiconsumidor Auditada:* OpenCode (`VERIFIED_LIVE`), Claude Code (`VERIFIED_LIVE`), Antigravity (`VERIFIED_LIVE`), Cliente MCP Estándar (`VERIFIED_LIVE`), Cline (`VERIFIED_BY_CONTRACT_TEST` con limitación explícita de `autoApprove` en UI), Cursor clasificado con evidencia directa como `MCP_COMPATIBLE_NOT_CERTIFIED`.
  5. *Preservación Absoluta de Git:* Verificados exactamente 100 archivos en el staged index (intactos); cero operaciones destructivas de Git.
- **Evidencias:** `Workflow/WO-EVO-26.md`, `tests/`.

---

#### WO-EVO-27: Generación, Certificación y Trazabilidad de Artefactos de Release v1.0.0 LTS
- **Objetivo:** Ejecutar la auditoría y certificación formal del Bloque C (Artefactos y procedencia): regenerar el tarball candidate, el SBOM CycloneDX 1.5 y el manifiesto SLSA v1.0, verificar paridad de hashes independiente, realizar pruebas de manipulación negativa, validar la instalación externa de caja negra y establecer la vinculación exacta con las referencias Git.
- **Estado:** `COMPLETED — ARTIFACTS_VERIFIED (100% PASS)`.
- **Dictamen Final:** **`ARTIFACTS_VERIFIED_PENDING_FINAL_COMMIT_TAG`** / **`READY_FOR_HUMAN_RELEASE_AUTHORIZATION`**.
- **Criterios Cumplidos:**
  1. *Artefactos de Release Regenerados:* `evocara-1.0.0.tgz` (464.118 bytes, SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`), `evocara-1.0.0.cdx.json` (42.342 bytes, SHA-256 `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60`), `evocara-1.0.0-manifest.json` (3.016 bytes, SHA-256 `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba`).
  2. *Integridad Criptográfica Cruzada:* Coincidencia 100% de SHA-256 y tamaño entre los 3 artefactos; prueba de manipulación negativa superada con rechazo fail-closed inmediato.
  3. *Preservación Histórica:* Evidencia pre-poda respaldada en `historical-stale-v1.0.0/` preservando hashes bit a bit.
  4. *Consumo Externo en Sandbox:* Instalación limpia sin dependencias de desarrollo y smoke test verificado al 100%.
  5. *Procedencia Git Auditada:* Identificado HEAD `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`; confirmada la ausencia de commit y tag formal de release, declarando la dependencia explícita de autorización humana.
  6. *Gobernanza Git Inviolable:* Exactamente 100 archivos en el índice staged preservados intactos; cero commits, tags o publicaciones no autorizadas.
- **Evidencias:** `Workflow/WO-EVO-27.md`, `.work/artifacts/evocara-1.0.0.tgz`, `.work/artifacts/evocara-1.0.0.cdx.json`, `.work/artifacts/evocara-1.0.0-manifest.json`.

---

#### WO-EVO-28: Cierre Controlado de Git y Publicación Trazable de Evocara v1.0.0 LTS
- **Objetivo:** Ejecutar la preparación final del Bloque D (Git y publicación): realizar la reconciliación forense del repositorio Git, auditar los cambios staged (100 archivos), unstaged (48 archivos) y untracked, verificar build, suites versionadas (146 checks) y verificador CI (6 checks), inspeccionar paridad 1:1 de `dist/`, auditar estado de firma, preservar las decisiones pendientes de `ADR-EVO-16` y `ADR-EVO-17`, y proveer el plan determinista de publicación para el operador humano sin ejecutar operaciones irreversibles.
- **Estado:** `COMPLETED — RELEASE_READY_FOR_HUMAN_APPROVAL`.
- **Dictamen Final:** **`RELEASE_READY_FOR_HUMAN_APPROVAL`**.
- **Criterios Cumplidos:**
  1. *Reconciliación Forense de Git:* HEAD `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`; identificados exactamente 100 archivos staged preservados intactos, 48 archivos unstaged (20 eliminaciones de dominios federados y 28 modificaciones de código/estado) y 704 untracked.
  2. *Verificación de Código y Build:* `npx tsc --noEmit` completado con 0 errores; 146/146 checks en 13 suites versionadas aprobados (100% PASS); `scripts/ci-verify-package.js` aprobado con 6/6 checks PASS (Win32). Total: 153/153 checks PASS.
  3. *Inspección Limpia de dist/:* Mapeo exacto 1:1 entre los 49 archivos TypeScript de `src/` y los 49 archivos JavaScript compilados en `dist/`; 0 archivos huérfanos.
  4. *Artefactos Certificados:* `evocara-1.0.0.tgz` (464.118 bytes, SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`), `evocara-1.0.0.cdx.json` (42.342 bytes) y `evocara-1.0.0-manifest.json` (3.016 bytes). Verificados por `scripts/verify-release-artifact.js` (EXIT 0).
  5. *Preservación de Gobernanza Humana:* `ADR-EVO-16` y `ADR-EVO-17` mantenidos como `PROPOSED_PENDING_HUMAN_DECISION` con recomendaciones técnicas fundamentadas.
  6. *Plan de Publicación Determinista:* Guía paso a paso documentada para el operador humano para staging selectivo, commit formal firmado, push, tag `v1.0.0`, npm publish y GitHub Release, sin ejecutar ninguna acción irreversible de forma automatizada.
- **Evidencias:** `Workflow/WO-EVO-28.md`.

---

#### WO-EVO-29: Preflight Final, Reconciliación de Release y Preparación de Autorización Humana para Evocara v1.0.0 LTS
- **Objetivo:** Ejecutar la verificación final integral previa a la publicación: contrastar las afirmaciones de WO-EVO-25 a WO-EVO-28 con el repositorio real, aclarar la disponibilidad de WO-EVO-27, auditar la correspondencia entre contratos, código, compilación y artefactos, y entregar un expediente unívoco de autorización humana con el runbook explícito de publicación.
- **Estado:** `COMPLETED — READY_FOR_HUMAN_RELEASE_AUTHORIZATION`.
- **Dictamen Final:** **`READY_FOR_HUMAN_RELEASE_AUTHORIZATION`**.
- **Criterios Cumplidos:**
  1. *Aclaración y Respaldo Canónico:* Verificada la presencia de `Workflow/WO-EVO-27.md` y `WO-EVO-28.md`, y la vigencia física inalterable de los tres artefactos certificados en `.work/artifacts/`.
  2. *Validación Técnica Integral:* 153/153 checks verificados (100% PASS), 0 errores TypeScript, 0 huérfanos en `dist/`.
  3. *Manifiesto de Release y Exclusiones:* Construida la lista explícita de archivos incluidos, las 20 eliminaciones federadas requeridas y la delimitación de exclusiones locales (`.openmemory/`, `.work/`).
  4. *Expediente de Ratificación Humana:* Documentados los campos formales de ratificación para `ADR-EVO-16`, `ADR-EVO-17` y la autorización de publicación v1.0.0 LTS.
  5. *Integridad Absoluta de Staging:* Staged index preservado exactamente en 100 archivos; cero operaciones irreversibles ejecutadas.
- **Evidencias:** `Workflow/WO-EVO-29.md`.

---

#### WO-EVO-30: Cierre de Condiciones de Release y Preparación Final de Evocara v1.0.0 LTS
- **Objetivo:** Resolver formalmente las condiciones de release pendientes: registrar la ratificación definitiva de `ADR-EVO-16` y `ADR-EVO-17` como `ACCEPTED` aprobada por el responsable del proyecto, auditar la correspondencia y reproducibilidad de artefactos, estructurar la allowlist exacta archivo por archivo del commit de release, delimitar la matriz de compatibilidad y runbook de publicación sin ejecutar ninguna acción irreversible.
- **Estado:** `COMPLETED — READY_FOR_HUMAN_RELEASE_AUTHORIZATION`.
- **Dictamen Final:** **`READY_FOR_HUMAN_RELEASE_AUTHORIZATION`** (con limitaciones documentadas para Cline y Cursor).
- **Criterios Cumplidos:**
  1. *Ratificación Humana Registrada:* `ADR-EVO-16` y `ADR-EVO-17` actualizados formalmente a `ACCEPTED` en `Workflow/03_ARCHITECTURE_DECISIONS.md` y `docs/architecture/ARCHITECTURE_DECISION_REGISTER.md` con alcance y justificación.
  2. *Reconciliación Documental Completa:* Aclarada la consistencia física de WO-EVO-27 y contrastados todos los contratos públicos con la implementación en `src/`.
  3. *Allowlist Exacta Archivo por Archivo:* Delimitados los 49 archivos de `src/`, 13 suites de `tests/`, 29 documentos de `Workflow/`, tooling de `scripts/`, configuraciones y las 20 eliminaciones de dominios federados podados.
  4. *Reproducibilidad Criptográfica 100%:* Paridad confirmada bit a bit para `evocara-1.0.0.tgz` (SHA-256 `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`), SBOM CycloneDX 1.5 y Manifiesto SLSA v1.0.
  5. *Preservación de Staging y Prohibición Irreversible:* 100 archivos staged conservados intactos; cero commits, tags o publicaciones automáticas.
- **Evidencias:** `Workflow/WO-EVO-30.md`.



