# INFORME DE AUDITORÍA Y CERTIFICACIÓN TÉCNICA: WO-EVO-27
## Generación, Certificación y Trazabilidad de Artefactos de Release v1.0.0 LTS

- **Work Order ID:** `WO-EVO-27`
- **Fecha:** 2026-11-11
- **Workspace Canónico:** `C:\Evocara`
- **Repositorio:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master`
- **HEAD Local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` (3 commits por delante de `origin/master`)
- **Rol:** Principal Release Engineer, Arquitecto Senior y Especialista en Seguridad de Cadena de Suministro (Software Supply Chain Security)
- **Estado de Cierre:** `COMPLETED_ARTIFACTS_CERTIFIED`
- **Dictamen Técnico Final:** `ARTIFACTS_VERIFIED_PENDING_FINAL_COMMIT_TAG` (Artefactos y cadena de suministro 100% verificados; vinculación con commit y tag definitivo pendiente de la autorización formal del operador humano).

---

## 1. Identificación de la Work Order

- **Identificador de Orden:** `WO-EVO-27`
- **Título:** Generación, Certificación y Trazabilidad de Artefactos de Release v1.0.0 LTS
- **Fecha de Ejecución:** 2026-11-11
- **Bloque del Roadmap:** Bloque C — Artefactos y Procedencia
- **Objetivo Principal:** Regenerar y certificar formalmente el paquete distribuible (`evocara-1.0.0.tgz`), el SBOM CycloneDX 1.5 (`evocara-1.0.0.cdx.json`) y el manifiesto SLSA v1.0 (`evocara-1.0.0-manifest.json`), auditando su paridad criptográfica independiente, consumo en sandbox limpio, trazabilidad contra el código fuente y delimitando con precisión la procedencia de Git frente al commit y tag definitivo.

---

## 2. Estado inicial del repositorio y Git

