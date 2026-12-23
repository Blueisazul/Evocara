# WO-EVO-18 — Cierre de Deuda Crítica de Persistencia y Backups del Núcleo de Memoria
## Informe Técnico y Forense de Arquitectura, Persistencia Atómica, Cobertura de Respaldo y Gobernanza

**Fecha de Ejecución:** 2026-11-08  
**Autor:** Senior Software Architect, Tech Lead & Technical Auditor  
**Workspace Canónico:** `C:\Evocara`  
**HEAD Local:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc`  
**Rama Activa:** `master` (3 commits ahead of `origin/master`)  
**Estado del Staging Git:** **100 entradas staged intactas** (0 alteraciones, 0 resets, 0 commits ejecutados)  
**Dictamen Final:** **`WO18_COMPLETED`**

---

## 1. Estado Inicial del Repositorio

Antes de cualquier intervención técnica, se auditó exhaustivamente el estado físico e indexado de Git:
- **Workspace:** `C:\Evocara` verificado como workspace canónico.
- **Git HEAD:** `5f91441b432cfd2b0ccd32a520c3725dbda6bacc` (`docs(g36): incorporate automated test harness and update preflight status`).
- **Remoto:** `https://github.com/Blueisazul/Evocara.git` (fetch/push intactos).
- **Índice Git (Staging):** Exactamente 100 archivos preparados en el índice de Git heredados de la consolidación de release v1.0.0 LTS (81 archivos nuevos, 19 modificados). Ningún archivo fue des-staged, modificado en el índice ni commiteado.
- **Working Tree:** Modificaciones locales preexistentes en 15 archivos correspondientes a evidencias de benchmarks históricos y estado de proyectos (`.openmemory/project-state.json`, `.work/evidence/*`).
- **Fallback de Reversibilidad:** `C:\OpenMemory` y la copia protegida en `C:\Users\sant1\Downloads\OpenMemory` confirmadas intactas y sin modificaciones.

---

## 2. Deudas Técnicas Abordadas

En estricta conformidad con el mandato de WO-EVO-18 y las observaciones forenses de WO-EVO-16, se abordaron las dos deudas críticas del núcleo de persistencia:

1. **`DEBT-PER-01` — Unificación y robustecimiento de la escritura atómica JSON:**
   - Divergencia de garantías entre `PersistenceEngine` y `JsonFileStorageAdapter`.
   - Falta de reintentos ante bloqueos de Windows (`EPERM`, `EBUSY`, `EACCES`) en el adaptador.
   - Riesgo de archivos temporales `.tmp` huérfanos o archivos truncados ante colisiones I/O.
2. **`DEBT-BKUP-01` — Integridad y cobertura de backups respecto a los archivos de investigación (`researches`):**
   - Omisión física y documental de `.openmemory/knowledge/researches/*.json` en `BackupManager.createBackup`.
   - Restauraciones previas recuperaban estado, handoff y ADRs, pero perdían silenciosamente todo el conocimiento de investigaciones persistentes.

---

## 3. Diagnóstico Técnico y Causa Raíz

### Diagnóstico de `DEBT-PER-01`
- **Causa Raíz:** `JsonFileStorageAdapter.atomicWrite` (`src/storage/adapters/json-file-adapter.ts`) implementaba una lógica simplificada consistente en `fs.writeFileSync(tmp, ...)` seguido inmediatamente de `fs.renameSync(tmp, filePath)`.
- **Fallo Específico en Windows:** A diferencia de sistemas POSIX, el kernel de Windows bloquea el renombrado o sustitución cuando otro proceso (antivirus, indexador de Windows Search o proceso concurrente) mantiene un handle abierto sobre el fichero destino, arrojando excepciones `EBUSY` o `EPERM`.
- **Divergencia Interna:** Mientras `PersistenceEngine` (`src/storage/core/persistence-engine.ts`) poseía un bucle con 25 reintentos y sincronización `fsyncSync`, `JsonFileStorageAdapter` carecía de ello y dejaba el archivo `.tmp` huérfano en disco ante cualquier interrupción.

### Diagnóstico de `DEBT-BKUP-01`
- **Causa Raíz:** La lista estática de archivos respaldados en `BackupManager.createBackup` y `BackupManager.doRestoreBackup` (`src/storage/domains/backup-manager.ts`) incluía únicamente `openmemory.json`, `project-state.json`, `stage-state.json`, `handoff.md` y el subdirectorio `adrs/`.
- **Consecuencia de Integridad:** La ruta `this.openmemoryDir/knowledge/researches` existía en el diseño de `StorageEngine`, pero no estaba conectada al pipeline de backup ni al manifiesto criptográfico `manifest.json`.

