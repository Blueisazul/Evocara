# Manifiesto Oficial de Migración de Workspace
## WO-EVO-14 · Transición a C:\Evocara y Consolidación de Gobernanza

---

### 1. Metadatos de la Migración

| Parámetro | Detalle |
|---|---|
| **Fecha de Ejecución** | 2026-11-08 |
| **Workspace Origen** | `C:\OpenMemory\OpenMemory` |
| **Workspace Destino Canónico** | `C:\Evocara` |
| **Línea Base Histórica Protegida** | `C:\Users\sant1\Downloads\OpenMemory` (100% Intacta) |
| **Estado de Fallback Origen** | `C:\OpenMemory` (100% Intacto y Disponible) |
| **Estrategia de Migración** | Transferencia física completa de working tree y repositorio `.git/` con exclusión selectiva de cachés y base de datos local |
| **Veredicto de Migración** | **`MIGRATION_SUCCESSFUL_AND_VERIFIED`** |

---

### 2. Evidencia y Verificación de Respaldo Pre-Migración

- **Ruta del Archivo de Respaldo:**
  `C:\OpenMemory\OpenMemory\.work\backups\pre-wo-evo-14\snapshot-pre-wo-evo-14.tar.gz`
- **Tamaño del Respaldo:** `19.181.588 bytes`
- **Hash Criptográfico SHA-256:**
  `be56f6c57fb63d92d00f158c5e134572b8bd6ed261bb3d471a22fc2a407baac3`
- **Manifiesto de Respaldo:**
  `C:\OpenMemory\OpenMemory\.work\backups\pre-wo-evo-14\backup-manifest.json`
- **Prueba de Restauración Aislada:**
  - Ejecutada en directorio temporal aislado (`%TEMP%/test-restore-pre-wo-14`).
  - Verificación de paridad HEAD: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` [MATCH].
  - Verificación de rama: `master` [MATCH].
  - Verificación de entradas en staging: `100/100` [MATCH].
  - Verificación de archivos modificados sin staging: `15/15` [MATCH].
  - Verificación del tarball restaurado: SHA-256 idéntico [MATCH].
  - Limpieza de prueba: Directorio temporal eliminado con éxito.
  - **Resultado de Respaldo:** `BACKUP & RESTORATION TEST PASSED (100% VERIFIED)`.

---

### 3. Comparativa de Estado Git: Origen vs Destino

| Parámetro Git | Origen (`C:\OpenMemory\OpenMemory`) | Destino (`C:\Evocara`) | Paridad |
|---|---|---|---|
| **Rama** | `master` | `master` | **100% MATCH** |
| **HEAD Commit** | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | **100% MATCH** |
| **origin/master** | `98ee6f64c208a3062ddae0b9459a08a5cce605bb` | `98ee6f64c208a3062ddae0b9459a08a5cce605bb` | **100% MATCH** |
| **Remote URL** | `https://github.com/Blueisazul/Evocara.git` | `https://github.com/Blueisazul/Evocara.git` | **100% MATCH** |
| **Entradas en Staging (`git diff --cached`)** | 100 archivos (81 added, 19 modified) | 100 archivos (81 added, 19 modified) | **100% PRESERVADO** |
| **Archivos Modificados sin Staging** | 15 archivos | 15 archivos | **100% PRESERVADO** |
| **Archivos Untracked en Working Tree** | 624 archivos | 624 archivos | **100% PRESERVADO** |

---

### 4. Inventario de Exclusiones de Migración

Los siguientes elementos fueron excluidos deliberadamente de la copia a `C:\Evocara` para preservar la higiene arquitectónica:

1. **`node_modules/`:** Excluido para evitar arrastrar residuos de compilación o binarios nativos desalineados. Se regeneró limpiamente en `C:\Evocara` mediante `npm ci --prefer-offline` (120 paquetes herméticos instalados).
2. **`.openmemory/openmemory.db`:** Excluido para evitar transferir bases de datos locales o bloqueos de transacciones previas.
3. **Archivos de Bloqueo Transaccional (`*.db-wal`, `*.db-journal`):** Excluidos.

---

### 5. Verificación Criptográfica de Artefactos en Destino

| Artefacto | Tamaño Físico | Hash SHA-256 Esperado / Obtenido | Resultado |
|---|---|---|---|
| `evocara-1.0.0.tgz` | `621.349 bytes` | `370bcff0e9340e86cc74541448723e6bae3df2293be9be28e09e824fdd1c58fe` | **100% MATCH** |
| `evocara-1.0.0.cdx.json` | `42.342 bytes` | `48fb5d042293cb2427197c64d0e7c2080a5b8d22505559a3124c2ce9cbfb7046` | **100% MATCH** |
| `evocara-1.0.0-manifest.json` | `3.031 bytes` | `5103fadcffe90f33497b231c6170289d9d85c221c1c692e42038a21ec404b26c` | **100% MATCH** |
| `evocara-0.4.0.tgz` | Histórico | `70f31da7e822bfa8ece60395212e009cac9d39761d02af0325d6c3ee3b8a730a` | **100% MATCH** |
| `evocara-0.4.0.cdx.json` | Histórico | `6621e53a415cc7406c02bfcbf55a769c19e5591c338656baa876e23fe23bb0dc` | **100% MATCH** |
| `evocara-0.4.0-manifest.json` | Histórico | `5edeb88fd07cffa85c803fe1bd347205c019a91c6dbdca83d0e8859d76ed5108` | **100% MATCH** |
| `pre-wo-evo-02/snapshot.zip` | Histórico | `1c6a7b74dac21c9910a7fa462db7d8337cbae5f2cfefeb2e988b173f4876953d` | **100% MATCH** |
| `pre-sqlite-migration/snapshot.zip`| Histórico | `243db8bc001c07ce03d12f44cdfff8f1ddf4cc6450d5222c057ecd3123aa10d3` | **100% MATCH** |

---

### 6. Validaciones Funcionales Ejecutadas en `C:\Evocara`

1. **Compilación TypeScript:** `npx tsc --noEmit` -> **0 errores** (Exit code 0).
2. **Empaquetado CI:** `node scripts/ci-verify-package.js` -> **6/6 checks PASS**.
3. **Validación de Manifiesto:** `node scripts/generate-release-manifest.js --validate` -> **PASS**.
4. **Verificación de Cadena de Suministro:** `node scripts/verify-release-artifact.js ...` -> **PASS**.
5. **Invariante Proscrito:** `fs.existsSync('InventoryHub/inventory-data.json')` -> `false` (**PASS**).

---

### 7. Garantía de Reversibilidad

En caso de requerirse rollback inmediato:
1. `C:\OpenMemory\OpenMemory` permanece exactamente en el estado en que se encontraba antes de WO-EVO-14, con su repositorio Git, staging de 100 archivos y working tree intactos.
2. Adicionalmente, el archivo de respaldo `snapshot-pre-wo-evo-14.tar.gz` proporciona un respaldo completo fuera de la rama activa con restauración probada.

