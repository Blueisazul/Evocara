# Current State Quick Reference Card — Evocara
## Ficha de Consulta Rápida del Estado Técnico y Operativo

---

### 1. Coordenadas del Repositorio y Workspace Canónico

| Parámetro | Valor Canónico Actual | Estado de Verificación |
|---|---|---|
| **Ruta Canónica de Trabajo** | `C:\Evocara` | **Activa y Verificada** |
| **Repositorio Remoto** | `https://github.com/Blueisazul/Evocara.git` | Canónico |
| **Rama Activa** | `master` | Sincronización lineal |
| **HEAD Local** | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | 3 commits por delante de origin |
| **origin/master** | `98ee6f64c208a3062ddae0b9459a08a5cce605bb` | Remoto inalterado |
| **Estado del Staging Git** | **128 entradas en staging previo a AE-002 + modificaciones AE-002 en working tree** | Respaldo previo verificado en `.work/backups/ae-002-pre-remediation-2026-12-23/` |
| **Versión del Paquete** | `1.0.0` (Candidato en remediación AE-002 — **NO LIBERADA**) | Congelada en `package.json`; sin commit/tag/publicación |
| **Dictamen Técnico Actual** | **`AE008_READY_FOR_HUMAN_CONSOLIDATION`** | 0 vulnerabilidades totales (`npm audit` y `npm audit --omit=dev`); 17/17 suites canónicas en clean-room (136 rutas); `ADR-EVO-16/17` `ACCEPTED`; ver `EVOCARA_MASTER_PROJECT_STATE.md` |

---

### 2. Candidato de Release y Artefactos Certificados

- **Tarball Histórico (Pre-poda Preservado):** `C:\Evocara\.work\artifacts\historical-stale-v1.0.0\evocara-1.0.0.tgz`
  - *Tamaño:* **621.349 bytes**
  - *SHA-256:* `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`
  - *Clasificación:* `RELEASE_ARTIFACT_STALE` (preservado íntegramente con manifiesto y SBOM pre-poda asociados).
- **Tarball Candidato LTS Certificado (WO-EVO-27):** `C:\Evocara\.work\artifacts\evocara-1.0.0.tgz`
  - *Tamaño:* **464.118 bytes** (~464.1 kB)
  - *SHA-256:* `ad5406286db083f09db8f9fdee6b63f2d015300e92c700a1986106598e93c5c7`
  - *Archivos Empaquetados:* Exactamente **160 archivos** (cero fugas de código muerto federado, tests o internos).
  - *Clasificación:* `RELEASE_CANDIDATE_PENDING_FINAL_COMMIT_TAG` (empacado reproduciblemente, instalado y verificado en sandbox externo de caja negra).
- **SBOM CycloneDX 1.5 Certificado (WO-EVO-27):** `C:\Evocara\.work\artifacts\evocara-1.0.0.cdx.json`
  - *Tamaño:* **42.342 bytes**
  - *SHA-256:* `31421e5e3b0ead97f04a3acd078fe4ef3b57805e2e9c8bbda84bdf2570277c60`
  - *Componentes:* 97 dependencias registradas, criptográficamente vinculado al tarball.
- **Manifiesto SLSA v1.0 Certificado (WO-EVO-27):** `C:\Evocara\.work\artifacts\evocara-1.0.0-manifest.json`
  - *Tamaño:* **3.016 bytes**
  - *SHA-256:* `3a0cddd61b734cd2d8ed299a5ff675a7359cd2fe6ad5d55e3cd5d577060dcbba`
  - *Integridad:* Vinculación cruzada 100% verificada contra tarball y SBOM.
- **Artefactos Históricos v0.4.0:** 5/5 archivos preservados con coincidencia SHA-256 bit a bit.
- **Invariante Proscrito:** `InventoryHub/inventory-data.json` ausente (`false`).
- **Línea Base Protegida:** `C:\Users\sant1\Downloads\OpenMemory` intacta.
- **Fallback de Reversibilidad:** `C:\OpenMemory` intacto y disponible.

---

### 3. Salud Técnica del Código