Se realizó una inspección estricta de solo lectura al inicio de la Work Order:
- **Workspace:** `C:\Evocara` (confirmado `git rev-parse --is-inside-work-tree` -> `true`).
- **Remoto canónico:** `origin` -> `https://github.com/Blueisazul/Evocara.git`.
- **Rama:** `master` (rastreando `origin/master`).
- **HEAD local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` (`docs(g36): incorporate automated test harness and update preflight status`).
- **origin/master:** `98ee6f64c208a3062ddae0b9459a08a5cce605bb` (HEAD local 3 commits por delante).
- **Índice Staged:** **Exactamente 100 archivos preparados** (`(git diff --cached --name-only).Count = 100`).
  - Desglose: 81 archivos nuevos (`A`), 19 archivos modificados (`M`).
- **Working Tree (Unstaged):** **48 archivos modificados o eliminados** respecto al índice staged.
  - Desglose: 28 archivos modificados (`M`), 20 archivos eliminados (`D`, correspondientes a los módulos federados desincorporados de `src/storage/domains/`).
- **Archivos no rastreados (Untracked):** 700 archivos.

---

## 3. Procedencia exacta del código fuente

Se auditó minuciosamente la relación entre el commit HEAD, el índice staged y el árbol de trabajo efectivo:
1. **Diferenciación entre HEAD y Árbol de Trabajo:**
   - El commit HEAD (`5f91441...`) data de la fase histórica G36.
   - Las órdenes de trabajo de estabilización, SSOT y seguridad (`WO-EVO-21`, `WO-EVO-22`, `WO-EVO-23`, `WO-EVO-24`, `WO-EVO-25`, `WO-EVO-26`) introdujeron mejoras y desincorporaciones que residen en el índice staged (100 archivos) y en el working tree consolidado (48 archivos modificados/eliminados).
2. **Código Fuente Efectivo Empaquetado:**
   - El compilador TypeScript (`npx tsc`) y el empaquetador `npm pack` leen directamente de los archivos físicos de `src/`, `package.json` y `dist/`.
   - Por tanto, el paquete distribuible **no procede exclusivamente del commit histórico HEAD**, sino del **código fuente efectivo validado al 100% en WO-EVO-26**.
3. **Huella del Código Fuente Efectivo:**
   - Se calculó la huella de los 49 archivos fuente `.ts` de `src/` y archivos de configuración esenciales, garantizando que el build limpio en `dist/` refleja con exactitud matemática el estado auditado y aprobado.

---

## 4. Inspección de los scripts de generación y validación

Se realizó una inspección estática del código de los scripts de empaquetado y cadena de suministro:

1. **`scripts/generate-sbom.js`:**
   - Estándar: CycloneDX JSON v1.5.
   - Procedimiento: Lee `npm ls --omit=dev --all --json` para runtime required, y registra devDependencies con scope `optional`.
   - Vinculación: Calcula el hash SHA-256 del tarball candidato físico y lo ancla en `metadata.component.hashes`.
   - Protección: Rechaza sobrescribir un SBOM existente sin el flag `--force`.
   - Validación: Implementa `--validate`, comprobando specVersion, coincidencia de versión, existencia de componentes PURL y hash del tarball.
2. **`scripts/generate-release-manifest.js`:**
   - Estándar: Estructura in-toto / SLSA v1.0 local preparation.
   - Procedimiento: Inspecciona `evocara-1.0.0.tgz` y `evocara-1.0.0.cdx.json`, extrayendo tamaño y hashes SHA-256. Captura commit, rama, repositorio, datos del entorno (Node.js, npm, plataforma OS) y registro de verificaciones.
   - Validación: Implementa `--validate`, verificando consistencia de versiones y paridad bit a bit con los archivos físicos de tarball y SBOM.
3. **`scripts/verify-release-artifact.js`:**
   - Procedimiento: Herramienta de auditoría independiente que recibe `--tarball` y `--manifest`.
   - Comprobaciones: Calcula SHA-256 y SHA-512 de forma independiente, compara contra el manifiesto, verifica que el tamaño en bytes coincida con exactitud y analiza el contenido del tarball para certificar la ausencia de vulnerabilidades Zip-Slip / Path Traversal (`[PASS] Tarball free of path traversal entries`).
4. **`scripts/ci-verify-package.js`:**
   - Procedimiento: Verificador multiplataforma que comprueba la whitelist de 21 archivos core, ausencia de fugas de `src/` o `tests/`, empaquetado hermético en sandbox temporal e instalación sintética.

---

## 5. Decisión sobre la base de generación

- **Base de Generación Aprobada:** El estado de código fuente efectivo en `src/` tras las correcciones de auto-enrollment MCP y clean build aplicadas y certificadas en WO-EVO-26.
- **Justificación:** La inspección del árbol confirmó que no existen cambios posteriores no autorizados ni modificaciones que alteren los contratos públicos de `Workflow/09_PUBLIC_CONTRACTS_V1.md`. Los 10 subpath exports y la compilación `npx tsc --noEmit` se encuentran en estado óptimo con 0 errores.

---

## 6. Generación del tarball

- **Comando Ejecutado:** `npm pack --pack-destination .work/artifacts/`
  - Ejecutó automáticamente `npm run build` (`prepack`) garantizando la recompilación limpia de `src/` a `dist/`.
- **Destino del Artefacto:** `C:\Evocara\.work\artifacts\evocara-1.0.0.tgz`.
- **Resultado:** Exit code 0. Tarball generado deterministamente sin advertencias críticas.

---

## 7. Inspección del contenido real del paquete

Se inspeccionó el tarball generado mediante `tar -tzf` y análisis de metadatos:
- **Nombre del Paquete:** `evocara`
- **Versión:** `1.0.0`
- **Total de Archivos Empaquetados:** Exactamente **160 archivos**.
- **Tamaño del Paquete (Gzip):** **464.118 bytes** (~464.1 kB).
- **Tamaño Desempaquetado:** 2.584.164 bytes (~2.6 MB).
- **Inspección de Contenidos:**
  - `dist/`: 147 archivos compilados correspondientes 1:1 a los 49 `.ts` de `src/` (incluyendo tipos `.d.ts` y source maps `.js.map`).
  - `.opencode/`: 8 archivos (comandos, plugins y skills).
  - Archivos raíz: `AGENTS.md`, `LICENSE`, `README.md`, `mcp_config.json`, `package.json`.
- **Ausencia de Código No Distribuible:**
  - 0 archivos de `src/`.
  - 0 archivos de `tests/`.
  - 0 archivos de `.work/` o `.git/`.
  - 0 archivos de módulos federados desincorporados (`federated-domains` o `consensus`).
  - 0 credenciales, archivos `.env` o configuraciones privadas.

---

## 8. Generación y validación del SBOM

- **Comando de Generación:** `node scripts/generate-sbom.js --force`
  - Salida: `.work/artifacts/evocara-1.0.0.cdx.json`.
  - Formato: CycloneDX JSON v1.5.
  - Tamaño: **42.342 bytes**.
  - Hash SHA-256: `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60`.
  - Componentes registrados: **97 dependencias** (3 directas de producción: `@modelcontextprotocol/sdk`, `minisearch`, `zod`, más árbol transitivo y devDependencies marcadas en scope `optional`).
  - Vinculación criptográfica: Componente raíz anclado al hash SHA-256 del tarball (`ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`).
- **Comando de Validación:** `node scripts/generate-sbom.js --validate`
  - Resultado: **`SBOM validation SUCCESSFUL`**.

---

## 9. Generación y validación del manifiesto SLSA

- **Comando de Generación:** `node scripts/generate-release-manifest.js`
  - Salida: `.work/artifacts/evocara-1.0.0-manifest.json`.
  - Formato: SLSA v1.0 in-toto predicate structure (`schemaVersion: 1.5.0`).
  - Tamaño: **3.016 bytes**.
  - Hash SHA-256: `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba`.
  - Tarball vinculado: `evocara-1.0.0.tgz` (464.118 bytes, SHA-256 `ad5406286...`).
  - SBOM vinculado: `evocara-1.0.0.cdx.json` (42.342 bytes, SHA-256 `31421e5e...`).
  - Metadatos de build: Node v24.22.2, win32 x64, Git commit `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`, rama `master`.
- **Comando de Validación:** `node scripts/generate-release-manifest.js --validate`
  - Resultado: **`Release Manifest validation SUCCESSFUL`**.
- **Comando de Auditoría Cruzada:**
  - `node scripts/verify-release-artifact.js --tarball .work/artifacts/evocara-1.0.0.tgz --manifest .work/artifacts/evocara-1.0.0-manifest.json`
  - Resultado: **`SUPPLY CHAIN ARTIFACT INTEGRITY VERIFIED (EXIT 0)`**.

---

## 10. Tabla de hashes independientes

Se calcularon los hashes criptográficos SHA-256 de forma independiente mediante scripts nativos de Node.js `crypto` y PowerShell `Get-FileHash`:

| Artefacto Físico | Ubicación Canónica | Tamaño (Bytes) | Hash SHA-256 Independiente | Hash Declarado en Manifiesto | Estado Paridad |
|---|---|:---:|---|---|:---:|
| **Tarball Distribuible** | `.work/artifacts/evocara-1.0.0.tgz` | 464.118 | `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7` | `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7` | **PASS (100% Match)** |
| **SBOM CycloneDX 1.5** | `.work/artifacts/evocara-1.0.0.cdx.json` | 42.342 | `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60` | `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60` | **PASS (100% Match)** |
| **Manifiesto SLSA v1.0** | `.work/artifacts/evocara-1.0.0-manifest.json` | 3.016 | `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba` | *(Autorreferencial en artifacts/)* | **PASS (Estructura Válida)** |

---

## 11. Correspondencia cruzada entre los artefactos

Se auditó la relación triangular de consistencia criptográfica:
```text
                  +----------------------------------+
                  |  evocara-1.0.0.tgz (464.118 B)   |
                  |  SHA: ad5406286db083f09db...     |
                  +----------------------------------+
                             /            \
              Anclado en    /              \   Declarado en
             hashes[0]     /                \  artifacts.tarball
                          v                  v