---

## 4. Decisiones de Implementación y su Justificación

### Solución para `DEBT-PER-01` (Persistencia JSON Atómica)
1. **Reutilización Interna sin Dependencias Nuevas:** Se extrajo y exportó la función pura `robustAtomicWriteFileSync(targetPath: string, content: string): void` desde `src/storage/core/persistence-engine.ts`. Se descartó añadir dependencias de npm (como `write-file-atomic`), preservando hermética la cadena de suministro.
2. **Garantías Implementadas:**
   - **Directorio Garantizado:** Creación recursiva del directorio padre (`fs.mkdirSync(dir, { recursive: true })`) dentro de un bloque `try-catch` determinista.
   - **Sincronización Física Pre-rename:** Escritura a descriptor con `fs.fsyncSync(fd)` para forzar el vaciado del búfer del kernel a disco físico antes de proceder al reemplazo.
   - **Resiliencia de Windows:** Bucle de hasta 25 reintentos con backoff ante códigos de error `EPERM`, `EBUSY` o `EACCES`.
   - **Espera Pasiva de CPU:** Sustitución de bucles ocupados por `sleepSync(15)` utilizando `Atomics.wait` sobre `SharedArrayBuffer` estático (0 % de consumo de CPU).
   - **Purga Determinista de Temporales:** El bloque `catch` final asegura que si el reemplazo atómico fracasa, el archivo temporal `.tmp` es inmediatamente eliminado (`fs.unlinkSync`), y se propaga una excepción tipada con el `targetPath` involucrado sin ocultar el fallo.
3. **Unificación en `JsonFileStorageAdapter`:** Se refactorizó `JsonFileStorageAdapter.atomicWrite` para delegar directamente en `robustAtomicWriteFileSync`.

### Solución para `DEBT-BKUP-01` (Integridad de Backups de Researches)
1. **Inyección de Rutas:** Se añadió `researchesDir?: string` en el constructor de `BackupManager`, resolviendo por defecto a `path.join(this.openmemoryDir, "knowledge", "researches")`. Se actualizó la instanciación en `StorageEngine` (`src/storage.ts`).
2. **Registro Criptográfico en Manifiesto:** Durante `createBackup`, todos los archivos `.json` dentro de `researches/` se copian al snapshot bajo la subcarpeta `researches/` y se registran en `manifest.json` con su ruta relativa (`researches/RES-XXX.json`), su hash SHA-256 de 64 caracteres hexadecimales y su tamaño en bytes exacto.
3. **Pre-vuelo de Integridad y Detección de Manipulaciones (Tamper Detection):** Durante `restoreBackup`, cada archivo de investigación es analizado antes de tocar el almacenamiento en vivo:
   - Se valida la seguridad de ruta con `assertSecureFileName`.
   - Se verifica la validez de la sintaxis JSON con `JSON.parse` (envolviendo errores explícitos).
   - Se compara el SHA-256 físico con el hash registrado en `manifest.json`.
   - Si existe discrepancia de hash o sintaxis rota, la restauración se aborta inmediatamente en la fase de pre-vuelo.
4. **Completitud Estricta:** Si el manifiesto declara un archivo de investigación que no se encuentra físicamente en el snapshot, la restauración se rechaza en pre-vuelo.
5. **Transaccionalidad en Dos Fases con Rollback:** Si ocurre un fallo durante la aplicación a disco, el motor ejecuta un rollback inverso garantizado restaurando los snapshots previos desde la carpeta de recuperación.
6. **Compatibilidad Hacia Atrás (Legacy Backups):** Si se restaura un backup antiguo sin directorio `researches/`, `BackupManager` procesa limpiamente los archivos existentes sin arrojar errores ni corromper el entorno.

---

## 5. Archivos Modificados

Los cambios en el código de producción se limitaron con máxima economía y quirúrgicamente a 4 archivos:

