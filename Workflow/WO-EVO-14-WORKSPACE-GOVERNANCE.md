# INFORME TÉCNICO DE REORGANIZACIÓN Y GOBERNANZA · WO-EVO-14
## Fase 1 — Reorganización del Workspace, Creación del Espacio OSS y Consolidación de la Gobernanza de Evocara

---

### Resumen de la Orden de Trabajo

| Parámetro | Valor Certificado / Estado |
|---|---|
| **Orden de Trabajo** | `WO-EVO-14` |
| **Fase del Roadmap** | **Fase 1 — Reorganización y Gobernanza** |
| **Dictamen Final** | **`PHASE_1_COMPLETED_WITH_EXTERNAL_PENDING`** |
| **Workspace Canónico Definitivo** | `C:\Evocara` |
| **Repositorio Local** | `C:\Evocara` (raíz directa del repositorio) |
| **Remoto Canónico** | `https://github.com/Blueisazul/Evocara.git` |
| **Rama Activa** | `master` |
| **HEAD Local** | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` |
| **Índice Git (Staging)** | **100 archivos preparados exactamente preservados** (81 added, 19 modified) |
| **Tarball Candidato v1.0.0** | `evocara-1.0.0.tgz` (**621.349 bytes**, SHA-256: `370bcff0...`) [PRESERVADO] |
| **SBOM CycloneDX 1.5** | `evocara-1.0.0.cdx.json` (**42.342 bytes**, SHA-256: `48fb5d04...`) [PRESERVADO] |
| **Manifiesto SLSA v1.0** | `evocara-1.0.0-manifest.json` (**3.031 bytes**, SHA-256: `5103fa...`) [PRESERVADO] |
| **Artefactos Históricos v0.4.0** | **5/5 Verificados bit a bit** (100% SHA-256 match) |
| **Invariante `inventory-data.json`** | **AUSENTE** (`false`) |
| **Compilación TypeScript** | **0 errores** (`npx tsc --noEmit` exit code 0) |
| **Verificación CI de Paquete** | **6/6 checks PASS** (`scripts/ci-verify-package.js`) |
| **Espacio de Investigación OSS** | `C:\Evocara\OSS` estructurado con registro y políticas |
| **Espacio de Gobernanza** | `C:\Evocara\Workflow` estructurado con 8 documentos canónicos + historial |
| **Reversibilidad y Fallback** | `C:\OpenMemory` y `Downloads\OpenMemory` intactos y funcionales |

---

## 1. Resumen Ejecutivo

En cumplimiento de las directivas de la **Fase 1 — Reorganización y gobernanza del proyecto Evocara**, se ejecutó una migración segura, integral y no destructiva desde el entorno histórico heterogéneo (`C:\OpenMemory\OpenMemory`) hacia un espacio canónico unificado en **`C:\Evocara`**.

La operación logró los cuatro hitos fundamentales establecidos para esta fase:
1. **Preservación Rigurosa del Repositorio y del Índice Git:** Se mantuvo de manera exacta el índice Git con sus **100 archivos preparados para release** generados en WO-EVO-13, el historial lineal de commits (HEAD `5f91441`), la rama `master`, el remoto canónico `https://github.com/Blueisazul/Evocara.git` y los 15 archivos modificados sin staging, sin recurrir a comandos que pudieran comprometer el estado del índice (`git reset`, `git add -A`, `git commit`, `git push`, `npm publish`).
2. **Respaldo Pre-Migración y Prueba de Restauración Aislada:** Se generó un archivo comprimido de respaldo (`snapshot-pre-wo-evo-14.tar.gz`, 19.181.588 bytes, SHA-256: `be56f6c5...`) y se demostró empíricamente su capacidad de restauración al 100 % en un directorio temporal aislado antes de iniciar cualquier copia.
3. **Estructuración Formal del Espacio de Investigación OSS (`OSS/`):** Se crearon los subdirectorios `repositories/`, `evaluations/` y `reports/`, junto con el catálogo `OSS_REGISTRY.md`, estableciendo reglas estrictas de contención para evitar que código o licencias de terceros contaminen el empaquetado o el árbol Git de Evocara.
4. **Consolidación Canónica de la Gobernanza (`Workflow/`):** Se unificaron ocho documentos maestros (`00_PROJECT_CHARTER.md` hasta `08_CONTINUITY_HANDOFF.md`) como la única fuente de verdad documental del proyecto, trasladando los informes previos a `Workflow/history/` y eliminando contradicciones sobre límites del producto, decisiones arquitectónicas y roadmap.