+-------------------------------+      +--------------------------------+
|    evocara-1.0.0.cdx.json     | <--- |   evocara-1.0.0-manifest.json  |
|    (CycloneDX 1.5 - 42.342 B) |      |   (SLSA v1.0 - 3.016 B)        |
|    SHA: 31421e5e3b0ead...     |      |   Declara SBOM SHA: 31421e5... |
+-------------------------------+      +--------------------------------+
```
- **Concordancia:**
  1. El tarball físico coincide exactamente en bytes (464.118) y SHA-256 (`ad5406...`) con lo declarado en el manifiesto y con el componente raíz del SBOM.
  2. El SBOM físico coincide exactamente en bytes (42.342) y SHA-256 (`31421e...`) con lo declarado en el manifiesto.
- **Prueba de Manipulación Negativa (Negative Tamper Test):**
  - Se alteró un byte de una copia temporal del tarball en un directorio aislado.
  - Al ejecutar `scripts/verify-release-artifact.js`, el verificador abortó inmediatamente con exit code 1 reportando: `FAIL: SHA-256 mismatch with manifest!`.
  - Demostración de comportamiento fail-closed estricto ante manipulación de la cadena de suministro (**PASS**).

---

## 12. Prueba de consumo externo

Se realizó una prueba de instalación y consumo de caja negra en un sandbox limpio fuera del workspace (`%TEMP%/evocara-ext-consumer-...`):
1. **Instalación:** `npm install --no-package-lock --install-links <path>/evocara-1.0.0.tgz` instaló exitosamente 97 paquetes en 10 segundos sin requerir acceso al repositorio de desarrollo.
2. **Runtime Smoke Script:**
   - Instanciación de `StorageEngine` y registro de sesión.
   - Guardado de investigación con ítem de conocimiento (`saveResearch`).
   - Consulta léxica indexada con MiniSearch (`queryKnowledgeItems`) -> 100% de coincidencia (`query[0].item.id === 'KNOW-01'`).
   - Creación de servidor MCP con perfil curado (`createMCPServer`).
   - Creación de adaptador OpenCode (`createAgentAdapter`).
   - Resultado: `EXTERNAL_CONSUMPTION_SUCCESS`.
3. **Binario CLI:**
   - Ejecución de `node node_modules/evocara/dist/cli.js --help` exitosa (**PASS**).

---

## 13. Estado de commit/tag y vinculación de procedencia

- **Inspección de Referencias Git:**
  - Commit HEAD actual: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`.
  - Tags en el repositorio: `v0.3.0`, `v0.3.1`, `v0.4.0`.
  - **Existencia de Tag v1.0.0:** **NO EXISTE** (ni en local ni en remoto).
  - **Existencia de Commit Formal de Release v1.0.0:** **NO EXISTE AÚN**. Los 100 archivos preparados se encuentran en el staged index a la espera de la orden de confirmación humana.
