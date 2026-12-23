# Validation Matrix — Evocara
## Matriz Integral de Validación, Aseguramiento de Calidad y Gates de Entrega

---

### 1. Clasificación de Puertas de Calidad (Validation Gates)

La calidad y la estabilidad de Evocara se validan en múltiples niveles jerárquicos:

1. **Gate Estático:** Compilación TypeScript estricta y linteo de tipos.
2. **Gate Unitario y de Dominio:** Tests unitarios de motores y subsistemas de memoria.
3. **Gate de Integración y Persistencia:** Validación de persistencia en disco (JSON y SQLite) y migraciones.
4. **Gate de Interoperabilidad (MCP & Adaptadores):** Comunicación RPC, sanitización de memoria y contratos.
5. **Gate de Empaquetado y Distribución:** Inspección del tarball, ausencia de fugas, SBOM CycloneDX y SLSA.
6. **Gate de Consumo Externo (Black Box):** Instalación y ejecución en un proyecto consumidor aislado.

---

### 2. Matriz Consolidada de Pruebas y Suites

| Nivel de Validación | Componente / Ámbito | Comando / Script de Verificación | Resultado Exigido | Estado Actual | Entorno / Evidencia |
|---|---|---|---|---|---|
| **Estático** | Compilación TypeScript | `npx tsc --noEmit` | Exit code 0, 0 errores | **PASS (100%)** | `C:\Evocara` |
| **Distribución** | Empaquetado Hermético | `node scripts/ci-verify-package.js` | 6/6 checks aprobados | **PASS (100%)** | Win32 (621.349 bytes, SHA match) |
| **Cadena Suministro**| Manifiesto SLSA v1.0 | `node scripts/generate-release-manifest.js --validate` | Schema y hashes conformes | **PASS (100%)** | `.work/artifacts/evocara-1.0.0-manifest.json` |
| **Cadena Suministro**| Integridad de Artefacto| `node scripts/verify-release-artifact.js --tarball ...` | SHA-256 idéntico a manifiesto | **PASS (100%)** | Tarball certificado v1.0.0 |
| **Cadena Suministro**| SBOM CycloneDX 1.5 | `node scripts/generate-sbom.js --validate` | 97 componentes de prod | **PASS (100%)** | `.work/artifacts/evocara-1.0.0.cdx.json` |
| **Histórico** | Artefactos v0.4.0 | Script de verificación SHA-256 | 5/5 hashes bit a bit | **PASS (5/5)** | Preservados en `.work/artifacts/` |
| **Seguridad** | Fichero Proscrito | `fs.existsSync('InventoryHub/inventory-data.json')` | `false` | **PASS (false)**| Repositorio limpio |
| **Consumo Externo**| Subpath Exports | Smoke test de importación (10 exports) | 10/10 resolvibles sin error | **PASS (10/10)**| `%TEMP%/evocara-consumer-smoke-test-2` |
| **Consumo Externo**| Instanciación Motor | `new StorageEngine({ storageType: 'json' })` | Instancia operativa | **PASS (100%)** | Sandbox de consumidor |
| **MCP** | Perfil Curado | `tools/list` RPC en servidor MCP | 8 herramientas activas | **PASS (100%)** | `src/mcp.ts` |
| **MCP** | Catálogo Completo | `tools/list` con `profile: "full"` | 88 herramientas implementadas | **PASS (100%)** | Reconciliado en WO-EVO-15 |
| **Auditoría Fase 2** | Inventario y Métricas | Inspección estática 69 archivos y benchmark | 100% clasificado, arranque 9,34 ms | **PASS (100%)** | WO-EVO-15 (5/5 escenarios) |
| **Workspace Git** | Integridad de Staging | `git diff --cached --name-status` | Exactamente 100 archivos | **PASS (100%)** | Preservado en `C:\Evocara` |
| **Adaptadores** | OpenCode CLI | Integración bidireccional de contexto | Sanitización y contexto inyectado | **PASS (100%)** | Suite WO-EVO-05-CONS |
| **Persistencia** | JSON File Adapter | Tests transaccionales de almacenamiento | Guardado y lectura sin pérdidas | **PASS (100%)** | `src/storage/adapters/json-file-adapter.ts` |
| **Persistencia** | Node-SQLite Adapter | `node:sqlite` in-process | Creación de tablas, rollback e índices | **PASS (100%)** | WO-EVO-04-CONST (10/10 PASS) |
| **Persistencia** | Migraciones Esquema | `MigrationManager` paso 001 | Aplicación idempotente | **PASS (100%)** | `src/storage/migrations/` |
| **Recuperación** | BM25 / MiniSearch | Búsqueda léxica e indexación | Precisión y prefijos funcionales | **PASS (100%)** | WO-EVO-03 (125/125 PASS) |
| **Recuperación** | Vector Semántico Local| Vectorización determinista | Recuperación determinista | **PASS (100%)** | `src/storage/retrieval/semantic-adapter.ts` |
| **Modularización** | Subsistema TMS | `KnowledgeTMSSubsystem` | Justificaciones y contradicciones | **PASS (100%)** | R6 Step 2 (25/25 PASS) |
| **Modularización** | Subsistema Tareas | `WorkstreamTaskSubsystem` | Grafo de dependencias DAG | **PASS (100%)** | R6 Step 3 (30/30 PASS) |
| **Modularización** | Subsistema Federación | `FederationSubsystem` | Carga Lazy on-demand | **PASS (100%)** | R7 (9/9 PASS) |
| **Reproducibilidad** | Construcción Limpia | Doble empaquetado en sandboxes independientes | 100% paridad bit a bit | **PASS (100%)** | Sandboxes gemelos en WO-EVO-13 |
| **Workspace Git** | Integridad de Staging | `git diff --cached --name-status` | Exactamente 100 archivos | **PASS (100%)** | Preservado en `C:\Evocara` |
| **Respaldo** | Recuperación ante Fallos| Restauración en sandbox temporal | Coincidencia 100% con origen | **PASS (100%)** | WO-EVO-14 (`snapshot-pre-wo-evo-14.tar.gz`) |
| **Persistencia Windows** | Robustez Atómica | Escritura atómica, fsync, reintentos EBUSY/EPERM, purga `.tmp` | Cero corrupción, tolerancia a bloqueos | **PASS (100%)** | WO-EVO-16 Suite B (7/7 PASS) |
| **Concurrencia** | Multi-Proceso & Locks | Cerrojos asesores, revocación stale locks, lecturas atómicas | Cero colisiones, exclusión mutua | **PASS (100%)** | WO-EVO-16 Suite C (4/4 PASS) |
| **Resiliencia Fallos** | Corrupción Inyectada | JSON truncado, 0 bytes, schemas incompletos, auto-restore | Recuperación elegante, 0 crashes | **PASS (100%)** | WO-EVO-16 Suite D (4/4 PASS) |
| **Backup & SHA-256** | Integridad Criptográfica | Ciclo completo E2E, rechazo pre-vuelo alteración hash | 100% paridad, rechazo determinista | **PASS (100%)** | WO-EVO-16 Suite E (2/2 PASS) |
| **Paridad SQLite** | Migración Dual | Paridad lógica 1:1 JSON/SQLite, 11 tablas relacionales | Idempotencia, paridad de datos | **PASS (100%)** | WO-EVO-16 Suite F (2/2 PASS) |
| **Seguridad Rutas** | Path Traversal & Fencing | 9/9 vectores de escape, aislamiento cross-project, Prompt Injection | Bloqueo estricto, 0 fugas de datos | **PASS (100%)** | WO-EVO-16 Suite G (3/3 PASS) |
| **TMS & Ciclo Vida** | Epistémica & MADR | Supersedencia atómica, detección contradicciones, votos ADR | Estado CONFLICTED formal, MADR íntegro | **PASS (100%)** | WO-EVO-16 Suite H (3/3 PASS) |
| **Calidad Búsqueda** | Precision & Latencia | Precision@1 = 1.0, K=0 consultas ajenas, MiniSearch < 50ms | 3.1ms búsqueda, 0 falsos positivos | **PASS (100%)** | WO-EVO-16 Suite I (5/5 PASS) |
| **Benchmark Independiente**| 500 Docs / 3 Motores | MiniSearch vs BM25 nativo vs SQLite FTS5 (30 queries) | FTS5 0.35ms p50; MiniSearch 0.52ms; BM25 K=0 | **PASS (100%)** | WO-EVO-18 Bloque B (500 docs) |
| **Multiconsumidor MCP** | Live STDIO Protocol | Handshake, discovery 8 tools, recording, retrieval, isolation | 9/9 checks PASS en cliente real y Claude Adapter | **PASS (100%)** | WO-EVO-18 Bloque D (9/9 PASS) |
| **Robustez Core (DEBT-PER/BKUP)** | Persistencia & Respaldo Researches | Test atómico con fsync/reintentos, backup SHA-256 researches y restore legacy | 18/18 checks PASS (8/8 pers, 10/10 bkup), tamper detection, 0 orphans | **PASS (100%)** | WO-EVO-18 (.work/experiments/test-wo18-persistence-backup.ts) |
| **Auditoría Visión Original** | Alineación Arquitectónica | Evaluación 21 dimensiones vs Charter, Principios P1-P8 y Código físico | Dictamen: `VISION_NOT_YET_ACHIEVED`; 8 brechas catalogadas | **AUDITED (8 Gaps)** | WO-EVO-20 (`Workflow/09_AUDIT_VISION_ALIGNMENT.md`, `Workflow/10_ARCHITECTURE_GAP_REGISTER.md`) |
| **Seguridad MCP Runtime** | Autorización CallTool | Bloqueo en runtime de herramientas no curadas, prefijos y APIs internas (`GAP-SEC-01`) | 9/9 checks aprobados (100%) | **PASS (100%)** | WO-EVO-22 (`tests/mcp-security.test.ts`) |
| **Recuperación MiniSearch JSON** | Indexación & Búsqueda | Cableado activo de MiniSearch en persistencia JSON, typos, acentos ES, TMS (`GAP-RET-01`) | 10/10 checks aprobados (100%) | **PASS (100%)** | WO-EVO-22 (`tests/minisearch-json-retrieval.test.ts`) |
| **Aislamiento Multi-Proyecto** | Confinamiento & Path Security | Eliminación de `knownDomains`, validación de project ID, denegación fail-closed (`GAP-ISO-01`) | 8/8 checks aprobados (100%) | **PASS (100%)** | WO-EVO-22 (`tests/multi-project-isolation.test.ts`) |
| **Integración Multiconsumidor** | 4 Adaptadores + MCP Estándar | OpenCode, Claude Code, Cline, Antigravity y Cliente Estándar JSON-RPC con auto-enrollment | 11/11 checks aprobados (100%) | **PASS (100%)** | WO-EVO-23 (`tests/multi-consumer-integration.test.ts`) |
| **Continuidad de Memoria & TMS** | Escenarios E2E & Métricas | Decisión A->B, evolución TMS (Precision@1=1.0), aislamiento estricto, persistencia cold-start | 4/4 escenarios aprobados (100%) | **PASS (100%)** | WO-EVO-23 (`tests/memory-continuity-scenarios.test.ts`) |
| **Contratos Públicos Subpaths** | 10 Subpath Exports | Carga dinámica de tipos y módulos sin fugas de dev (`package.json`) | 10/10 subpaths aprobados (100%) | **PASS (100%)** | WO-EVO-23 (`tests/subpath-contracts.test.ts`) |
| **Empaquetado Sandbox Limpio** | Reproducibilidad & Smoke | Tarball histórico -> STALE; Nuevo tarball (464 KB, 160 archivos) instalado externamente, smoke & CLI | 5/5 checks aprobados (100%) | **PASS (100%)** | WO-EVO-26 (`tests/lts-clean-packaging.test.ts`) |
| **Congelación Contractual v1.0** | Contratos Públicos & ADRs | Matriz 8 tools MCP, prefijos duales, 10 subpaths y fachada StorageEngine congelada | 100% formalizado normativamente | **PASS (100%)** | WO-EVO-25 (`Workflow/09_PUBLIC_CONTRACTS_V1.md`) |
| **Regresión Integral Suites tests/** | 13 Suites Versionadas | Cobertura integral: seguridad, persistencia, locks, aislamiento, minisearch, adaptadores | 146/146 checks aprobados (100%) | **PASS (100%)** | WO-EVO-26 (13 suites ejecutadas) |
| **CI Package Verifier** | Verificación Cruzada CI | Empaquetado hermético, whitelist 21 core files, 0 fugas, smoke en sandbox | 6/6 checks aprobados (100%) | **PASS (100%)** | WO-EVO-26 (`scripts/ci-verify-package.js`) |
| **Matriz de Consumidores** | Clasificación de Soporte | OpenCode/Claude/Antigravity/MCP: LIVE; Cline: CONTRACT_TEST; Cursor: MCP_COMPATIBLE | Cero discrepancias contractuales | **PASS (100%)** | WO-EVO-26 (Bloque C) |
| **Cadena de Suministro SLSA/SBOM** | Integridad y Correspondencia Cruzada | Tarball (464.118 B) ↔ SBOM CycloneDX 1.5 ↔ Manifiesto SLSA v1.0 vinculados criptográficamente | 100% hash parity, tamper test PASS | **PASS (100%)** | WO-EVO-27 (Bloque C y F) |
| **Cierre Git & Publicación Trazable** | Forense Git & Preparación Release | Reconciliación 100 staged, 48 unstaged, 1:1 dist/src, 153/153 checks, runbook publicación | 100% verificado, cero operaciones irreversibles | **PASS (100%)** | WO-EVO-28 (Bloque D) |
| **Preflight Final & Reconciliación** | Preflight Integral v1.0.0 LTS | Auditoría WO-25..28, verificación artefactos, manifiesto release y expediente humano | 100% checks PASS, expediente formal preparado | **PASS (100%)** | WO-EVO-29 (Preflight Final) |
| **Cierre de Condiciones Release** | Ratificación ADRs & Allowlist Final | ADR-EVO-16/17 ACCEPTED, allowlist exacta archivo por archivo, runbook reproducible | 100% verificado, cero operaciones irreversibles | **PASS (100%)** | WO-EVO-30 (Cierre de Condiciones) |

---

### 3. Validaciones Externas Pendientes (Fuera del Alcance Local)

| Validación | Condición Requerida | Estado |
|---|---|---|
| **Firma Criptográfica Remota** | Push a GitHub y firma OIDC con Sigstore | `PENDING_HUMAN_TRIGGER` |
| **Publicación npm** | `npm publish` con credenciales de mantenedor | `PENDING_HUMAN_TRIGGER` |
| **Atestación GitHub Actions** | Ejecución de workflow `release-attestation.yml` | `PENDING_HUMAN_TRIGGER` |