El veredicto técnico es **`PHASE_1_COMPLETED_WITH_EXTERNAL_PENDING`**, indicando que la estructura, dependencias, compilación y gobernanza local están concluidas y verificadas al 100 %, mientras que la publicación oficial externa sigue supeditada al runbook de autorización humana de WO-EVO-13.

---

## 2. Inventario Inicial del Entorno

Antes de cualquier intervención se ejecutó una auditoría del entorno preexistente:
- **Ruta de desarrollo histórica:** `C:\OpenMemory\OpenMemory`.
- **Ruta protegida inmutable:** `C:\Users\sant1\Downloads\OpenMemory` (línea base `openmemory@0.3.1`, intacta).
- **Inexistencia de destino previo:** `fs.existsSync('C:\\Evocara')` retornó `false`.
- **Estructura encontrada:**
  - Configuración raíz: `package.json`, `package-lock.json`, `tsconfig.json`, `ROADMAP.md`, `.gitignore`.
  - Subdirectorios: `src/` (69 archivos de producción), `tests/`, `docs/`, `scripts/`, `.github/workflows/`, `.work/artifacts/` (con los candidatos v1.0.0 y artefactos históricos v0.4.0), `.openmemory/` (con estado de sesión y base de datos local `openmemory.db`).
  - Tamaño de working tree: 624 archivos no rastreados (informes históricos, borradores de hitos G y suites experimentales).

---

## 3. Estado Git Inicial

La inspección con comandos de bajo nivel de Git arrojó:
- **Rama:** `master`
- **HEAD:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`
- **origin/master:** `98ee6f64c208a3062ddae0b9459a08a5cce605bb` (3 commits por delante: `67a33aa`, `c174bf9`, `5f91441`).
- **Remoto canónico:** `https://github.com/Blueisazul/Evocara.git`
- **Staging (`git diff --cached --name-status`):** Exactamente **100 entradas**:
  - 81 archivos añadidos (`A`).
  - 19 archivos modificados (`M`).
- **Unstaged Modified (`git diff --name-status`):** Exactamente **15 archivos** correspondientes a estados locales y evidencias previas (`.openmemory/project-state.json`, `.work/evidence/*`, `docs/G36_*`).

---

## 4. Estrategia de Respaldo

Se adoptó una estrategia de respaldo físico hermético previo a la migración:
1. Empaquetado completo del directorio `C:\OpenMemory\OpenMemory` excluyendo `node_modules/` para mantener portabilidad y velocidad.
2. Generación del archivo tarball comprimido:
   - **Ruta:** `C:\OpenMemory\OpenMemory\.work\backups\pre-wo-evo-14\snapshot-pre-wo-evo-14.tar.gz`
   - **Tamaño:** `19.181.588 bytes`
   - **SHA-256:** `be56f6c57fb63d92d00f158c5e134572b8bd6ed261bb3d471a22fc2a407baac3`
3. Generación del manifiesto de respaldo:
   - **Ruta:** `C:\OpenMemory\OpenMemory\.work\backups\pre-wo-evo-14\backup-manifest.json`

---

## 5. Evidencia de Restauración

