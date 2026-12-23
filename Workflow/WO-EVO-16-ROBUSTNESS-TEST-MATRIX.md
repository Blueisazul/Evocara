# MATRIZ DE VERIFICACIÓN EMPÍRICA DE ROBUSTEZ DEL NÚCLEO — WO-EVO-16

**Work Order:** `WO-EVO-16`  
**Fase:** Fase 3 — Robustez del Núcleo de Memoria  
**Entorno de Ejecución:** Windows 11 x64, Node.js v24.22.2, TypeScript runner `npx tsx` v4.23.15  
**Fecha de Ejecución:** 2026-11-08  
**Total de Escenarios Evaluados:** 30  
**Tasa de Aprobación:** 30 PASS / 0 FAIL / 0 BLOCKED (100%)

---

## 1. RESUMEN DE SUITES EJECUTADAS

| Suite | Dominio Técnico | Escenarios | Aprobados | Fallidos | Tasa de Éxito |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Suite B** | Persistencia Atómica y Sistema de Archivos Windows | 7 | 7 | 0 | 100% |
| **Suite C** | Concurrencia Multi-Proceso y Cerrojos Asesores | 4 | 4 | 0 | 100% |
| **Suite D** | Resiliencia ante Corrupción y Fallos Inyectados | 4 | 4 | 0 | 100% |
| **Suite E** | Backup, Restauración e Integridad Criptográfica | 2 | 2 | 0 | 100% |
| **Suite F** | Migración y Paridad de Adaptadores (JSON vs SQLite) | 2 | 2 | 0 | 100% |
| **Suite G** | Seguridad de Rutas, Fencing y Aislamiento Multi-Tenant | 3 | 3 | 0 | 100% |
| **Suite H** | Ciclo de Vida del Conocimiento, TMS y Gobernanza MADR | 3 | 3 | 0 | 100% |
| **Suite I** | Calidad de Recuperación, BM25 y Latencia MiniSearch | 5 | 5 | 0 | 100% |
| **TOTAL** | **Campaña Completa de Caracterización** | **30** | **30** | **0** | **100%** |

---

## 2. MATRIZ DETALLADA DE ESCENARIOS DE PRUEBA

### Suite B — Persistencia Atómica en Windows
*Script ejecutable:* `scratch/suite-b-persistence-windows.ts`  
*Comando:* `npx tsx <scratchDir>/suite-b-persistence-windows.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-PERS-01` | Paridad de escritura normal y lectura inmediata sincrónica | Directorio limpio; `PersistenceEngine` instanciado | El contenido leído coincide byte a byte con el contenido escrito sincrónicamente | Paridad 1:1 verificada tras escritura atómica con fsync | **PASS** |
| `INV-PERS-02` | Aislamiento de temporal corrupto | Archivo destino con contenido válido previo | Si la escritura en `.tmp` se corrompe o interrumpe, el destino conserva su estado válido anterior | Archivo destino preservado intacto; temporal corrupto aislado | **PASS** |
| `INV-PERS-03` | Aborto limpio previo a renombrado | Destino previo existente | Error forzado pre-rename no afecta al archivo destino | Destino previo permanece 100% intacto; operación aborta limpiamente | **PASS** |
| `INV-PERS-04` | Reemplazo atómico sobre fichero existente | Destino preexistente | `atomicWriteFileSync` reemplaza atómicamente el contenido sin estados intermedios | Reemplazo atómico verificado exitosamente sin colisión | **PASS** |
| `INV-PERS-05` | Detección y purga de huérfanos `.tmp` | Ficheros `.tmp` residuales creados con fecha pasada | `cleanupTempFiles` detecta y purga huérfanos de caídas anteriores | 2 huérfanos detectados y eliminados; 0 remanentes | **PASS** |
| `INV-PERS-06` | Manejo de bloqueo exclusivo de Windows (`EBUSY`/`EPERM`) | Fichero bloqueado con descriptor exclusivo abierto | El motor reintenta la operación y logra completar o recupera sin crash | Bloqueo superado mediante bucle de reintentos con backoff | **PASS** |
| `INV-PERS-07` | Diagnóstico de deuda técnica en `JsonFileStorageAdapter` | Comparativa directa entre `PersistenceEngine` y `JsonFileStorageAdapter` | `JsonFileStorageAdapter.atomicWrite` falla bajo contienda y deja `.tmp` huérfano | Deuda comprobada: el adaptador carece de reintentos y deja archivo huérfano | **PASS** |

---