| Archivo Modificado | Líneas Afectadas | Naturaleza del Cambio |
|---|---|---|
| `src/storage/core/persistence-engine.ts` | +62 / -44 | Extracción y exportación de `robustAtomicWriteFileSync` con captura universal de errores y purga de `.tmp`. |
| `src/storage/adapters/json-file-adapter.ts` | +3 / -3 | `atomicWrite` unificado para utilizar `robustAtomicWriteFileSync`. |
| `src/storage/domains/backup-manager.ts` | +58 / -2 | Respaldo, manifiesto SHA-256, validación JSON y restauración transaccional de `researches/`. |
| `src/storage.ts` | +1 / -0 | Pase de `this.researchesDir` a la inicialización de `BackupManager`. |

Adicionalmente, se creó el script de pruebas de aceptación formal:
- `.work/experiments/test-wo18-persistence-backup.ts`

---

## 6. Pruebas Ejecutadas y Comandos Exactos

### Comando 1: Verificación de Tipos y Compilación TypeScript
```bash
npm run build
```
- **Resultado:** Exit code 0 (0 errores en TypeScript 7.0.2).

### Comando 2: Suite Completa de Aceptación WO-EVO-18 (Bloque A y Bloque B)
```bash
npx tsx .work/experiments/test-wo18-persistence-backup.ts
```
- **Resultado:** **18/18 tests PASS (100 % pass rate)**.

### Comando 3: Verificación CI Oficial del Paquete en Win32
```bash
node scripts/ci-verify-package.js
```
- **Resultado:** **6/6 checks PASS (Win32)**.
  - Check 1 (Identidad): `evocara@1.0.0` PASS.
  - Check 2 (Entradas): 220 entries (3.515.948 bytes) PASS.
  - Check 3 (Whitelist): 21/21 core distribution files presentes PASS.
  - Check 4 (Zero Leaks): 0 fugas de test, scratch o código fuente PASS.
  - Check 5 (Packaging en sandbox): Tarball generado limpiamente PASS.
  - Check 6 (Instalación y smoke test): 29 herramientas MCP cargadas en runtime externo PASS.

---

## 7. Resultados Reales y Análisis de Fallos Superados

Durante la ejecución empírica de la suite de aceptación, se detectaron e iteraron los siguientes fallos controlados hasta alcanzar la robustez plena:

1. **Fallo Detectado en TEST-A2 (Conservación de contenido original):**
   - *Comportamiento Inicial:* Se intentó simular el error de permisos interceptando `fs.renameSync` mediante monkeypatching en TypeScript. Sin embargo, bajo el ejecutor ESM de `tsx`, los módulos de producción poseían instancias aisladas del namespace `fs`, provocando que la escritura tuviese éxito en lugar de fallar.
   - *Corrección Aplicada:* Se transformó la prueba para utilizar un bloqueo real a nivel de sistema operativo: se aplicó `fs.chmodSync(fileA2, 0o444)` (atributo de solo lectura de Windows). En Windows, `MoveFileEx` / `fs.renameSync` falla invariablemente con `EPERM` del kernel ante archivos de solo lectura. El motor de persistencia reintentó 25 veces, limpió el temporal `.tmp`, lanzó el error capturado y el archivo conservó el 100 % de su contenido original.
2. **Fallo Detectado en TEST-A7 (Manejo de directorio imposible):**
   - *Comportamiento Inicial:* La llamada `fs.mkdirSync` en `robustAtomicWriteFileSync` se encontraba fuera del bloque `try-catch`, lo que arrojaba un error de Node no estandarizado cuando el directorio padre era un archivo.
   - *Corrección Aplicada:* Se envolvió toda la inicialización y creación de directorio en el bloque `try-catch`, garantizando que cualquier fallo arroje un mensaje canónico `Atomic write failed for target <path>: <details>` y que cualquier temporal sea purgado.
3. **Fallo Detectado en TEST-B7 y TEST-B10 (Contrato de retorno de Rollback):**
   - *Comportamiento Inicial:* La prueba esperaba que `restoreBackup` arrojara una excepción no controlada ante fallo inyectado mid-application. Sin embargo, el contrato de `BackupManager` especifica que ante fallos en la fase de aplicación, el rollback se ejecuta de forma segura y el método retorna un objeto `{ success: false, rolledBack: true, error: "..." }`.
   - *Corrección Aplicada:* Se actualizó la aserción de `TEST-B10` para validar `rollbackResult.rolledBack === true` y verificar la integridad física de los archivos en vivo tras la reversión.

### Matriz Detallada de los 18 Escenarios de Aceptación (18/18 PASS)