La validez del respaldo se comprobó ejecutando una restauración completa en un entorno temporal aislado (`%TEMP%/test-restore-pre-wo-14`):
- Se desempaquetó el tarball en la carpeta temporal.
- Se inspeccionó el repositorio Git restaurado:
  - HEAD restaurado: `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` [MATCH exacto].
  - Rama: `master` [MATCH exacto].
  - Entradas en staging: 100 archivos [MATCH exacto].
  - Archivos modificados sin staging: 15 archivos [MATCH exacto].
  - Tarball candidato `evocara-1.0.0.tgz`: SHA-256 `370bcff0...` [MATCH exacto].
- Se procedió a la eliminación limpia del directorio temporal tras validar el éxito al 100 %.

---

## 6. Procedimiento de Migración

Se descartó un `git clone` estándar porque habría descartado el índice con las 100 entradas preparadas y todos los archivos uncommitted.

Se implementó un script de transferencia controlada (`scratch/execute_migration.js`):
1. Creación del directorio raíz `C:\Evocara`.
2. Transferencia recursiva de todos los archivos y carpetas del repositorio, incluyendo `.git/` íntegro (objetos, referencias, configuración y `.git/index`).
3. Aplicación de filtros de exclusión estricta:
   - Se excluyó `node_modules/` (se reconstruye mediante `npm ci`).
   - Se excluyó `.openmemory/openmemory.db` y archivos de lock transaccional (`*.db-wal`, `*.db-journal`).
4. Reinstalación hermética de dependencias en `C:\Evocara` mediante `npm ci --prefer-offline` (120 paquetes instalados en 14 segundos).

---

## 7. Comparación del Repositorio Anterior y Nuevo

| Propiedad | Repositorio Anterior (`C:\OpenMemory\OpenMemory`) | Repositorio Nuevo (`C:\Evocara`) | Verificación |
|---|---|---|---|
| **Ruta Base** | `C:\OpenMemory\OpenMemory` | `C:\Evocara` | Migrado |
| **Rama Git** | `master` | `master` | Idéntica |
| **HEAD Commit** | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` | Idéntico |
| **URL Remota** | `https://github.com/Blueisazul/Evocara.git` | `https://github.com/Blueisazul/Evocara.git` | Idéntica |
| **Entradas Staged** | 100 entradas | 100 entradas | 100% Preservado |
| **Unstaged Modified**| 15 entradas | 15 entradas | 100% Preservado |
| **Artefactos v1.0.0** | 3 archivos (`370bcff0...`, `48fb5d04...`, `5103fa...`) | 3 archivos idénticos bit a bit | 100% Preservado |
| **Artefactos v0.4.0** | 5 archivos históricos | 5 archivos idénticos bit a bit | 100% Preservado |
| **Base de Datos Local**| Presente (`openmemory.db`) | Ausente (no transferida) | Higiene PASS |

---

## 8. Estructura del Espacio OSS

Se estableció la infraestructura para investigación tecnológica en `C:\Evocara\OSS`:
```text
C:\Evocara\OSS\
├── repositories/          # Clones de terceros en sandbox
├── evaluations/           # Fichas técnicas de análisis
├── reports/               # Benchmarks comparativos
└── OSS_REGISTRY.md        # Catálogo formal de investigación
```
- **Políticas de Adopción:** Clasificación formal en `ADOPT`, `ADAPT`, `STUDY`, `DEFER`, `REJECT`.
- **Proyectos Catalogados Inicialmente:**
  - `MiniSearch` (`ADOPT`): Indexador léxico puro en memoria (adoptado en `src/storage/retrieval/minisearch-adapter.ts`).
  - `write-file-atomic` (`STUDY`): Estrategias de persistencia filesystem para Windows.
  - `MemPalace` (`STUDY`): Estructuras jerárquicas espaciales de memoria.
  - `Mem0` (`STUDY`): Ciclo de vida y deduplicación.
  - `Graphiti` (`STUDY`): Grafos de conocimiento bitemporal.
  - `SQLite FTS5` (`STUDY`): Indexación relacional en `node:sqlite`.
  - `Letta` (`STUDY`): Paginación de memoria y límites de contexto.

---

## 9. Estructura del Espacio Workflow

