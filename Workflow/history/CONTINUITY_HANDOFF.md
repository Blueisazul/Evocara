# Documento de Continuidad Operativa (Continuity Handoff) — Post-WO-EVO-13
## Cierre Forense y Reproducible del Release v1.0.0 LTS

- **Fecha:** 8 de noviembre de 2026
- **Estado Global:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`
- **Workspace Canónico:** `C:\OpenMemory` (Repositorio: `C:\OpenMemory\OpenMemory`)
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Rama:** `master` (HEAD Local: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`, Remoto `origin/master`: `98ee6f64c208a3062ddae0b9459a08a5cce605bb`)
- **Veredicto Arquitectónico:** `RELEASE_READY_WITH_EXTERNAL_VALIDATION_PENDING`
- **Último Gate Ejecutado:** `WO-EVO-13` (`COMPLETED`: Demostración forense de procedencia del tarball frente al working tree post-R8; reconciliación definitiva de tamaños a 621.349 / 42.342 / 3.031 bytes; validación de la lista blanca de 108 archivos canónicos; staging explícito en el índice Git de 99 archivos de producción y gobernanza; validación de reproducibilidad binaria 100% bit a bit en twin sandboxes; y smoke test de consumo externo con 10/10 subpath exports e instanciación de StorageEngine).

---

## 1. Qué se Verificó y Corrigió en WO-EVO-13

1. **Procedencia Forense Demostrada:**
   - Se comprobó que el commit local `5f91441` declara `version: "0.4.0"` y carece de los subsistemas y adaptadores de v1.0.0.
   - El tarball `evocara-1.0.0.tgz` fue compilado a partir del árbol de trabajo local (*working tree*) posterior a R1–R8.
   - La procedencia se clasificó como `UNVERIFIED_AGAINST_LOCAL_HEAD` a la espera del commit formal de release.
2. **Reconciliación de Tamaños:**
   - Se desterraron las cifras desfasadas (`198.397`, `59.208`, `3.197`).
   - Se certificaron los tamaños exactos: Tarball `621.349 bytes` (`370bcff0...`), SBOM `42.342 bytes` (`48fb5d04...`), Manifiesto `3.031 bytes` (`46f0bda0...`).
3. **Staging Explícito de la Lista Blanca:**
   - Se auditaron y añadieron al índice de Git los 108 archivos canónicos sin incluir ningún archivo de `.openmemory/`, `.work/` o bases SQLite locales.
4. **Reproducibilidad Binaria:**
   - Dos builds independientes en sandboxes limpios aislados generaron hashes SHA-256 idénticos bit a bit (`370bcff0...`).
5. **Smoke Test de Caja Negra:**
   - Se instaló el tarball en un proyecto consumidor externo (`%TEMP%/evocara-consumer-smoke-test-2`), validando los 10 subpath exports (`.`, `./storage`, `./stage-engine`, `./master-prompt`, `./installer`, `./plugin`, `./mcp`, `./cli`, `./package.json`, `./adapters`) y la instanciación de `StorageEngine`.

---

## 2. Estado de los Artefactos Candidatos Vigentes

- **Tarball Candidato v1.0.0:** `.work/artifacts/evocara-1.0.0.tgz` (SHA-256: `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe`, **621.349 bytes**) [CERTIFICADO]
- **SBOM CycloneDX 1.5:** `.work/artifacts/evocara-1.0.0.cdx.json` (SHA-256: `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046`, **42.342 bytes**, 97 componentes) [CERTIFICADO]
- **Manifiesto SLSA v1.0:** `.work/artifacts/evocara-1.0.0-manifest.json` (SHA-256: `46f0bda0c3de1d116757852614fed5cf727c9f8b2e97ec21e64730955e224161`, **3.031 bytes**, `Blueisazul/Evocara`) [CERTIFICADO]
- **Artefactos Históricos v0.4.0:** 5/5 artefactos intactos y preservados bit a bit.
- **Invariante de Exclusión:** `InventoryHub/inventory-data.json` no existe (`false`).

---

## 3. Estado Actual del Índice Git (Staging Preparado)

El área de staging contiene actualmente **99 archivos preparados** para el commit de release:
- 5 archivos de configuración raíz y gobernanza (`package.json`, `package-lock.json`, `.gitignore`, `ROADMAP.md`, `docs/RELEASE_SUPPLY_CHAIN.md`).
- 2 workflows de CI/CD (`.github/workflows/ci.yml`, `.github/workflows/release-attestation.yml`).
- 5 scripts canónicos de verificación y migración.
- 27 documentos canónicos en `docs/architecture/` (9), `docs/audits/` (6), `docs/examples/` (7) y `docs/workflow/` (5).
- 60 archivos TypeScript nuevos/modificados en `src/` (los otros 9 archivos de `src/` ya estaban rastreados y limpios en HEAD).

---

## 4. Pruebas Aprobadas y Pruebas Pendientes

### Pruebas Aprobadas:
- Compilación TypeScript (`npx tsc --noEmit`): 0 errores.
- Empaquetado hermético (`scripts/ci-verify-package.js`): 6/6 checks aprobados.
- Validación de SBOM (`scripts/generate-sbom.js --validate`): CycloneDX 1.5 verificado y vinculado al tarball.
- Doble build independiente: Reproducibilidad binaria bit a bit demostrada.
- Smoke test de consumo externo: 10/10 subpath exports e instanciación de StorageEngine aprobados.

### Pruebas Pendientes (Dependientes de Infraestructura Remota):
- Atestación firmada SLSA Level 2/3 mediante GitHub Actions OIDC y Cosign (requiere push a GitHub y ejecución del workflow remoto).

---

## 5. Acciones que Requieren Autorización Humana

El operador humano debe ejecutar conscientemente la siguiente secuencia:

### Paso 1: Formalizar el Commit de Release
```bash
git commit -m "chore(release): evoke evocara v1.0.0 LTS [skip ci]"
```

### Paso 2: Regenerar el Manifiesto con el Commit Definitivo
```bash
node scripts/generate-release-manifest.js
git add .work/artifacts/evocara-1.0.0-manifest.json
git commit --amend --no-edit
```

### Paso 3: Sincronización Remota hacia GitHub
```bash
git push origin master
```

### Paso 4: Creación y Publicación del Tag Oficial Git v1.0.0
```bash
git tag -a v1.0.0 -m "Release v1.0.0 LTS"
git push origin master --tags
```

### Paso 5: Publicación en el Registro Público de npm
```bash
npm publish .work/artifacts/evocara-1.0.0.tgz --access public
```

### Paso 6: Formalización de la GitHub Release
Adjuntar en GitHub Releases los 3 artefactos:
- `evocara-1.0.0.tgz`
- `evocara-1.0.0.cdx.json`
- `evocara-1.0.0-manifest.json`