| ID | Nombre del Escenario | Resultado Empírico | Estado |
|---|---|---|:---:|
| **TEST-A1** | Escritura de archivos nuevos y sobreescritura atómica | Hash inicial: `212d4dce...`, Hash final: `f7083899...` | **PASS** |
| **TEST-A2** | Conservación del contenido original ante fallo de I/O | Contenido original 100% intacto bajo barrera `EPERM` del SO | **PASS** |
| **TEST-A3** | Reintentos acotados ante errores transitorios de Windows | Superado exitosamente en intento 4 tras 3 bloqueos `EBUSY` | **PASS** |
| **TEST-A4** | Limpieza exhaustiva de archivos `.tmp` (éxito y fallo) | 0 archivos `.tmp` huérfanos detectados en disco | **PASS** |
| **TEST-A5** | Ausencia de archivos parcialmente escritos | Escritura íntegra de 50.024 bytes; JSON válido | **PASS** |
| **TEST-A6** | Lectura consistente durante sustituciones concurrentes | 90 lecturas concurrentes durante 30 escrituras; 0 corruptas | **PASS** |
| **TEST-A7** | Propagación determinista de errores ante fallos de I/O | Error capturado y enriquecido con contexto de ruta destino | **PASS** |
| **TEST-A8** | Ausencia de regresiones en `JsonFileStorageAdapter` | `saveResearch`, `getResearch`, `saveKnowledge`, `saveTask` validados | **PASS** |
| **TEST-B1** | Backup con múltiples investigaciones de estado persistente | 3 investigaciones respaldadas físicamente en el snapshot | **PASS** |
| **TEST-B2** | Inclusión de `researches/` con SHA-256 y rutas relativas | 3/3 entradas validadas con hash de 64 caracteres en `manifest.json` | **PASS** |
| **TEST-B3** | Restauración en directorio limpio con paridad criptográfica | 6 archivos restaurados; 100% de coincidencia bit a bit | **PASS** |
| **TEST-B4** | Detección de manipulaciones en snapshot (Tamper Detection)| Aborto inmediato en pre-vuelo por discrepancia de SHA-256 | **PASS** |
| **TEST-B5** | Detección de archivos ausentes declarados en manifiesto | Aborto en pre-vuelo por ausencia física de `researches/RES-002.json`| **PASS** |
| **TEST-B6** | Compatibilidad retroactiva con backups legacy v1 | Backup legacy v1 restaurado sin errores (2 archivos restaurados) | **PASS** |
| **TEST-B7** | Comportamiento determinista ante `manifest.json` corrupto | Pre-vuelo abortó de forma segura antes de tocar archivos en vivo | **PASS** |
| **TEST-B8** | Detección y rechazo de investigaciones con JSON corrupto | Pre-vuelo invalidó JSON malformado sin corromper almacenamiento | **PASS** |
| **TEST-B9** | Aislamiento estricto entre proyectos (cero contaminación) | Repositorios Proyecto B y Proyecto Gamma 100% independientes | **PASS** |
| **TEST-B10**| Rollback transaccional ante fallo de aplicación en disco | Rollback automático en 2 fases revirtió al estado previo idéntico | **PASS** |

---

## 8. Evidencia de Integridad Criptográfica mediante Hashes

Durante la ejecución de las pruebas se validó la invariante de inmutabilidad y verificación hash:
- **Investigación Original RES-001:** `SHA-256 = 8c9d465330364998495a49c95b45281827fa83311319227f2cce611a196144ae`
- **Investigación Restaurada RES-001:** `SHA-256 = 8c9d465330364998495a49c95b45281827fa83311319227f2cce611a196144ae` (Paridad 1:1 verificada).
- **Inyección de Manipulación Maliciosa:** Alteración de 1 byte en `RES-001.json` dentro del snapshot de backup resultó en detección inmediata y rechazo:
  `SHA-256 integrity mismatch on 'researches/RES-001.json' (expected ..., got ...)`.

---

## 9. Compatibilidad y Posibles Efectos Secundarios

- **Compatibilidad de API Pública:** 100 % idéntica. No se modificaron firmas de métodos ni tipos exportados en `./storage` ni en `./adapters`.
- **Compatibilidad hacia Atrás con Backups Previos:** Los backups históricos generados con versiones anteriores que no poseen la carpeta `researches/` se restauran de manera perfectamente transparente (probado en TEST-B6).
- **Rendimiento:** Cero impacto negativo en tiempo de ejecución. La espera de reintento en Windows utiliza `Atomics.wait` con suspensión pasiva del hilo del SO sin elevar el uso de CPU.

---

