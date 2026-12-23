# Continuity Handoff — Evocara
## Guía de Continuidad Operacional y Transferencia de Contexto

---

### 1. Estado Operacional Inmediato

- **Workspace Canónico Único:** `C:\Evocara`
- **Fallback Preservado:** `C:\OpenMemory` (intacto, no modificar ni borrar).
- **Línea Base Histórica Inmutable:** `C:\Users\sant1\Downloads\OpenMemory` (intacta).
- **Repositorio Git:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master`
- **HEAD Local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **origin/master:** `98ee6f64c208a3062ddae0b9459a08a5cce605bb`
- **Índice Git (Staging):** **128 archivos preparados previo a AE-002** (106 añadidos, 22 modificados; respaldado en `.work/backups/ae-002-pre-remediation-2026-12-23/`), más cambios de remediación AE-002 en working tree sin commit.
- **Archivos de Producción en `src/`:** **49 archivos TypeScript** (cifras históricas de 69 incluían 20 módulos federados archivados en `archive/federated-domains/`).
- **Batería Canónica en `tests/`:** **17 suites canónicas** conectadas a `npm test`, `npm run test:coverage` (V8 nativo), `.github/workflows/ci.yml` y `.github/workflows/release-attestation.yml`.
- **Fase Recién Ejecutada:** **AE-008 — Continuidad Autónoma, Consolidación y Cierre Técnico** (0 vulnerabilidades totales en `npm audit` y `npm audit --omit=dev`; validación offline bajo bloqueo estricto de red; 17/17 suites en clean-room de 136 rutas; fallback honesto en `generate-release-manifest.js`; referencia central creada en `EVOCARA_MASTER_PROJECT_STATE.md`).
- **Estado de ADRs (`ADR-EVO-16` / `ADR-EVO-17`):** **`ACCEPTED`** — Ratificados expresamente por el responsable humano del proyecto el **2026-12-23** tras la revisión de AE-004 (formalizado en AE-005).
- **Estado Operacional Actual:** **`AE008_READY_FOR_HUMAN_CONSOLIDATION`** (`v1.0.0` **NO liberada**; pendiente autorización humana de commit canónico, tag, push y publicación).
- **Work Orders Recientes Concluidas:** `WO-EVO-29` (Preflight Final), `WO-EVO-28` (Bloque D), `WO-EVO-27` (Bloque C), `WO-EVO-26` (Bloque B), `WO-EVO-25` (Congelación Contratos), `WO-EVO-24` (Pre-Release Governance), `WO-EVO-23` (Fase 6), `WO-EVO-22` (Fase 5), `WO-EVO-21` (Consolidación SSOT).
- **Deudas Técnicas y Brechas Arquitectónicas Resueltas en WO-EVO-22:**
  1. *Seguridad MCP en Runtime (`GAP-SEC-01`):* Guardián estricto en `CallToolRequestSchema` con SSOT `getEffectiveTools()`, bloqueando herramientas no anunciadas en perfil `curated`, manipulación de prefijos y APIs internas (`tests/mcp-security.test.ts` 9/9 PASS).
  2. *MiniSearch en Persistencia JSON (`GAP-RET-01`):* Cableado activo de `MiniSearchRetrievalAdapter` en `StorageEngine.queryKnowledgeItems` bajo JSON predeterminado, con tolerancia a erratas, normalización de acentos en español, ponderación TMS y sincronización continua ante mutaciones (`tests/minisearch-json-retrieval.test.ts` 10/10 PASS).
  3. *Aislamiento Estricto Multi-Proyecto (`GAP-ISO-01`):* Eliminación total de la lista estática `knownDomains = ["orderservice", "billingservice", "inventoryhub"]`; validación de identificadores de proyectos contra Path Traversal (`validateDomainId(..., "project")`), confinamiento físico de storage e índices invertidos, y denegación fail-closed de consultas inter-proyecto (`tests/multi-project-isolation.test.ts` 8/8 PASS).
  4. *Evaluación de Captura Selectiva:* Confirmada la suficiencia de los mecanismos vigentes en `KnowledgeTMSSubsystem` (límite de 10 ítems, límite de 10 KB, depuración de secretos, sesiones obligatorias y supersedencia TMS) sin sobrediseño ni dependencias externas.
  5. *Batería de Pruebas Versionada:* 122/122 checks pasando (100% de éxito).
  6. *Compilación y Empaquetado:* `npx tsc --noEmit` con 0 errores y `scripts/ci-verify-package.js` exitoso (6/6 checks).
- **Entregables de WO-EVO-22:**
  - `Workflow/WO-EVO-22.md`
  - `tests/mcp-security.test.ts`
  - `tests/minisearch-json-retrieval.test.ts`
  - `tests/multi-project-isolation.test.ts`
- **Entregables de WO-EVO-21:**
  - `Workflow/WO-EVO-21.md`
  - `tests/state-unification.test.ts`
  - `tests/persistence-backup.test.ts`
  - `tests/sqlite-adapter.test.ts`
  - `tests/minisearch-retrieval.test.ts`
  - `tests/path-security.test.ts`
  - `tests/concurrency-locks.test.ts`
  - `archive/federated-domains/` (23 archivos archivados)
- **Entregables Previos:**
  - `Workflow/09_AUDIT_VISION_ALIGNMENT.md`
  - `Workflow/10_ARCHITECTURE_GAP_REGISTER.md`
- **Entregables de WO-EVO-18:**
  - `Workflow/WO-EVO-18-MEMORY-CORE-RELIABILITY.md`
  - `Workflow/WO-EVO-18-CORE-ROBUSTNESS-AND-ARCHITECTURAL-GATES.md`
  - `OSS/evaluations/WO-EVO-18-OSS-COMPONENT-EVALUATION.md`
  - `OSS/evaluations/WO-EVO-18-RETRIEVAL-BENCHMARK.md`
  - `OSS/evaluations/WO-EVO-18-PERSISTENCE-EVALUATION.md`
  - `OSS/evaluations/WO-EVO-18-SECOND-CONSUMER-VALIDATION.md`
  - `OSS/reports/WO-EVO-18-PHASE-4-REPORT.md`
- **Campañas Precedentes Disponibles:** `Workflow/WO-EVO-16-MEMORY-CORE-ROBUSTNESS.md`, `Workflow/WO-EVO-16-ROBUSTNESS-TEST-MATRIX.md`, `Workflow/WO-EVO-15-ARCHITECTURE-SCOPE-AUDIT.md`, `Workflow/WO-EVO-15-ARCHITECTURE-INVENTORY.md` y `Workflow/WO-EVO-14-WORKSPACE-GOVERNANCE.md`.

---

### 2. Estructura de Directorios Canónica

```text
C:\Evocara\
├── .git\                       # Repositorio Git con 100 archivos en staging
├── .github\                    # Workflows CI y atestación de release
├── .openmemory\                # Estado del proyecto (excluye openmemory.db)
├── .work\                      # Artefactos certificados, evidencias y backups
│   ├── artifacts\              # evocara-1.0.0.tgz, SBOM, Manifiesto, v0.4.0
│   └── backups\                # snapshot-pre-wo-evo-14.tar.gz (backup verificado)
├── docs\                       # Documentación técnica de arquitectura y ejemplos
├── OSS\                        # Espacio formal de investigación OSS
│   ├── repositories\           # Clones de terceros (estrictamente aislados)
│   ├── evaluations\            # Fichas técnicas de evaluación
│   ├── reports\                # Informes de investigación y benchmarks
│   └── OSS_REGISTRY.md         # Catálogo central y políticas de dependencias
├── Workflow\                   # Fuente única de verdad para gobernanza
│   ├── 00_PROJECT_CHARTER.md
│   ├── 01_ARCHITECTURE_BASELINE.md
│   ├── 02_ROADMAP.md
│   ├── 03_ARCHITECTURE_DECISIONS.md
│   ├── 04_WORK_ORDERS.md
│   ├── 05_CURRENT_STATE.md
│   ├── 06_TECHNICAL_DEBT.md
│   ├── 07_VALIDATION_MATRIX.md
│   ├── 08_CONTINUITY_HANDOFF.md
│   ├── 09_AUDIT_VISION_ALIGNMENT.md
│   ├── 10_ARCHITECTURE_GAP_REGISTER.md
│   ├── WORKSPACE_MIGRATION_MANIFEST.md
│   ├── WO-EVO-14-WORKSPACE-GOVERNANCE.md
│   ├── WO-EVO-15-ARCHITECTURE-INVENTORY.md
│   ├── WO-EVO-15-ARCHITECTURE-SCOPE-AUDIT.md
│   ├── WO-EVO-16-MEMORY-CORE-ROBUSTNESS.md
│   ├── WO-EVO-16-ROBUSTNESS-TEST-MATRIX.md
│   └── history\                # Archivo de documentos de gobernanza sustituidos
├── scripts\                    # Scripts de verificación, build y manifiestos
├── src\                        # Código fuente TypeScript (69 archivos de producción)
├── tests\                      # Suites de pruebas automáticas
├── package.json                # evocara@1.0.0 (10 subpath exports)
└── tsconfig.json               # Configuración TypeScript (0 errores)
```

---

### 3. Reglas Críticas para la Siguiente Sesión

> [!CAUTION]
> **Prohibición de Operaciones Destructivas o Desestabilizadoras de Git:**
> - El índice Git tiene 100 archivos preparados para el commit de release formal.
> - **NUNCA** ejecutes `git add -A`, `git add .`, `git reset`, `git restore`, `git clean` ni `git stash`.
> - **NO** hagas `git commit`, `git push`, `git tag` ni `npm publish` sin autorización humana expresa del usuario.

> [!IMPORTANT]
> **Preservación de Entornos:**
> - No toques `C:\OpenMemory` ni `C:\Users\sant1\Downloads\OpenMemory`.
> - Toda nueva orden de trabajo debe ejecutarse exclusivamente desde `C:\Evocara`.
> - No copies repositorios de terceros dentro de `src/` ni mezcles sus `.git/`.

---

### 4. Estado Actual del Roadmap y Decisiones de Publicación

Las Work Orders de simplificación, consolidación y gobernanza han culminado con éxito total:
- **`WO-EVO-21` (Fase 2.1):** Unificación de SSOT en `.openmemory/project-state.json`, adaptación de `StageEngine` con DI hacia `StorageEngine` y purga de 20 archivos federados.
- **`WO-EVO-22` (Fase 5):** Guardián de autorización MCP (`GAP-SEC-01`), cableado de `MiniSearch` en persistencia JSON (`GAP-RET-01`) y aislamiento multi-proyecto fail-closed (`GAP-ISO-01`).
- **`WO-EVO-23` (Fase 6):** Validación de los 4 adaptadores y cliente estándar MCP (11/11 checks PASS), 4 escenarios de continuidad y métricas TMS (4/4 PASS), certificación de los 10 subpath exports públicos (10/10 PASS) y certificación de empaquetado determinista e instalación en sandbox limpio (5/5 PASS).
- **`WO-EVO-24` (Pre-Release):** Preflight forense de Git (100 staged + 48 unstaged), reconciliación de evidencias (130 checks en `tests/`, 152 checks totales verificados), auditoría de correspondencia de artefactos (`RELEASE_ARTIFACT_STALE` vs `RELEASE_ARTIFACT_VALIDATED`), expedientes de decisión para `ADR-EVO-16` y `ADR-EVO-17`, y diseño del procedimiento trazable de publicación.
- **`WO-EVO-25` (Gobernanza y Congelación Contractual):** Resolución formal de `ADR-EVO-16` (Catálogo MCP Curado, guardián CallTool, prefijos duales y auto-enrollment transparente) y `ADR-EVO-17` (Fachada `StorageEngine` estabilizada como delegador, congelada para v1.0.0 y deferida para remodelación destructiva a v2.0.0); aclaración documental de discrepancias (8 vs 29 vs 88 herramientas); y creación de la norma vinculante de contratos `Workflow/09_PUBLIC_CONTRACTS_V1.md`.
- **`WO-EVO-26` (Validación de Código, Build y Compatibilidad Multiconsumidor — Bloque B):** Ejecución integral de las 13 suites versionadas (146/146 checks PASS), verificación de empaquetado CI (6/6 checks PASS), purga definitiva de 60 archivos huérfanos de módulos federados en `dist/` produciendo un tarball limpio de 160 archivos y 464.118 bytes (SHA-256 `ad5406286...`), delimitación empírica de consumidores (OpenCode/Claude/Antigravity/MCP `VERIFIED_LIVE`, Cline `VERIFIED_BY_CONTRACT_TEST` con limitación de `autoApprove`, Cursor clasificado formalmente como `MCP_COMPATIBLE_NOT_CERTIFIED`).
- **`WO-EVO-27` (Generación, Certificación y Trazabilidad de Artefactos de Release v1.0.0 LTS — Bloque C):** Regeneración del tarball limpio en `.work/artifacts/evocara-1.0.0.tgz` (464.118 B), regeneración del SBOM CycloneDX 1.5 (`evocara-1.0.0.cdx.json`, 42.342 B, 97 componentes), regeneración del Manifiesto SLSA v1.0 (`evocara-1.0.0-manifest.json`, 3.016 B); paridad criptográfica SHA-256 100% verificada cruzadamente; preservación de artefactos stale en `historical-stale-v1.0.0/`; validación de consumo externo limpia; procedencia vinculada a HEAD `5f91441` y clasificada formalmente como `RELEASE_CANDIDATE_PENDING_FINAL_COMMIT_TAG`.

El proyecto se encuentra en estado oficial:
**`ARTIFACTS_VERIFIED_PENDING_FINAL_COMMIT_TAG` / `READY_FOR_HUMAN_RELEASE_AUTHORIZATION`**

#### Coordenadas del Candidato y Artefactos Certificados:
- **Ubicación del Candidato Certificado:** `.work/artifacts/evocara-1.0.0.tgz`
  - *Tamaño:* **464.118 bytes**
  - *SHA-256:* `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`
  - *Archivos:* 160
- **SBOM CycloneDX 1.5 Certificado:** `.work/artifacts/evocara-1.0.0.cdx.json`
  - *Tamaño:* **42.342 bytes**
  - *SHA-256:* `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60`
- **Manifiesto SLSA v1.0 Certificado:** `.work/artifacts/evocara-1.0.0-manifest.json`
  - *Tamaño:* **3.016 bytes**
  - *SHA-256:* `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba`
- **Artefactos Históricos Preservados:** `C:\Evocara\.work\artifacts\historical-stale-v1.0.0/` (tarball 621 KB, SBOM y manifiesto pre-poda preservados con paridad de hash).
- **Norma de Contratos Públicos Congelados:** `Workflow/09_PUBLIC_CONTRACTS_V1.md` (identidad del paquete, 10 subpath exports, matriz 8 tools MCP, persistencia, adaptadores, SemVer y deprecación).
- **Estado de ADRs:** `ADR-EVO-16` y `ADR-EVO-17` se mantienen en `PROPOSED_PENDING_HUMAN_DECISION` a la espera de la ratificación formal humana.
- **Limitaciones Documentadas:**
  1. Cline requiere configuración explícita de `autoApprove` en la interfaz visual de la extensión VS Code para herramientas de solo lectura.
  2. Cursor es técnicamente compatible por protocolo MCP STDIO (`MCP_COMPATIBLE_NOT_CERTIFIED`), pero no cuenta con adaptador nativo in-process ni certificación en vivo.
  3. Las métricas de recuperación activa proceden de fixtures y escenarios controlados.

#### Secuencia de Publicación Definitiva para el Operador Humano:
```powershell
# Paso 1: Verificar el trío de artefactos ya generados en .work/artifacts/
node scripts/verify-release-artifact.js --tarball .work/artifacts/evocara-1.0.0.tgz --manifest .work/artifacts/evocara-1.0.0-manifest.json

# Paso 2: Preparar el commit de release formal (incorporando los 100 archivos staged y el working tree consolidado)
git add src/ tests/ docs/ Workflow/ .work/artifacts/
git commit -m "chore(release): evoke evocara v1.0.0 LTS [skip ci]"

# Paso 3: Sincronizar con GitHub y crear tag formal de release
git push origin master
git tag -a v1.0.0 -m "Release v1.0.0 LTS"
git push origin master --tags

# Paso 4: Publicar el tarball certificado en el registro npm
npm publish .work/artifacts/evocara-1.0.0.tgz --access public
```

