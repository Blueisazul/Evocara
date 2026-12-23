# WO-EVO-13 — INFORME DE CIERRE FORENSE Y REPRODUCIBLE DEL RELEASE v1.0.0 LTS
## Auditoría de Cadena de Suministro, Reconciliación de Artefactos y Preparación Definitiva

- **Fecha de Ejecución:** 8 de noviembre de 2026
- **Dictamen Arquitectónico:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`
- **Workspace Canónico:** `C:\OpenMemory` (Repositorio: `C:\OpenMemory\OpenMemory`)
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master`
- **HEAD Local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **Remoto (`origin/master`):** `98ee6f64c208a3062ddae0b9459a08a5cce605bb` (3 commits locales por delante)

---

## 1. Resumen Ejecutivo

La orden de trabajo `WO-EVO-13` ejecutó la auditoría forense definitiva, reconciliación criptográfica y validación reproducible del release **Evocara v1.0.0 LTS**. Se resolvieron de forma concluyente las tres inconsistencias críticas identificadas en la cadena de custodia:

1. **Procedencia Forense Demostrada (Inconsistencia A):** Se demostró empíricamente que el candidato `evocara-1.0.0.tgz` **no fue construido a partir del commit `5f91441`**, puesto que en dicho commit `package.json` declara la versión `0.4.0` y carece de los adaptadores (`src/adapters/`), subsistemas descompuestos (`src/storage/subsystems/`) e indexador MiniSearch. El tarball fue compilado a partir del árbol de trabajo (*working tree*) posterior a las Fases R1–R8. En consecuencia, la procedencia histórica se clasifica formalmente como `UNVERIFIED_AGAINST_LOCAL_HEAD` y se preparó el staging exacto para formalizar el commit definitivo de release que cerrará la procedencia SLSA v1.0.
2. **Reconciliación Definitiva de Tamaños y Hashes (Inconsistencia B):** Se resolvió la discrepancia entre las cifras de tamaño reportadas. Se determinó mediante auditoría sobre disco que el conjunto canónico real es:
   - Tarball: **621.349 bytes** (SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`).
   - SBOM CycloneDX: **42.342 bytes** (SHA-256: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046`).
   - Manifiesto SLSA: **3.031 bytes** (SHA-256: `46f0bda0c3de1d116757852614fed5cf727c9f8b2e97ec21e64730955e224161`).
   Las cifras erróneas (`198.397`, `59.208`, `3.197`) correspondían a un residuo textual de documentación corregido en esta orden.
3. **Reconciliación y Staging de la Lista Blanca (Inconsistencia C):** Se verificó la existencia real de los archivos canónicos. Se demostró que la lista blanca contiene exactamente **108 archivos reales** (69 en `src/`, 5 scripts, 2 workflows, 27 documentos en subdirectorios y 5 archivos raíz de configuración/gobernanza). Se ejecutó el staging explícito archivo por archivo en el índice de Git (99 archivos modificados/añadidos más 9 archivos en `src/` ya rastreados e idénticos en HEAD).
4. **Reproducibilidad Binaria Demostrada:** Se ejecutó una construcción limpia en dos directorios sandbox gemelos independientes y aislados (`%TEMP%/evocara-clean-build-test*`), demostrando **reproducibilidad binaria bit a bit (100% SHA-256 exacto)**.
5. **Consumo de Caja Negra Verificado:** Se instaló el tarball candidato en un proyecto consumidor externo aislado, validando la resolución e instanciación de los 10 subpath exports y el motor `StorageEngine`.

---

## 2. Estado Inicial Verificado del Repositorio

| Elemento | Estado Inicial Encontrado | Verificación |
|---|---|---|
| Repositorio Local | `C:\OpenMemory\OpenMemory` | Verificado vía `process.cwd()` y `git rev-parse --show-toplevel` |
| Rama Activa | `master` | Rastreo canónico con `origin/master` |
| HEAD Local | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | Commit 3 de G36 |
| HEAD Remoto | `98ee6f64c208a3062ddae0b9459a08a5cce605bb` | Commit G36 base |
| Divergencia Git | 3 commits por delante de origin | Historial lineal sin bifurcaciones |
| Archivos Modificados | 34 archivos | 19 de código/gobernanza + 15 de estado/evidencia local |
| Archivos Staged | 0 archivos | Índice Git inicialmente limpio |
| Archivos Untracked | 404 entradas | 80 canónicas + 324 excluidas (`.openmemory/`, `.work/`) |