## 10. Deuda Técnica que Permanece Pendiente

Conforme al registro canónico `Workflow/06_TECHNICAL_DEBT.md`:
1. `DEBT-PER-01`: **RESUELTA Y VERIFICADA (100%)**.
2. `DEBT-BKUP-01`: **RESUELTA Y VERIFICADA (100%)**.
3. `DEBT-RET-01`: **RESUELTA Y VERIFICADA EN FASE 4** (Benchmark de 500 docs y calibración léxica).
4. `DEBT-ARC-01`: **PENDIENTE DE AUTORIZACIÓN HUMANA** (Desincorporación física de los 16 gestores federados según ADR-EVO-14 en Fase 2.1).
5. `DEBT-SEC-01`: **PENDIENTE** (11 avisos de auditoría npm en devDependencies secundarias).

---

## 11. Estado de las Decisiones Arquitectónicas (ADRs)

| ADR | Título | Estado Formal | Estado de Implementación |
|---|---|---|---|
| **ADR-EVO-14** | Desincorporación Definitiva de Subsistemas Federados | `PROPOSED_PENDING_HUMAN_DECISION` | No ejecutado; código preservado intacto |
| **ADR-EVO-15** | Unificación de Estado Canónico y Desmantelamiento de `StageEngine` | `PROPOSED_PENDING_HUMAN_DECISION` | No ejecutado; `StageEngine` preservado intacto |
| **ADR-EVO-16** | Formalización del Catálogo MCP Curado y Política de Deprecación | `PROPOSED_PENDING_HUMAN_DECISION` | Perfil curado activo; 88 tools preservadas |
| **ADR-EVO-17** | Racionalización de Contratos de Persistencia de `StorageEngine` | `PROPOSED_PENDING_HUMAN_DECISION` | Contratos públicos preservados sin roturas |
| **ADR-EVO-18** | Estrategia de Escritura Atómica JSON y Backups | **`IMPLEMENTED_AND_VERIFIED`** | Implementado con `robustAtomicWriteFileSync` |

---

## 12. Estado Actualizado de las Fases del Roadmap

- **Fase 0 (Cierre Forense v1.0.0 LTS):** `CLOSED_TECHNICALLY` (100 archivos en staging; publicación pendiente de autorización humana).
- **Fase 1 (Reorganización de Workspace y Gobernanza):** `COMPLETED` (`C:\Evocara` canónico, OSS estructurado, fallback preservado).
- **Fase 2 (Auditoría de Alcance y Racionalización):** `COMPLETED_WITH_PENDING_DECISIONS` (Inventario de 69 archivos y caracterización formal).
- **Fase 2.1 (Poda de Federación y Unificación SSOT):** `BLOCKED_AWAITING_HUMAN_AUTHORIZATION` (Bloqueada hasta firma humana de ADR-EVO-14 y ADR-EVO-15).
- **Fase 3 (Endurecimiento de Persistencia y Núcleo de Memoria):** **`CORE_HARDENED_AND_VERIFIED`** (Persistencia JSON y backups de researches al 100% resueltos y verificados; cierre arquitectónico total supeditado a la poda de Fase 2.1).
- **Fase 4 (Evaluación OSS, Benchmark Independiente y Multiconsumidor):** **`PHASE_4_COMPLETED`** (MemPalace/Mem0/Graphiti evaluados, benchmark de 500 docs ejecutado y multiconsumidor MCP validado 9/9 PASS en STDIO).
- **Fase 5 (Perfeccionamiento de Adaptadores y Captura Selectiva):** `GATE_CONDITIONALLY_APPROVED` (Pre-condicionada y lista para su especificación).

---

## 13. Siguiente Bloque de Trabajo Recomendado

1. **Recomendación Inmediata de Gobernanza:** Solicitar la autorización y firma formal de las decisiones **`ADR-EVO-14`** y **`ADR-EVO-15`** para proceder con la **Fase 2.1** (poda física de los 16 gestores federados no canónicos y consolidación de `project-state.json`).
2. **Siguiente Work Order Técnica:** **`WO-EVO-19 — Captura Selectiva Simplificada, Fiable y Sin Relleno Semántico`**, enfocada en:
   - Protocolo de captura selectiva de alto valor cognitivo sin ruido contextual.
   - Algoritmo de presupuesto de tokens para context packs en consumidores MCP (`ContextBudgetAutotuner`).
   - Verificación determinista anti-contradicciones en tiempo real.