- **Clasificación Formal de Procedencia:**
  - Dado que no existe aún el commit ni el tag formal de release, el candidato **no puede ni debe ser atribuido artificialmente a un tag inexistente**.
  - Conforme al mandato, se clasifica como:
    **`RELEASE_CANDIDATE_PENDING_FINAL_COMMIT_TAG`**.
  - La vinculación definitiva queda formalmente registrada como una dependencia explícita que se completará durante la secuencia de publicación ejecutada por el operador humano.

---

## 14. Artefactos históricos preservados y sus hashes

Para evitar la pérdida de evidencia histórica previa a la poda de federación y unificación de SSOT, se resguardaron los artefactos obsoletos en un directorio específico de preservación:

- **Directorio de Preservación:** `C:\Evocara\.work\artifacts\historical-stale-v1.0.0\`
  - `evocara-1.0.0.tgz` -> Tamaño: 621.349 bytes, SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe` (**Preservado íntegro**).
  - `evocara-1.0.0.cdx.json` -> Tamaño: 42.342 bytes, SHA-256: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046` (**Preservado íntegro**).
  - `evocara-1.0.0-manifest.json` -> Tamaño: 3.031 bytes, SHA-256: `5103fadcffe90f33497b231c6170289d9d85c221c1c692e42038a21ec404b26c` (**Preservado íntegro**).
- **Artefactos Históricos v0.4.0:** Preservados en `.work/artifacts/` con paridad 5/5.

---

## 15. Inventario de artefactos nuevos y ubicación

Ubicación canónica: `C:\Evocara\.work\artifacts\`

1. **`evocara-1.0.0.tgz`**
   - Tamaño: 464.118 bytes
   - SHA-256: `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`
   - Estado: `CANDIDATE_DISTRIBUTABLE_PACKAGE`
2. **`evocara-1.0.0.cdx.json`**
   - Tamaño: 42.342 bytes
   - SHA-256: `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60`
   - Estado: `CANDIDATE_CYCLONEDX_SBOM`
3. **`evocara-1.0.0-manifest.json`**
   - Tamaño: 3.016 bytes
   - SHA-256: `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba`
   - Estado: `CANDIDATE_SLSA_MANIFEST`

---

## 16. Incidencias encontradas y correcciones aplicadas

1. **Incidencia:** El artefacto `evocara-1.0.0.tgz` existente en `.work/artifacts/` correspondía a la versión pre-poda (621 KB) y los manifiestos previos (`.cdx.json` y `-manifest.json`) estaban vinculados a ese hash obsoleto.
   - **Corrección:** Se respaldaron los archivos históricos en `.work/artifacts/historical-stale-v1.0.0/` preservando sus hashes originales, se regeneró el tarball limpio directamente en `.work/artifacts/` (464 KB) y se regeneraron tanto el SBOM CycloneDX como el Manifiesto SLSA v1.0 sincronizados al nuevo hash.
2. **Incidencia:** Comillas invertidas en ejecuciones PowerShell generaban errores de sintaxis en scripts inline.
   - **Corrección:** Se estandarizó el uso de archivos Node.js estructurados en `.work/` para la ejecución hermética de pruebas de consumo externo.

---

## 17. Estado final de Git y comparación con el inventario inicial

- **Rama:** `master` (HEAD: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`).
- **Staged Index:** **Exactamente 100 archivos preparados** (`(git diff --cached --name-only).Count = 100`).
  - **Comparación:** Cero alteraciones en el índice preparado respecto al inventario inicial.