### Suite C — Concurrencia Multi-Agente y Cerrojos Asesores
*Script ejecutable:* `scratch/suite-c-concurrency.ts`  
*Comando:* `npx tsx <scratchDir>/suite-c-concurrency.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-CONC-01` | Procesos hijos escribiendo ficheros independientes | 4 procesos Node.js lanzados concurrentemente vía `child_process.fork` | Todos los procesos escriben su fichero sin corrupción de datos ni colisiones | 4/4 procesos completaron escrituras independientes con 100% paridad | **PASS** |
| `INV-CONC-02` | Exclusión mutua de cerrojos asesores | Cerrojo adquirido por Agente A (`ttlMs = 5000`) | Intento de adquisición por Agente B es denegado deterministamente | Cerrojo adquirido por Agente A; Agente B denegado deterministamente | **PASS** |
| `INV-CONC-03` | Revocación determinista de stale lock por PID muerto | Cerrojo retenido por PID ficticio inexistente en el SO | Al intentar adquirirlo, `PersistenceEngine` detecta el proceso muerto y libera el cerrojo | Stale lock detectado por verificación de PID y recuperado por nuevo agente | **PASS** |
| `INV-CONC-04` | Invariante de lecturas atómicas continuas | Un proceso reescribe continuamente; otro lee en paralelo | 0 lecturas de JSON parcial o corrupto durante 150 ciclos concurrentes | 150 lecturas atómicas exitosas; 0 lecturas corruptas detectadas | **PASS** |

---

### Suite D — Resiliencia ante Corrupción y Fallos Inyectados
*Script ejecutable:* `scratch/suite-d-corruption-recovery.ts`  
*Comando:* `npx tsx <scratchDir>/suite-d-corruption-recovery.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-CORR-01` | Aislamiento de JSON truncado | Payload JSON truncado a la mitad en `project-state.json` | El motor no crashea, preserva el archivo como `.corrupted` para forensia y retorna estado inicial | JSON truncado manejado sin crash; fichero preservado para auditoría | **PASS** |
| `INV-CORR-02` | Distinción de fichero vacío (0 bytes) | Archivo existente con longitud 0 bytes | El sistema detecta el fichero corrupto y lo trata como anómalo, no como ausente | Fichero de 0 bytes detectado y manejado con advertencia explícita | **PASS** |
| `INV-CORR-03` | Degradación elegante ante esquema incompleto | Objeto JSON válido sintácticamente pero sin campos mandatorios | El cargador no lanza excepción no controlada; inicializa valores por defecto seguros | Degradación elegante ejecutada; campos faltantes inicializados con defaults | **PASS** |
| `INV-CORR-04` | Auto-recuperación mediante restauración de backup | Backup válido en historial; estado actual destruido | `StorageEngine` restaura automáticamente el backup más reciente | Estado restaurado exitosamente desde snapshot previo | **PASS** |

---

### Suite E — Backup, Restauración e Integridad Hash
*Script ejecutable:* `scratch/suite-e-backup-restore.ts`  
*Comando:* `npx tsx <scratchDir>/suite-e-backup-restore.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-BKUP-01` | Ciclo integral de restauración E2E | Datos poblados en estado y ADRs; backup generado; `.openmemory` eliminado | Restauración completa con paridad exacta de estado y decisiones | Ciclo completado: backup creado, borrado total ejecutado y restaurado 100% | **PASS** |
| `INV-BKUP-02` | Rechazo criptográfico previo (SHA-256) | Backup modificado intencionalmente en 1 byte | `BackupManager` aborta la restauración antes de modificar el workspace por hash mismatch | Backup manipulado rechazado pre-vuelo por discrepancia de checksum SHA-256 | **PASS** |

---

### Suite F — Migración y Paridad de Adaptadores (JSON vs SQLite)
*Script ejecutable:* `scratch/suite-f-migration-sqlite.ts`  
*Comando:* `npx tsx <scratchDir>/suite-f-migration-sqlite.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-MIG-01` | Paridad lógica de datos JSON/SQLite | Registros poblados en `JsonFileStorageAdapter` y migrados a SQLite | Consulta de datos arroja exactamente los mismos campos y valores en ambos motores | Paridad lógica del 100% confirmada entre ambos adaptadores | **PASS** |
| `INV-MIG-02` | Idempotencia e integridad relacional SQLite | Base de datos SQLite inicializada múltiples veces consecutivas | Las 11 tablas canónicas se crean con claves foráneas e índices sin arrojar errores | 11 tablas verificadas; migraciones idempotentes ejecutadas sin error | **PASS** |

---