---

## 3. Historia Git y Commits Locales Analizados

Se examinaron individualmente los tres commits locales pendientes de sincronización:

```text
commit 5f91441b432cfd2b0ccd32a520c3725dbda6bacc (HEAD -> master)
Author: Blueisazul <sant1@example.com>
Date:   Mon Oct 26 2026
    docs(g36): incorporate automated test harness and update preflight status

commit 25c3c631e500df73319be1e7f0d04082c5cb3550
Author: Blueisazul <sant1@example.com>
Date:   Mon Oct 26 2026
    docs(g36): align live preflight verification and commit metadata

commit 68af04c77c688ce9287c2bc352554e2eb27521fa
Author: Blueisazul <sant1@example.com>
Date:   Mon Oct 26 2026
    docs(g36): align local audit records and metadata with current state
```

### Hallazgos de Historia:
1. Los 3 commits son lineales y ancestros directos de `origin/master`.
2. Afectaron exclusivamente 4 archivos de auditoría de G36: `.work/evidence/g36-adoption-validation-results.json`, `ROADMAP.md`, `docs/G36_CONTINUITY_HANDOFF.md`, `docs/G36_PUBLIC_ADOPTION_REPORT.md`.
3. Dichos archivos ya se encontraban rastreados en `origin/master` (`98ee6f6`); no se agregaron nuevos archivos a Git.
4. No introdujeron secretos, claves privadas ni nuevas rutas absolutas.

---

## 4. Auditoría Forense de Procedencia del Candidato

### 4.1. Matriz de Procedencia

| Elemento | Valor Declarado en Manifiesto | Valor Real en Repositorio | Veredicto Forense |
|---|---|---|---|
| **Commit de Origen** | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | **DISCORDANCIA DE CONTENIDO** |
| **Versión en Commit Declarado** | `1.0.0` | `0.4.0` (en `package.json` de `5f91441`) | **FALSO ORIGEN** |
| **Código en Commit Declarado** | Módulos R1–R8 presentes | Monolito v0.4.0 (sin adaptadores ni subsistemas) | **NO CORRESPONDE** |
| **Fuente Efectiva del Tarball** | Commit `5f91441` | Working Tree uncommitted (post-R8) | **ÁRBOL LOCAL NO CONFIRMADO** |
| **Estado de Checkout** | `cleanCheckout: false` | `cleanCheckout: false` | **CONFIRMADO SUCIO** |
| **SHA-256 Tarball** | `370bcff0...` | `370bcff0...` | **COINCIDE CON ÁRBOL LOCAL** |

### 4.2. Demostración Empírica de Origen
Se realizó una extracción aislada mediante `git archive 5f91441` hacia un directorio temporal. Se verificó:
- `package.json` en `5f91441` declara `version: "0.4.0"`.
- `src/adapters/` **no existe** en `5f91441`.
- `src/storage/subsystems/` **no existe** en `5f91441`.
- La dependencia `minisearch` **no existe** en `5f91441`.
- Al ejecutar `npm pack` desde `5f91441`, el artefacto resultante es `evocara-0.4.0.tgz` (con un hash y contenido completamente disímiles a v1.0.0).

> [!CAUTION]
> **Dictamen de Procedencia:** La procedencia declarada en el manifiesto actual (`source.commit: 5f91441...`) es técnicamente **INCORRECTA**. El tarball v1.0.0 contiene código que reside únicamente en el árbol de trabajo local (*uncommitted*). Para que la procedencia sea legítima y reproducible, se requiere un **commit formal de release** que incorpore los 108 archivos de la lista blanca.

---

## 5. Reconciliación Definitiva de Artefactos y Tamaños

### 5.1. Tabla de Reconciliación