Se formalizó la carpeta de gobernanza canónica en `C:\Evocara\Workflow`:
```text
C:\Evocara\Workflow\
├── 00_PROJECT_CHARTER.md
├── 01_ARCHITECTURE_BASELINE.md
├── 02_ROADMAP.md
├── 03_ARCHITECTURE_DECISIONS.md
├── 04_WORK_ORDERS.md
├── 05_CURRENT_STATE.md
├── 06_TECHNICAL_DEBT.md
├── 07_VALIDATION_MATRIX.md
├── 08_CONTINUITY_HANDOFF.md
├── WORKSPACE_MIGRATION_MANIFEST.md
├── WO-EVO-14-WORKSPACE-GOVERNANCE.md
└── history/
```
Los documentos históricos de `docs/workflow/` fueron archivados en `Workflow/history/` para preservar la trazabilidad sin crear fuentes contradictorias.

---

## 10. Documentos Consolidados

Los ocho documentos canónicos cubren exhaustivamente las dimensiones técnicas:
1. **`00_PROJECT_CHARTER.md`:** Define la identidad (capa de memoria, no agente autónomo), principios local-first, coste cero y límites estrictos.
2. **`01_ARCHITECTURE_BASELINE.md`:** Clasifica formalmente cada componente del sistema entre `VERIFIED_IN_CODE`, `DESIGNED_PENDING` y `DISCARDED`.
3. **`02_ROADMAP.md`:** Registra Fase 0 cerrada técnicamente, Fase 1 completada, y planifica Fases 2 a 4.
4. **`03_ARCHITECTURE_DECISIONS.md`:** Consolida los ADR vigentes (ADR-01 a ADR-13), destacando la cancelación de G57 y la descomposición R6/R7.
5. **`04_WORK_ORDERS.md`:** Registro cronológico completo desde WO-EVO-01 hasta WO-EVO-14.
6. **`05_CURRENT_STATE.md`:** Ficha técnica de consulta rápida para agentes y operadores humanos.
7. **`06_TECHNICAL_DEBT.md`:** Catálogo clasificado de deuda técnica real (seguridad, persistencia en Windows, concurrencia).
8. **`07_VALIDATION_MATRIX.md`:** Matriz de pruebas y validaciones con sus comandos y estados de verificación.

---

## 11. Política de Cambios, Releases y Compatibilidad

Se formalizan las siguientes reglas operativas obligatorias para el desarrollo en Evocara:
1. **Límites de Núcleo:** Cualquier cambio que altere contratos de adaptadores, persistencia o interfaces MCP requiere un Architecture Decision Record (ADR) formal y justificación contra el `00_PROJECT_CHARTER.md`.
2. **Requisitos de Nueva Dependencia:** Toda dependencia nueva debe demostrar capacidad de ejecución local sin red, ausencia de dependencias nativas C++ frágiles y justificación frente a alternativas OSS.
3. **Compatibilidad Semántica:**
   - *Parches (1.0.x):* Correcciones internas sin modificación de firmas.
   - *Menores (1.x.0):* Nuevos adaptadores o herramientas MCP sin alterar los contratos existentes.
   - *Mayores (2.0.0):* Reservado para rotura de contratos públicos de persistencia o APIs.
4. **Gates de Release:** Todo release exige compilación limpia (`tsc --noEmit`), empaquetado hermético verificado (`ci-verify-package.js`), SBOM CycloneDX, manifiesto SLSA y autorización humana explícita.

---

## 12. Rutas y Configuraciones Actualizadas

Se auditó el uso de rutas absolutas:
- Los scripts clave (`scripts/ci-verify-package.js`, `scripts/generate-release-manifest.js`, `scripts/verify-release-artifact.js`) operan dinámicamente mediante `path.resolve(__dirname, '..')` y `process.cwd()`, ejecutándose de manera impecable desde `C:\Evocara`.
- Las referencias a `C:\OpenMemory` en informes anteriores en `docs/audits/` y `Workflow/history/` se mantuvieron intencionalmente como evidencia histórica inmutable.

---

