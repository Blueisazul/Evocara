# Master Roadmap de Racionalización y Construcción — Evocara

- **Fecha:** 2 de noviembre de 2026
- **Versión de Roadmap:** 2.3 (R4 Persistence Substrate Hardened & Stabilized)
- **Estado de Aprobación:** `GOVERNANCE_ACTIVE`
- **Ubicación Canónica del Proyecto:** `C:\OpenMemory` (Estructura de paquetes en `OpenMemory/`)
- **Remoto Oficial:** `https://github.com/Blueisazul/Evocara.git`

---

## 1. Principios Directores del Roadmap

1. **Memoria y Contexto Primero:** La prioridad absoluta de Evocara es ser el estándar indiscutible de memoria local-first, determinista y auditable para agentes de desarrollo.
2. **Eliminar Sobreingeniería:** No construir infraestructura de blockchain, orquestadores ni marketplaces dentro de una biblioteca de memoria local.
3. **Reutilizar Soluciones Consolidadas:** Adoptar bibliotecas OSS de alta calidad antes de escribir y mantener implementaciones caseras.
4. **Cero Rotura de Compatibilidad:** Toda refactorización preservará las interfaces públicas, adaptadores existentes y la integridad de los datos.

---

## 2. Mapa de Fases del Roadmap v2.2