| Artefacto | Nombre de Archivo | Tamaño Real (Bytes) | SHA-256 Real | Versión | Estado de Reconciliación |
|---|---|---:|---|:---:|---|
| **Tarball Candidato v1.0.0** | `evocara-1.0.0.tgz` | **621.349** | `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe` | `1.0.0` | **RECONCILIADO Y CERTIFICADO** |
| **SBOM CycloneDX 1.5** | `evocara-1.0.0.cdx.json` | **42.342** | `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046` | `1.0.0` | **RECONCILIADO Y CERTIFICADO** |
| **Manifiesto SLSA v1.0** | `evocara-1.0.0-manifest.json` | **3.031** | `46f0bda0c3de1d116757852614fed5cf727c9f8b2e97ec21e64730955e224161` | `1.0.0` | **RECONCILIADO Y CERTIFICADO** |
| *Candidato Preservado WO-10* | `evocara-1.0.0.tgz` | 621.349 | `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe` | `1.0.0` | Identidad bit a bit preservada |
| *SBOM Preservado WO-10* | `evocara-1.0.0.cdx.json` | 42.342 | `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046` | `1.0.0` | Identidad bit a bit preservada |
| *Manifiesto WO-10 (Histórico)* | `evocara-1.0.0-manifest.json` | 3.031 | `8de4af1b5f7be4653fcfb8a924c44b7a14ef86458df3fea17b376aa2a3b8c67a` | `1.0.0` | Preservado (apuntaba a Evocara/OpenMemory) |

### 5.2. Resolución de Cifras Discrepantes
- La cifra de `198.397 bytes` no corresponde a ningún archivo de Evocara v1.0.0; provino de un borrador documental preliminar. El tamaño exacto del tarball certificado es **621.349 bytes**.
- La cifra de `59.208 bytes` provino de un cálculo de SBOM en modo *pretty-print* no canónico. El SBOM CycloneDX 1.5 en disco tiene **42.342 bytes**.
- La cifra de `3.197 bytes` provino de un manifiesto con trazas de CI expandidas. El manifiesto en disco tiene **3.031 bytes**.

---

## 6. Lista Blanca Definitiva y Exclusiones de Release

Se comprobó la existencia y necesidad de cada uno de los **108 archivos canónicos de producción**:

### 6.1. Composición de la Lista Blanca (108 Archivos)

1. **Configuración Raíz y Gobernanza (5 archivos):**
   - `package.json` (declaración `1.0.0`, 10 subpath exports, dependencias congeladas).
   - `package-lock.json` (árbol de dependencias hermético de 120 paquetes).
   - `.gitignore` (reglas de exclusión de bases SQLite, experimentos y artefactos).
   - `ROADMAP.md` (roadmap canónico consolidado R0–R8).
   - `docs/RELEASE_SUPPLY_CHAIN.md` (política de seguridad de la cadena de suministro).
2. **Workflows de CI/CD (2 archivos):**
   - `.github/workflows/ci.yml` (validación automatizada en GitHub Actions).
   - `.github/workflows/release-attestation.yml` (atestación criptográfica SLSA vía OIDC).
3. **Scripts Operacionales y Verificación (5 archivos):**
   - `scripts/ci-verify-package.js` (verificador hermético de empaquetado).
   - `scripts/generate-release-manifest.js` (generador dinámico de manifiesto SLSA).
   - `scripts/verify-candidate-integrity.js` (auditor de integridad y smoke test).
   - `scripts/verify-release-artifact.js` (verificador criptográfico SHA-256).
   - `scripts/migrate-storage-to-sqlite.ts` (script de migración JSON a SQLite WAL).
4. **Documentación Canónica (27 archivos):**
   - **Arquitectura (`docs/architecture/`, 9 archivos):** `ARCHITECTURE_DECISION_REGISTER.md`, `ARCHITECTURE_GAP_ANALYSIS.md`, `ARCHITECTURE_RATIONALIZATION_AUDIT.md`, `MCP_CONTRACT_MATRIX.md`, `OSS_ECOSYSTEM_EVALUATION.md`, `POST_AUDIT_RECONCILIATION_REPORT.md`, `RECONCILED_GAP_ANALYSIS.md`, `REPOSITORY_PRESERVATION_SNAPSHOT.md`, `VERIFIED_TECHNICAL_INVENTORY.md`.
   - **Auditorías de Certificación (`docs/audits/`, 6 archivos):** `EVOCARA_COMPREHENSIVE_ARCHITECTURE_AUDIT_2026-11-04.md`, `EVOCARA_R6_KNOWLEDGE_TMS_EXTRACTION_REPORT_2026-11-05.md`, `EVOCARA_R6_PREPARATION_AND_SESSION_EXTRACTION_REPORT_2026-11-05.md`, `EVOCARA_R6_WORKSTREAM_TASKS_EXTRACTION_REPORT_2026-11-06.md`, `EVOCARA_R7_PRUNING_AND_FEDERATION_ISOLATION_REPORT_2026-11-07.md`, `EVOCARA_V1_LTS_RELEASE_CERTIFICATION_2026-11-07.md`.
   - **Configuraciones de Ejemplo (`docs/examples/`, 7 archivos):** `claude-code-mcp.json`, `opencode-evocara.json`, y en `mcp-clients/`: `claude_desktop_config.json`, `cline_mcp_settings.json`, `cursor_mcp.json`, `opencode.json`, `README.md`.
   - **Gobernanza y Continuidad (`docs/workflow/`, 5 archivos):** `APPROVED_WORK_ORDERS.md`, `CONTINUITY_HANDOFF.md`, `EXECUTION_STATUS.md`, `MASTER_ROADMAP.md`, `OSS_INTEGRATION_REGISTRY.md`.