## 13. Matriz de Validación Final

Las siguientes pruebas se ejecutaron desde `C:\Evocara`:

| Prueba Ejecutada | Comando | Resultado Obtenido | Veredicto |
|---|---|---|---|
| **Reconocimiento Git** | `git status --short` | Repositorio activo, 100 staged, 15 unstaged | **PASS** |
| **Instalación Limpia** | `npm ci --prefer-offline` | 120 paquetes instalados en 14s | **PASS** |
| **Compilación Estricta** | `npx tsc --noEmit` | Exit code 0, 0 errores | **PASS** |
| **Empaquetado CI Hermético** | `node scripts/ci-verify-package.js` | 6/6 checks PASS en Win32 | **PASS** |
| **Validación de Manifiesto** | `node scripts/generate-release-manifest.js --validate` | Esquema SLSA y hashes válidos | **PASS** |
| **Integridad de Artefacto v1.0**| `node scripts/verify-release-artifact.js ...` | Coincidencia SHA-256 exacta (370bcff0...) | **PASS** |
| **Artefactos v0.4.0** | Comparador de hashes SHA-256 | 5/5 archivos históricos idénticos | **PASS** |
| **Fichero Proscrito** | Comprobación de filesystem | `InventoryHub/inventory-data.json` ausente | **PASS** |
| **Línea Base Histórica** | Comprobación de filesystem | `C:\Users\sant1\Downloads\OpenMemory` intacta | **PASS** |
| **Workspace Fallback** | Comprobación de filesystem | `C:\OpenMemory` intacto y disponible | **PASS** |

---

## 14. Incidencias y Correcciones

- **Incidencia 1:** En PowerShell, scripts de una línea en Node.js que contenían comillas dobles fallaron por escape sintáctico de la consola.
  - *Corrección:* Se implementaron scripts auxiliares en disco (`scratch/`) ejecutados de forma limpia sin depender de expresiones inline frágiles.
- **Incidencia 2:** `scripts/verify-release-artifact.js` por defecto buscaba el manifiesto de la versión histórica 0.3.15-rc2.
  - *Corrección:* Se invocó con el argumento explícito `--manifest .work/artifacts/evocara-1.0.0-manifest.json`, logrando la validación al 100% (Exit code 0).

---

## 15. Deuda Técnica Identificada

Se registraron en `Workflow/06_TECHNICAL_DEBT.md`:
1. `DEBT-PER-01`: Bloqueos de archivos en Windows filesystem por procesos de indexación/antivirus (objetivo principal de Fase 2).
2. `DEBT-SEC-01`: Vulnerabilidades en dependencias de desarrollo reportadas por `npm audit`.
3. `DEBT-RET-01`: Ausencia de benchmark formal de saturación entre MiniSearch y SQLite FTS5 en grandes corpus (Fase 3).
4. `DEBT-DIS-01`: Procedencia SLSA ligada al working tree pendiente del commit oficial de release.

---

## 16. Estado Final

- **Estado de la Fase 1:** **`PHASE_1_COMPLETED_WITH_EXTERNAL_PENDING`**.
- El proyecto Evocara dispone ahora de una raíz canónica indiscutible en `C:\Evocara`, con separación absoluta entre producto, investigación OSS y gobernanza, manteniendo intacta la reversibilidad hacia `C:\OpenMemory`.

---

## 17. Próxima Acción Recomendada

1. **Vía Release v1.0.0:** Si el responsable humano autoriza la publicación externa, ejecutar los 4 comandos del runbook de WO-EVO-13 (commit formal de los 100 archivos en staging, enmienda del manifiesto, push a GitHub, creación del git tag y `npm publish`).
2. **Vía Desarrollo Fase 2:** Si se continúa con el roadmap técnico interno, abrir la orden **WO-EVO-15** para iniciar la **Fase 2 (Endurecimiento de Persistencia y Concurrencia en Windows)**, abordando las escrituras atómicas documentadas en `OSS/OSS_REGISTRY.md`.

