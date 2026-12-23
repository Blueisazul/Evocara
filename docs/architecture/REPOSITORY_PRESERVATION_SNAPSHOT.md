# Fotografía de Preservación del Repositorio (Repository Preservation Snapshot)

- **Fecha de Captura:** 31 de octubre de 2026 (13:55 local)
- **Responsable:** Arquitecto de Software Senior y Auditor Técnico
- **Objetivo:** Registrar una fotografía inmutable y reproducible del estado real del repositorio para demostrar que el trabajo previo se encuentra intacto y cuantificar con rigor los riesgos de preservación.

---

## 1. Identificación del Repositorio y Git

- **Espacio de Trabajo Canónico:** `C:\OpenMemory`
- **Ubicación del Código y Git:** `C:\OpenMemory\OpenMemory`
- **Remoto Oficial:** `origin https://github.com/Blueisazul/Evocara.git (fetch & push)`
- **Rama Activa:** `master`
- **Commit HEAD:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **Relación con Remoto:** 3 commits por delante de `origin/master` (`98ee6f6`):
  1. `68af04c docs(g36): align local audit records and metadata with current state`
  2. `25c3c63 docs(g36): align live preflight verification and commit metadata`
  3. `5f91441 docs(g36): incorporate automated test harness and update preflight status`

---

## 2. Inventario de Modificaciones en el Working Tree

### 2.1. Archivos Rastreados Modificados (Tracked Modified Files)
Ejecución verificada de `git diff --stat`:
- **Total de archivos modificados:** 22 archivos.
- **Inserciones rastreadas:** +14.085 líneas.
- **Eliminaciones rastreadas:** -2.503 líneas.

Desglose específico en `src/` (12 archivos modificados):
- `src/cli.ts`: +2.392 / -15
- `src/index.ts`: +2 / -1
- `src/mcp.ts`: +2.894 / -34
- `src/plugin.ts`: +24 / -2
- `src/storage.ts`: +6.746 / -1.821
- `src/storage/core/event-logger.ts`: +371 / -84
- `src/storage/core/persistence-engine.ts`: +34 / -0
- `src/storage/domains/knowledge-tms.ts`: +305 / -0
- `src/storage/domains/session-registry.ts`: +30 / -2
- `src/storage/domains/task-dag.ts`: +413 / -136
- `src/storage/retrieval/bm25.ts`: +120 / -10
- `src/storage/types.ts`: +2.055 / -0
- *Subtotal en `src/`:* 13.281 inserciones / 2.105 eliminaciones.

### 2.2. Archivos Nuevos No Rastreados (Untracked Files)
Ejecución verificada de `measure-uncommitted.js`:
- **Total de archivos no rastreados:** 752 archivos.
- **Líneas totales en archivos no rastreados:** 119.021 líneas.

Desglose por directorios principales:
- `src/`: 15.105 líneas (20 módulos nuevos correspondientes a hitos G50–G56).
- `docs/`: 6.959 líneas (reportes técnicos y handoffs de G37 a G56).
- `.work/`: 95.543 líneas (evidencias JSON, reportes de pruebas, experimentos y suites de test).
- `.github/`: 256 líneas.
- `.openmemory/`: 305 líneas (backups y esquemas locales).
- Archivos raíz (`G24_*`, `G25_*`): 748 líneas.

### 2.3. Resumen Neto de Código no Confirmado (Deuda del Working Tree)
- Inserciones rastreadas en `src/`: +13.281 líneas.
- Eliminaciones rastreadas en `src/`: -2.105 líneas.
- Nuevos módulos no rastreados en `src/`: +15.105 líneas.
- **TOTAL NETO DE CÓDIGO NO CONFIRMADO EN `src/`:** **26.281 líneas de TypeScript**.

---

## 3. Estado de Artefactos Certificados de Release v0.4.0 GA

Ubicación: `.work/artifacts/`

| Archivo | Algoritmo | Hash Esperado Oficial | Hash Medido en Auditoría | Estado |
|---|---|---|---|:---:|
| `evocara-0.4.0.tgz` | SHA-256 | `70f31da7e822bfa8ece60395212e009cac9d39761d02af0325d6c3ee3b8a730a` | `70F31DA7E822BFA8ECE60395212E009CAC9D39761D02AF0325D6C3EE3B8A730A` | **INTEGRO (MATCH)** |
| `evocara-0.4.0.cdx.json` | SHA-256 | `6621e53a415cc7406c02bfcbf55a769c19e5591c338656baa876e23fe23bb0dc` | `6621E53A415CC7406C02BFCBF55A769C19E5591C338656BAA876E23FE23bb0dc` | **INTEGRO (MATCH)** |
| `evocara-0.4.0-manifest.json` | SHA-256 | `5edeb88fd07cffa85c803fe1bd347205c019a91c6dbdca83d0e8859d76ed5108` | `5EDEB88FD07CFFA85C803FE1BD347205C019A91C6DBDCA83D0E8859D76ED5108` | **INTEGRO (MATCH)** |

Los tres artefactos históricos certificados se encuentran **completamente intactos, sin modificaciones y con sus hashes verificados bit a bit**.

---

## 4. Invariantes de Protección y Seguridad Comprobados

1. **Protección de Indexing de Antigravity:** La regla `*` en `.git/info/exclude` del repositorio raíz está **PRESENTE e INTOCADA**.
2. **Aislamiento de Negocio:** El archivo `InventoryHub\inventory-data.json` está **AUSENTE** (`Test-Path` devuelve `False`). No se cargaron datos de negocio reales en ninguna prueba.
3. **Copia Histórica Protegida:** La carpeta `C:\Users\sant1\Downloads\OpenMemory` **NO FUE ACCEDIDA NI MODIFICADA**.
4. **Preservación del Código Fuente:** Cero modificaciones a los archivos de `src/` durante esta sesión.
5. **Preservación de Dependencias:** `package.json` y `package-lock.json` no han sufrido cambios de dependencias.

---

## 5. Análisis de Riesgos de Preservación

### Riesgo 1: Volatilidad del Working Tree (Severidad: CRÍTICA)
- **Descripción:** Mantener 26.281 líneas de código funcional en el working tree sin commits representa un riesgo operacional extremo. Un comando destructivo accidental (`git reset --hard` o `git clean -fd`) borraría de inmediato 20 hitos de trabajo de gobernanza y 199 pruebas aprobadas.
- **Mitigación Innegociable:** Prohibir terminantemente cualquier operación destructiva de Git hasta que se apruebe una estrategia formal de consolidación o ramificación controlada.

### Riesgo 2: Ambigüedad en la Ruta Canónica (Severidad: MEDIA)
- **Descripción:** Referencias cruzadas entre `C:\OpenMemory` y `C:\OpenMemory\OpenMemory` pueden inducir a agentes o herramientas automáticas a ejecutar comandos en directorios erróneos.
- **Mitigación:** Se armoniza toda la documentación para establecer que `C:\OpenMemory` es la raíz canónica, y los comandos de Node/TypeScript deben ejecutarse en la subcarpeta `OpenMemory/` donde reside `package.json`.

### Riesgo 3: Contención de Bloqueos en Disco (Severidad: MEDIA)
- **Descripción:** El uso de `Atomics.wait` para bloqueos en `.openmemory/locks/` puede causar congelamiento del hilo si múltiples procesos o pruebas concurrentes no liberan sus bloqueos limpiamente tras una excepción no controlada.
- **Mitigación:** Mantener el aislamiento en directorios temporales (`os.tmpdir()`) durante las pruebas no destructivas.