```text
┌────────────────────────────────────────────────────────────────────────┐
│ [CANCELADO - PROPUESTO] Hito G57: Mercado Descentralizado y SLAs       │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│ FASE R0 — Preservación y Estabilización Post-Auditoría [COMPLETED]     │
│ - Fotografía inmutable del working tree y verificación de invariantes  │
│ - Reconciliación de métricas de P1/P2 y resolución de contradicciones  │
│ - Establecimiento de fuente de verdad documental única                 │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ FASE R1 — Saneamiento Inmediato y Perfilado Curado MCP [COMPLETED]     │
│ (Orden de Trabajo WO-EVO-01 — Ejecutada y Verificada: 24/24 PASS)      │
│ - Perfil MCP 'curated' (8 tools esenciales) por defecto                │
│ - Preservación 100% retrocompatible en tools/call para las 88 tools    │
│ - Reducción del 93,66% en bytes de carga en tools/list                 │
│ - Matriz de contratos generada; preservación estricta de invariantes   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ FASE R2 — Descomposición Modular de StorageEngine [COMPLETED]           │
│ (Orden de Trabajo WO-EVO-02 — Ejecutada y Verificada: 28/28 PASS)       │
│ - Subsistema ADRGovernanceSubsystem extraído con inyección de dependencias│
│ - Fachada StorageEngine preservando los 255 miembros públicos (100% API) │
│ - Cero acoplamiento circular; suites de caracterización superadas      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
┌───────────────────────────────────┐ ┌───────────────────────────────────┐
│ FASE R3 — Modernización Búsqueda  │ │ FASE R4 — Persistencia SQLite     │
│ [COMPLETED] (WO-EVO-03)           │ │ [COMPLETED] (WO-EVO-04-CONST)     │
│ - Integración de MiniSearch (MIT) │ │ - node:sqlite nativo (zero npm)   │
│ - Typo-tolerance y 99.2x speedup  │ │ - WAL mode (concurrencia no-bloq) │
│ - 125/125 tests consolidados PASS │ │ - CLI migración 100% paridad SHA  │
└─────────────────┬─────────────────┘ └─────────────────┬─────────────────┘
                  └─────────────────┬───────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ FASE R4 Hardening — Saneamiento y Fiabilidad Runtime [COMPLETED]       │
│ (Orden de Trabajo WO-EVO-05-REMEDIATION — 34/34 PASS)                  │
│ - Eliminación de congelamiento V8 (Event Loop retention 81.3%)        │
│ - Delegación completa de 8 dominios canónicos en StorageEngine         │
│ - MiniSearch auto-healing y consistencia de invalidación en mutaciones │
│ - Ergonomía total en constructor (6 formas) y cero consultas N+1       │
│ - Soporte MADR Markdown .md y corte atómico con rollback <30s         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ FASE R5 — Integración Consumidores Reales y Rutas Asíncronas [COMPLETED│
│ (Orden de Trabajo WO-EVO-05-CONSUMER-INTEGRATION — 100% PASS)          │
│ - 11 herramientas mutantes MCP migradas a async (zero SQLITE_BUSY)     │
│ - Ordenación canónica ADR 'date DESC, id DESC' (paridad migración 100%)│
│ - Inyección de Storage y ciclo de vida teardown (zero EBUSY Windows)   │
│ - OpenCode real (v1.19.0) y continuidad E2E entre procesos (100% PASS) │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│ FASE R6 — Extracción de @evocara/federation [PROPOSED]                 │
│ (Orden de Trabajo WO-EVO-05 / Diferida — Pendiente de autorización)    │
│ - Desacoplamiento de consenso bizantino y ledgers fuera del núcleo     │
│ - Empaquetado como extensión opcional enterprise                       │
│ - Conectores con orquestadores externos (LangGraph / Temporal)         │
│ - Dependencias: R2, R4, R5                                             │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Especificación Detallada de Fases

### Fase R0: Preservación y Estabilización Post-Auditoría
- **Estado:** `COMPLETED`
- **Criterio de Entrada:** Conclusión de auditorías P1 y P2.
- **Entregables Realizados:**
  - `POST_AUDIT_RECONCILIATION_REPORT.md` (Discrepancias métricas resueltas).
  - `REPOSITORY_PRESERVATION_SNAPSHOT.md` (Working tree e invariantes verificados).
  - `VERIFIED_TECHNICAL_INVENTORY.md` (Métricas exactas de código, MCP y CLI).
  - `RECONCILED_GAP_ANALYSIS.md` (Brechas priorizadas y contrastadas).
- **Criterio de Aceptación:** Invariantes íntegros, cero código modificado, fuente de verdad unificada.

---

### Fase R1: Saneamiento Inmediato y Perfilado Curado de MCP
- **Estado:** `COMPLETED`
- **Orden de Trabajo:** `WO-EVO-01` (Ejecutada y Verificada: 24/24 PASS)
- **Criterio de Entrada:** Aprobación de ciclo previo.
- **Objetivo:** Establecer perfil curado por defecto (8 herramientas de memoria esencial) reduciendo en un 93,66% la carga de bytes en el descubrimiento inicial, preservando al 100% la compatibilidad de ejecución en `tools/call` para las 88 herramientas completas.
- **Alcance Ejecutado:**
  1. Implementación de tipos estrictos `MCPProfile` y `MCPPrefix` en `src/mcp.ts`.
  2. Función unificada `resolveMCPOptions` con soporte de flags CLI (`--profile`, `--prefix`), variables de entorno y defaults seguros.
  3. Perfil `curated` por defecto (8 herramientas anunciadas en `tools/list`, o 16 en modo dual).
  4. Preservación total de ejecución: `tools/call` despacha las 88 herramientas completas y los 6 aliases heredados sin restricción de perfil.
  5. Preservación estricta del stub `src/storage/domains/federated-capability-registry.ts` (conservado intacto según directivas de seguridad).
- **Entregables:** Código verificado en `src/mcp.ts`, suite `test-mcp-curated-profile.js` (24/24 PASS), matriz en `docs/architecture/MCP_CONTRACT_MATRIX.md`.
- **Criterio de Aceptación:** Compilación limpia de TypeScript (`tsc`), 8 herramientas anunciadas por defecto, 100% pruebas de regresión G56 (16/16 PASS).

---

### Fase R2: Descomposición Modular de la Fachada `StorageEngine`
- **Estado:** `COMPLETED`
- **Orden de Trabajo:** `WO-EVO-02` (Ejecutada y Verificada: 28/28 PASS)
- **Criterio de Entrada:** Finalización de R1 y aprobación del usuario.
- **Objetivo:** Modularizar de manera incremental la clase `StorageEngine` (7.814 líneas físicas, 255 miembros públicos) mediante extracción progresiva de subsistemas cohesivos con inyección explícita de dependencias, preservando el 100% de los contratos públicos mediante una fachada delegada.
- **Alcance Ejecutado:**
  1. Extracción del dominio ADR Core a `ADRGovernanceSubsystem` en `src/storage/subsystems/adr-governance-subsystem.ts`.
  2. Implementación de interfaces explícitas `IADRSubsystemDependencies` para dependencias inyectadas (SessionValidator, LockManager, EventSink, FilePersistence).
  3. Delegación estricta desde `StorageEngine` preservando las 255 firmas públicas.
  4. Suites de caracterización y validación post-extracción en 100% PASS.
- **Entregables:** `src/storage/subsystems/adr-governance-subsystem.ts`, pruebas de caracterización y validación (28/28 PASS).
- **Criterio de Aceptación:** Cumplido con 0 regresiones en suites MCP y G56.

---

### Fase R3: Modernización del Motor de Recuperación con MiniSearch
- **Estado:** `COMPLETED`
- **Orden de Trabajo:** `WO-EVO-03` (Ejecutada y Verificada: 125/125 PASS)
- **Criterio de Entrada:** Finalización de R2 y aprobación del usuario.
- **Objetivo:** Integrar formalmente la biblioteca `minisearch@7.2.0` (MIT, 0 dependencias transitivas) bajo la interfaz de `BM25Engine`.
- **Alcance Ejecutado:** Implementado `MiniSearchRetrievalAdapter` en `src/storage/retrieval/minisearch-adapter.ts`, integrado en `bm25.ts` con tolerancia a erratas (`fuzzy: 0.2`) y logrando aceleración de 99.2x en consultas broad in-domain.
- **Criterio de Aceptación:** Cumplido con 125/125 PASS en suites consolidadas.

---

### Fase R4: Transición del Almacenamiento JSON a SQLite Local
- **Estado:** `COMPLETED`
- **Orden de Trabajo:** `WO-EVO-04-PRE` (Completada) / `WO-EVO-04-CONST` (Completada y Verificada)
- **Criterio de Entrada:** Finalización de R3, evaluación empírica y autorización explícita del usuario.
- **Objetivo:** Implementar persistencia transaccional ACID en SQLite local (`node:sqlite` nativo en Node 22) desacoplada mediante `IStoragePersistenceAdapter`, eliminando los bloqueos síncronos de `Atomics.wait` y reduciendo la latencia de escaneo de 5.6s a <150ms.
- **Alcance Ejecutado:**
  1. Contratos unificados `IStoragePersistenceAdapter` y adaptadores `NodeSqliteStorageAdapter` y `JsonFileStorageAdapter`.
  2. Esquemas relacionales con modo WAL (`PRAGMA journal_mode = WAL`, `busy_timeout = 5000`, `foreign_keys = ON`), índices B-Tree y motor de migraciones versionadas.
  3. Comprobación empírica de concurrencia: 50 lecturas concurrentes en 0 ms durante escritura exclusiva.
  4. Integración MiniSearch con soporte de hidratación cold-start mediante blob en `metadata_store` (2.73x más rápido).
  5. Herramienta de migración no destructiva `scripts/migrate-storage-to-sqlite.ts` con `--dry-run`, staging DB temporal, batch transactions (250 items), verificación criptográfica SHA-256 (100% paridad en 6 dominios) y retención permanente de archivos JSON legacy.
  6. Preservación estricta de los 255 miembros públicos de `StorageEngine`.
- **Criterio de Aceptación:** Cumplido con 100% PASS en matriz de regresión (Adapter 10/10, Concurrency PASS, CLI 6/6 MATCH, MCP 24/24, ADR 28/28, MiniSearch 14/14, G56 16/16, build código 0). Informe canónico publicado en `https://rentry.co/n434h5qx`.

---

### Fase R5: Extracción del Módulo Opcional `@evocara/federation`
- **Estado:** `PROPOSED`
- **Orden de Trabajo:** `WO-EVO-05`
- **Criterio de Entrada:** Finalización de R2 y R4, aprobación del usuario.
- **Objetivo:** Extraer las capacidades de federación multi-workspace, consenso por umbrales y blockchain de políticas a un paquete o extensión opcional desacoplada.
- **Criterio de Aceptación:** El núcleo de Evocara pesa menos de 5MB y corre sin cargar código de consenso distribuido.

---

## 4. Hitos Cancelados

### Hito G57: Mercado Descentralizado de Capacidades y Orquestación de SLAs
- **Estado:** `PROPOSED_FOR_CANCELLATION` (Cancelación técnica recomendada; pendiente de confirmación formal).
- **Justificación:** Violación del Principio de Alcance (Evocara no es un marketplace ni un planificador de agentes).