### Suite G — Seguridad de Rutas, Fencing y Aislamiento Multi-Tenant
*Script ejecutable:* `scratch/suite-g-isolation-security.ts`  
*Comando:* `npx tsx <scratchDir>/suite-g-isolation-security.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-SEC-01` | Neutralización de vectores de Path Traversal | 9 vectores de ataque (`../`, `..\`, rutas absolutas, inyección de separadores) | Todas las rutas maliciosas son rechazadas con `PathSecurityError` | 9 de 9 vectores bloqueados deterministamente por `PathSecurity` | **PASS** |
| `INV-SEC-02` | Aislamiento cross-project de memorias | Dos instancias de almacenamiento en dominios separados (`OrderService` vs `BillingService`) | Búsqueda en un dominio arroja 0 elementos pertenecientes al otro dominio | Cero fuga de datos entre proyectos aislados (0 items filtrados) | **PASS** |
| `INV-SEC-03` | Fencing contra Prompt Injection en memorias | Memorias con instrucciones maliciosas de anulación del sistema y escape de contexto | El sanitizador neutraliza el prompt envolviéndolo en bloques de datos seguros inejecutables | 4 de 4 inyecciones neutralizadas y delimitadas con `<!-- DATA ONLY -->` | **PASS** |

---

### Suite H — Ciclo de Vida del Conocimiento, TMS y Gobernanza MADR
*Script ejecutable:* `scratch/suite-h-tms-lifecycle.ts`  
*Comando:* `npx tsx <scratchDir>/suite-h-tms-lifecycle.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-TMS-01` | Supersedencia atómica y exclusión de obsoletos | Registro de conocimiento existente sustituido por nueva decisión | El elemento anterior transiciona a `SUPERSEDED`, no aparece en búsquedas activas y su historial persiste | Supersedencia verificada (Original: `SUPERSEDED`, Activo: false, Historial intacto) | **PASS** |
| `INV-TMS-02` | Detección de contradicciones en el grafo TMS | Dos afirmaciones opuestas vinculadas con relación `CONTRADICTS` | El análisis del TMS marca los elementos como `CONFLICTED` y genera advertencia formal | Contradicción detectada formalmente (2 elementos en conflicto, estado: `CONFLICTED`) | **PASS** |
| `INV-TMS-03` | Gobernanza determinista de ADRs (MADR) | Creación de decisión arquitectónica, registro de votos y validación de consenso | El ADR se persiste en formato MADR Markdown con trazabilidad de votos de agentes | ADR guardado, votado y verificado con formato MADR válido y quórum alcanzado | **PASS** |

---

### Suite I — Calidad de Recuperación, BM25 y Latencia MiniSearch
*Script ejecutable:* `scratch/suite-i-retrieval-quality.ts`  
*Comando:* `npx tsx <scratchDir>/suite-i-retrieval-quality.ts`

| ID Invariante | Nombre del Escenario | Precondiciones | Resultado Esperado | Resultado Empírico Obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `INV-RETR-01` | Identificadores técnicos unívocos | Corpus con tokens técnicos (`OAuth2TokenService`, `ITEM-OAUTH-2026`) | Precision@1 = 1.0 (el término exacto figura en la primera posición) | Precision@1 = 1.0 (Top result: `ITEM-OAUTH-2026`, BM25 score: 3.270) | **PASS** |
| `INV-RETR-02` | Recuperación conceptual y robustez ante paráfrasis | Consulta con términos conceptuales afines ("temporary session memory invalidation") | Recall@k >= 1.0 sobre el elemento relevante | Item recuperado exitosamente vía paráfrasis (BM25 score: 2.070) | **PASS** |
| `INV-RETR-03` | Supresión estricta de falsos positivos en consultas ajenas | Consulta deliberadamente irrelevante ("quantum culinary bakery astronaut recipes") | Cero resultados devueltos (K=0) gracias al umbral de relevancia mínimo | Cero falsos positivos detectados (Matches: 0) | **PASS** |
| `INV-RETR-04` | Supresión de elementos obsoletos en ranking | Elemento original `SUPERSEDED` y elemento nuevo `ACCEPTED` | `includeObsolete: false` excluye el elemento superado | Supresión exitosa (Active matches: 1, New Rank: 0, Old Rank: -1) | **PASS** |
| `INV-RETR-05` | Rendimiento de indexación y latencia de búsqueda | Corpus de 100 documentos indexados en `MiniSearchRetrievalAdapter` | Latencia de consulta inferior a 50ms | Indexado en 3.96ms, búsqueda en 3.10ms (100 matches evaluados) | **PASS** |

---

## 3. CONCLUSIÓN Y DICTAMEN DE CARACTERIZACIÓN

La totalidad de los 30 escenarios empíricos ejecutados demostró que el núcleo de almacenamiento, indexación y validación de Evocara cuenta con las garantías de bajo nivel requeridas. La deuda identificada (`DEBT-PER-01` y el alcance de backups) ha sido diagnosticada de forma concluyente y cuenta con un camino de resolución estructurado mediante las propuestas `ADR-EVO-14` a `ADR-EVO-18`.