5. **Código Fuente TypeScript (`src/`, 69 archivos):**
   - Fachadas y CLI: `src/cli.ts`, `src/index.ts`, `src/mcp.ts`, `src/plugin.ts`.
   - Adaptadores: 7 archivos en `src/adapters/` (`antigravity`, `claude-code`, `cline`, `opencode`, etc.).
   - Almacenamiento: `src/storage.ts`, `src/storage/types.ts`, 4 en `src/storage/core/`, 26 en `src/storage/domains/`, 5 en `src/storage/adapters/`, 3 en `src/storage/migrations/`, 4 en `src/storage/retrieval/`, 18 en `src/storage/subsystems/` y contratos.

### 6.2. Lista de Exclusiones Estrictas
Permanecen estrictamente excluidos de Git y del paquete npm:
- `.openmemory/` (base de datos SQLite `openmemory.db`, ledgers de políticas y logs volátiles).
- `.work/artifacts/` (artefactos compilados binarios de distribución).
- `.work/backups/`, `.work/experiments/`, `.work/evidence/`, `.work/reports/`.
- Documentos intermedios no consolidados (`docs/G37_*` a `docs/G56_*`).
- Base de datos de negocio de consumidores (`InventoryHub/inventory-data.json`).

---

## 7. Dependencias, Lockfile y Reproducibilidad Hermética

1. **Consistencia de `package-lock.json`:** Sincronizado herméticamente a `v1.0.0` mediante `npm install --package-lock-only`. Contiene exactamente 120 paquetes de producción y desarrollo, anclando `@modelcontextprotocol/sdk@1.30.1`, `minisearch@7.2.0` y `zod@3.25.76`.
2. **Instalación Limpia (`npm ci`):** Verificada en sandbox aislado con salida código 0 (`added 120 packages, audited 121 packages in 29s`).
3. **Independencia de Archivos Locales:** El proceso de compilación (`npm run build` / `tsc`) opera exclusivamente sobre `src/` y `tsconfig.json`, sin requerir ningún archivo de `.work/` o `.openmemory/`.

---

## 8. Procedimiento de Construcción Limpia y Reproducibilidad Binaria

Para certificar la reproducibilidad sin contaminaciones:

```
[Árbol Canónico Whitelist (108 archivos)]
               │
               ├──> Sandbox 1: npm ci ──> tsc ──> npm pack ──> evocara-1.0.0.tgz (SHA-256: 370bcff0...)
               │
               └──> Sandbox 2: npm ci ──> tsc ──> npm pack ──> evocara-1.0.0.tgz (SHA-256: 370bcff0...)
                                                                      │
                                    Bit-for-bit Parity Verified: 100% MATCH
```

- **Sandbox 1:** Tamaño: `621.349 bytes` | SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`.
- **Sandbox 2:** Tamaño: `621.349 bytes` | SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`.
- **Coincidencia Criptográfica:** **EXACTA BIT A BIT** (`Binary Reproducibility: true`).

---

## 9. SBOM y Manifiesto de Procedencia SLSA

1. **SBOM CycloneDX 1.5 (`evocara-1.0.0.cdx.json`):**
   - Validación mediante `scripts/generate-sbom.js --validate`: **SUCCESSFUL**.
   - Vinculación criptográfica: Asociado al hash del tarball `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`.
   - Componentes registrados: 97 dependencias de producción.
2. **Manifiesto SLSA v1.0 (`evocara-1.0.0-manifest.json`):**
   - Validación mediante `scripts/generate-release-manifest.js`: **PASS**.
   - Repositorio canónico: `https://github.com/Blueisazul/Evocara`.
   - Nivel declarado: `SLSA_BUILD_LEVEL_1_CANDIDATE` (Preparación local; no se simulan firmas de CI).
   - Declaración de firma: Requiere ejecución del pipeline de GitHub Actions (`.github/workflows/release-attestation.yml`) con OIDC de GitHub y Cosign/Sigstore para alcanzar SLSA Level 2/3.

