# Análisis de Brechas Reconciliado (Reconciled Architecture Gap Analysis)

- **Fecha:** 31 de octubre de 2026
- **Estado:** RECONCILIADO Y CONSOLIDADO
- **Criterio de Clasificación:** Prioridad, impacto, riesgo, evidencia empírica, dependencias, esfuerzo relativo y requerimiento de aprobación humana.

---

## 1. Tabla Maestra de Brechas Arquitectónicas Consolidadas

| ID | Brecha / Problema | Prioridad | Impacto | Riesgo | Evidencia Empírica | Dependencias | Esfuerzo Relativo | Requiere Decisión Humana |
|---|---|:---:|:---:|:---:|---|---|:---:|:---:|
| **GAP-01** | **Volatilidad del Working Tree (26.281 líneas no confirmadas)** | **P0** | **Crítico** | **Crítico** | 22 archivos modificados (+14.085 / -2.503), 752 archivos no rastreados (119.021 líneas totales). 20 hitos (G37-G56) sin commit. | Ninguna | Bajo (gestión Git) | **SÍ (Estrategia de branching/commit)** |
| **GAP-02** | **Sobrecarga de Contexto MCP (96 a 192 herramientas)** | **P0** | **Alto** | **Bajo** | Medición de 56.897 a 113.794 caracteres en esquemas JSON (~14.224 a ~28.449 tokens consumidos sólo en tools). | Ninguna | Trivial (ajuste de default a `curated`) | **SÍ** |
| **GAP-03** | **Fachada Monolítica `StorageEngine` (7.930 líneas / 256 miembros)** | **P0** | **Alto** | **Medio** | 7.930 líneas físicas, 234 métodos públicos, instanciación síncrona de 25 managers en constructor. | GAP-01 | Medio (modularización con lazy loading) | **SÍ** |
| **GAP-04** | **Desalineación Estratégica en Hito G57 (Mercado y SLAs)** | **P0** | **Crítico** | **Bajo** | Stub vacío de 0 bytes `federated-capability-registry.ts`. Violación directa del principio anti-marketplace. | GAP-01 | Trivial (cancelar propuesta) | **SÍ** |
| **GAP-05** | **Persistencia Basada en Cientos de JSON Planos y Atomics.wait** | **P1** | **Alto** | **Medio** | Cientos de `.json` en disco escaneados síncronamente. Bloqueo con `Atomics.wait` sobre `SharedArrayBuffer` bloquea event loop. | GAP-03 | Alto (diseño SQLite y migrador) | **SÍ** |
| **GAP-06** | **Motor BM25 Casero sin Fuzzy Search ni Prefijos** | **P1** | **Medio** | **Bajo** | 396 líneas en `bm25.ts` recalculadas en memoria sin tolerancia a erratas ni autocompletado. | GAP-03 | Bajo (adaptar MiniSearch) | **SÍ** |
| **GAP-07** | **Acoplamiento de Federación y Consenso en el Núcleo Estándar** | **P2** | **Medio** | **Bajo** | ~40% del código en `src/storage/domains/` corresponde a consenso Ed25519, blockchain y sincronización multi-repo. | GAP-03 | Medio (extracción a `@evocara/federation`) | **SÍ** |
| **GAP-08** | **Orquestación DAG y Balanceo de Tareas Interno** | **P2** | **Medio** | **Bajo** | `AdaptiveWorkflowController` y `FederatedBottleneckAnalyzer` compiten con orquestadores consagrados (LangGraph/Temporal). | GAP-03 | Bajo (delegación a orquestadores externos) | **SÍ** |
| **GAP-09** | **Serialización Canónica No Estandarizada** | **P2** | **Bajo** | **Bajo** | Algoritmos caseros de ordenación de claves en lugar del estándar RFC 8785. | GAP-07 | Trivial (adoptar `json-canonicalize`) | **SÍ** |

---

## 2. Diferenciación Estricta: Problemas Comprobados, Hipótesis y Recomendaciones

### 2.1. Problemas Comprobados (Hechos Incontestables)
1. **Deuda de Working Tree:** 20 hitos desarrollados sin confirmación Git. El riesgo de pérdida accidental de datos por un comando Git inapropiado es inmenso.
2. **Monolito `StorageEngine`:** La clase contiene 7.930 líneas físicas y expone 256 miembros públicos, acoplando almacenamiento, recuperación y gobernanza en un único punto de falla.
3. **Saturación MCP:** Un agente que consume la API MCP completa absorbe entre 14.000 y 28.000 tokens en metadatos de herramientas antes de emitir su primera respuesta.
4. **Archivo Huérfano G57:** `src/storage/domains/federated-capability-registry.ts` tiene 0 bytes y cero importaciones.

### 2.2. Hipótesis Arquitectónicas (Requieren Validación Empírica)
1. **Hipótesis SQLite vs. JSON:** Se asume que SQLite WAL mejorará significativamente el rendimiento y la concurrencia. Sin embargo, Node 22 emite `ExperimentalWarning` para `node:sqlite`. Se debe comprobar si los usuarios aceptan esa advertencia o si conviene adoptar `better-sqlite3`.
2. **Hipótesis MiniSearch vs. BM25 Propio:** Se asume que `minisearch` ofrecerá mejor relevancia gracias a fuzzy search y prefijos. Se requiere un benchmark de recall y precisión léxica con términos de código fuente antes de reemplazar definitivamente el módulo.
3. **Hipótesis de Reducción de Fachada:** Se proyecta que una fachada delegada con lazy loading medirá menos de 800 líneas. Si se requiere mantener las 234 firmas públicas para evitar breaking changes en consumidores externos, la fachada podría requerir entre 600 y 800 líneas.

### 2.3. Recomendaciones Técnicas (Propuestas para Decisión Humana)
1. **Prioridad P0:** Ejecutar la orden `WO-EVO-01` (cancelación de G57 y establecimiento del perfil MCP curado de 8 herramientas por defecto).
2. **Prioridad P0:** Ejecutar `WO-EVO-02` (descomposición modular de `StorageEngine` preservando retrocompatibilidad).
3. **Prioridad P1:** Evaluar en sandbox la sustitución de BM25 por `MiniSearch` (`WO-EVO-03`) y la migración a SQLite (`WO-EVO-04`).
4. **Prioridad P2:** Modularizar la federación en un paquete desacoplado `@evocara/federation` (`WO-EVO-05`).