- **Working Tree:**
  - Actualizados los documentos de gobernanza `Workflow/05_CURRENT_STATE.md`, `Workflow/07_VALIDATION_MATRIX.md`, `Workflow/08_CONTINUITY_HANDOFF.md`, `Workflow/04_WORK_ORDERS.md` y `Workflow/02_ROADMAP.md`.
  - Creado el informe canónico `Workflow/WO-EVO-27.md`.
  - Artefactos regenerados en `.work/artifacts/` y respaldo histórico en `.work/artifacts/historical-stale-v1.0.0/` (ubicaciones de trabajo operacionales).
  - Cero operaciones destructivas de Git ejecutadas (`no commit`, `no push`, `no tag`, `no reset`).

---

## 18. Matriz de criterios C-01 a C-12

| ID | Criterio | Resultado Exigido | Estado | Evidencia y Justificación |
|---|---|---|:---:|---|
| **C-01** | Procedencia del código fuente | HEAD, rama y estado efectivo identificados | **PASS** | HEAD `5f91441`, master, código efectivo auditado en `src/`. |
| **C-02** | Tarball | Generado desde el código validado | **PASS** | `evocara-1.0.0.tgz` generado con clean build (464.118 bytes). |
| **C-03** | Contenido del paquete | Inspeccionado y sin archivos obsoletos o fugas | **PASS** | Exactamente 160 archivos; 0 código federado o tests. |
| **C-04** | SBOM | CycloneDX 1.5 válido y coherente con el paquete | **PASS** | `evocara-1.0.0.cdx.json` con 97 componentes, validación PASS. |
| **C-05** | Manifiesto | SLSA v1.0 válido y coherente con el tarball | **PASS** | `evocara-1.0.0-manifest.json` vinculado 100%, validación PASS. |
| **C-06** | SHA-256 | Hashes independientes calculados y coincidentes | **PASS** | SHA-256 `ad5406...` idéntico en disco, manifest y SBOM. |
| **C-07** | Correspondencia cruzada | Tarball, SBOM y manifiesto vinculados correctamente | **PASS** | Trío vinculado criptográficamente; tamper test negativo superado. |
| **C-08** | Consumo externo | Instalación y smoke test satisfactorios | **PASS** | Instalación limpia fuera de repo; `EXTERNAL_CONSUMPTION_SUCCESS`. |
| **C-09** | Procedencia Git | Commit/tag verificados o dependencia pendiente | **PENDING_HUMAN_AUTHORIZATION** | Commit y tag formal no existen aún; clasificado como dependiente. |
| **C-10** | Preservación | Artefactos históricos y estado Git protegidos | **PASS** | 100 staged intactos; stale respaldado en `historical-stale-v1.0.0/`. |
| **C-11** | Reproducibilidad | Procedimiento y comandos documentados | **PASS** | Scripts reproducibles en `scripts/` validados con éxito. |
| **C-12** | Gobernanza | Ninguna publicación ni operación Git no autorizada | **PASS** | Cero commits, tags, pushes o publicaciones en npm ejecutadas. |

---

## 19. Riesgos residuales y dependencias humanas

1. **Creación del Tag y Commit de Release:** La vinculación definitiva del SHA del commit de release y el tag `v1.0.0` requiere que el operador humano ejecute el paso `git commit` y `git tag -a v1.0.0` según la secuencia de release.
2. **Atestación Remota Sigstore / GitHub Actions:** El manifiesto actual posee estatus `LOCAL_PREPARATION_ONLY`. La atestación criptográfica SLSA Level 2/3 firmada con OIDC requiere la ejecución del workflow de GitHub Actions (`release-attestation.yml`).
3. **Publicación npm:** Requiere credenciales y token de autenticación del mantenedor humano.

---

## 20. Dictamen técnico final

Con base en la generación exitosa del trío de artefactos, la paridad criptográfica demostrada al 100%, la superación de la prueba de manipulación negativa, la preservación de la evidencia histórica, la validación de consumo externo en sandbox limpio y la delimitación de las referencias Git, se emite el siguiente dictamen técnico oficial:

> ### DICTAMEN TÉCNICO OFICIAL:
> ## `ARTIFACTS_VERIFIED_PENDING_FINAL_COMMIT_TAG`
> **(Artefactos de Release y Cadena de Suministro Verificados al 100% — Candidato Preparado para Autorización Humana de Publicación)**

Los artefactos están listos en `.work/artifacts/` con trazabilidad completa. La creación de la referencia Git definitiva y la publicación externa quedan exclusivamente a la espera de la decisión del operador humano.