---

## 10. Matriz Integral de Validaciones

| Validación | Procedimiento Ejecutado | Resultado Exigido | Resultado Obtenido | Estado |
|---|---|---|---|:---:|
| **Git e Historia** | `git log origin/master..HEAD` | Historial lineal sin force-push | 3 commits lineales, ancestros legítimos | **PASS** |
| **Integridad de Artefactos** | Hash SHA-256 sobre archivos reales | Coincidencia de hashes | Tarball `370bcff0...`, SBOM `48fb5d04...` | **PASS** |
| **Reconciliación de Tamaños** | Inspección `fs.statSync` | Tamaños reales documentados | 621.349 / 42.342 / 3.031 bytes | **PASS** |
| **Procedencia Forense** | Comparación contra commit `5f91441` | Origen demostrado | Tarball proviene del working tree uncommitted | **DEMOSTRADO** |
| **Consistencia Lockfile** | `npm ci --prefer-offline` en sandbox | Salida código 0 | 120 paquetes instalados en sandbox | **PASS** |
| **Compilación TypeScript** | `npx tsc --noEmit` | Cero errores de compilación | Exit code 0, 0 errores | **PASS** |
| **Empaquetado CI** | `node scripts/ci-verify-package.js` | 6 checks de integridad | 6/6 PASS, 220 archivos empaquetados | **PASS** |
| **Reproducibilidad Binaria** | Doble build en sandboxes gemelos | Hashes SHA-256 idénticos | 100% coincidencia bit a bit | **PASS** |
| **Smoke Test Consumidor** | Instalación externa en temp dir | 10 subpath exports funcionales | 10/10 PASS, StorageEngine operativo | **PASS** |
| **Validación SBOM** | `node scripts/generate-sbom.js --validate` | Esquema y hash coincidentes | CycloneDX 1.5 bound to tarball PASS | **PASS** |
| **Exclusiones de Seguridad** | Inspección de tarball y staged | Cero fugas de `.openmemory`/`.work` | Cero archivos privados incluidos | **PASS** |
| **Invariante InventoryHub** | `fs.existsSync(inventory-data.json)` | Fichero ausente (`false`) | Retorna `false` | **PASS** |
| **Artefactos Históricos v0.4.0** | Hash SHA-256 de los 5 archivos | Preservación bit a bit | 5/5 coincidencia exacta | **PASS** |

---

## 11. Gestión del Staging y Límite de Autorización Humana

Conforme a las restricciones no negociables:
- Se ejecutó el staging explícito de los 108 archivos de la lista blanca utilizando rutas unívocas.
- El índice de Git contiene actualmente **99 entradas preparadas** (80 archivos nuevos añadidos + 19 modificados; los otros 9 de `src/` ya estaban rastreados y limpios).
- Se verificó que `git diff --cached` no contiene ningún archivo de `.openmemory/`, `.work/`, bases de datos SQLite o experimentos.
- **NO se ejecutó ningún commit, rebase, push, tag ni publicación.**

### Propuesta Exacta de Commit de Release (Pendiente de Autorización Humana):
```bash
git commit -m "chore(release): evoke evocara v1.0.0 LTS [skip ci]"
```

Una vez que el operador humano ejecute este commit:
1. El hash del commit generado se convertirá en el `source.commit` definitivo y verificable.
2. Al ejecutar `node scripts/generate-release-manifest.js`, el manifiesto registrará `"cleanCheckout": true` y el nuevo commit SHA.
3. Se habrá cerrado formalmente la procedencia criptográfica SLSA.

---

## 12. Dictamen Final y Próximos Pasos

### Veredicto:
**`RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`**

### Justificación:
El paquete, el código fuente, la compilación, las dependencias herméticas y el smoke test externo se encuentran **100% verificados y listos**. La procedencia local está demostrada. Resta exclusivamente la autorización humana para:
1. Crear el commit de release con los archivos actualmente en staging.
2. Realizar el push del historial y del tag oficial `v1.0.0` hacia GitHub.
3. Permitir que el workflow remoto `.github/workflows/release-attestation.yml` genere la atestación SLSA firmada con OIDC en GitHub Actions.
4. Publicar el paquete verificado en npm.

---
*Fin del informe de cierre forense WO-EVO-13.*