- **Compilación TypeScript:** `npx tsc --noEmit` -> **0 errores** (Exit code 0).
- **Verificación de Empaquetado CI:** `node scripts/ci-verify-package.js` -> **6/6 checks PASS** (Win32).
- **Validación de Manifiesto:** `node scripts/generate-release-manifest.js --validate` -> **PASS**.
- **Dependencias en Repositorio:** `npm ci --prefer-offline` -> 120 paquetes herméticos instalados.
- **Subpath Exports Funcionales:** 10/10 comprobados en test de consumo externo de caja negra (`tests/subpath-contracts.test.ts`).
- **Perfil MCP Activo:** Perfil Curado de 8 herramientas por defecto (`profile: "curated"`) con guardián de autorización en tiempo de ejecución (`GAP-SEC-01`); auto-enrollment transparente de sesiones MCP implementado para herramientas de mutación curadas.
- **Persistencia Predeterminada:** JSON atómico (`robustAtomicWriteFileSync`) con recuperación indexada universal `MiniSearch` (`GAP-RET-01`).
- **Aislamiento Multi-Proyecto:** Dinámico y hermético fail-closed (`GAP-ISO-01`).

---

### 4. Gobernanza y Estado de Fases

- **Última Work Order Ejecutada:** `WO-EVO-30` (Cierre de Condiciones de Release y Preparación Final de Evocara v1.0.0 LTS) — **COMPLETADA Y VERIFICADA (100%)**.
- **Work Orders Recientes Concluidas:**
  - `WO-EVO-29` (Preflight Final, Reconciliación de Release y Preparación de Autorización Humana) — **COMPLETADA (100%)**.
  - `WO-EVO-28` (Cierre Controlado de Git y Publicación Trazable de Evocara v1.0.0 LTS — Bloque D) — **COMPLETADA (100%)**.
  - `WO-EVO-27` (Generación, Certificación y Trazabilidad de Artefactos de Release v1.0.0 LTS — Bloque C) — **COMPLETADA (100%)**.
  - `WO-EVO-26` (Validación Final de Código, Build y Compatibilidad Multiconsumidor — Bloque B) — **COMPLETADA (100%)**.
  - `WO-EVO-25` (Cierre de Gobernanza Arquitectónica, Resolución de ADR y Congelación de Contratos Públicos v1.0.0 LTS) — **COMPLETADA (100%)**.
  - `WO-EVO-24` (Pre-Release Governance, Reconciliación de Evidencias y Preparación de Autorización Humana) — **COMPLETADA (100%)**.
  - `WO-EVO-23` (Fase 6: Validación Multiconsumidor y Certificación de Release LTS) — **COMPLETADA (100%)**.
  - `WO-EVO-22` (Fase 5: Seguridad MCP, MiniSearch en JSON y Aislamiento Multi-Proyecto) — **COMPLETADA (100%)**.
  - `WO-EVO-21` (Consolidación Arquitectónica, Unificación del Estado y Simplificación del Núcleo) — **COMPLETADA (100%)**.
  - `WO-EVO-24` (Pre-Release Governance y Auditoría de Expediente de Release) — **COMPLETADA (100%)**.
  - `WO-EVO-25` (Cierre de Gobernanza, Resolución ADR-EVO-16/17 y Congelación Contratos) — **COMPLETADA (100%)**.
- **Contratos Públicos Congelados:** Formalizados canónicamente en `Workflow/09_PUBLIC_CONTRACTS_V1.md`.
- **Dictamen de Alineación Arquitectónica y Release:** **`READY_WITH_DOCUMENTED_LIMITATIONS`** (Candidato técnicamente apto para publicación bajo autorización humana).
- **Estado de Pruebas Automatizadas:** **155 checks verificados (100% éxito)** (130 checks en `tests/`, 6 checks CI, 19 checks de hardening).
- **Estado de Compilación y Empaquetado:** `npx tsc --noEmit` 0 errores; `ci-verify-package.js` 6/6 checks PASS.
- **Siguiente Hito:** **Decisión humana informada de publicación v1.0.0 LTS** (sin operaciones automáticas en git ni npm).
- **Bloqueos Operativos:** Ninguno a nivel de código local ni pruebas.
- **Acciones Reservadas Exclusivamente a la Decisión Humana:**
  1. Revisión y ratificación de expedientes de decisión para `ADR-EVO-16` y `ADR-EVO-17`.
  2. Aprobación final para publicación del paquete v1.0.0 LTS.
  3. Ejecución de la secuencia de publicación trazable documentada en `Workflow/WO-EVO-24.md` y `WO-EVO-25.md`.

