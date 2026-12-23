# Análisis de Brechas de Arquitectura (Gap Analysis) — Evocara

- **Fecha:** 31 de octubre de 2026
- **Estado:** COMPLETADO
- **Propósito:** Comparar objetivamente la arquitectura actual comprobada en el repositorio, la arquitectura objetivo proyectada anteriormente y la arquitectura objetivo recomendada tras la auditoría.

---

## 1. Comparación Global de los Tres Modelos Arquitectónicos

| Dimensión | Arquitectura Actual Comprobada (HEAD / G56) | Arquitectura Objetivo Anterior (Roadmap G57+) | Arquitectura Objetivo Recomendada (Post-Auditoría) |
|---|---|---|---|
| **Identidad Primaria** | Capa híbrida de memoria local + blockchain de políticas + orquestador de tareas. | Mercado descentralizado de agentes con negociación de SLAs y contratos. | **Capa de memoria persistente, determinista, local-first y auditable para agentes IA.** |
| **Punto Central de Código** | Fachada monolítica `StorageEngine` (7.200 líneas) que instancia 25+ domain managers. | Extensión del monolito con gestor de capacidades y registro de atestaciones. | **Subsistemas desacoplados (`core`, `retrieval`, `governance`) con lazy loading.** |
| **Sustrato de Almacenamiento** | Archivos JSON individuales en disco con bloqueos basados en `Atomics.wait`. | Archivos JSON + almacenamiento de atestaciones criptográficas. | **Base de datos transaccional SQLite local (ACID, WAL) + exportador JSON.** |
| **Motor de Búsqueda** | Implementación BM25 propia en TypeScript (~400 líneas) recalculada en memoria. | BM25 propio + índice semántico determinista básico. | **Motor OSS probado (`MiniSearch` / `Orama`) con fuzzy search, prefijos e índice serializado.** |
| **Superficie MCP** | 96 herramientas registradas dualmente (`openmemory_*` y `evocara_*`). | >110 herramientas incorporando contratos, pujas y SLAs. | **8 herramientas esenciales curadas por defecto; herramientas avanzadas en perfil opcional.** |
| **Gobernanza y Consenso** | Blockchain interna de políticas (`PolicyLineageLedger`) y quórum Ed25519 en el núcleo. | Consenso federado extendido a transacciones comerciales y SLAs. | **Extracción de federación a extensión opcional (`@evocara/federation`) fuera del núcleo.** |
| **Orquestación de Agentes** | Planificación DAG interna, detección de cuellos de botella y balanceo de carga. | Negociación autónoma de tareas, SLAs y penalizaciones por incumplimiento. | **DELEGADA a frameworks externos (LangGraph, Temporal, CrewAI). Evocara sólo almacena y provee memoria.** |

---

## 2. Análisis de Brechas Módulo por Módulo

### 2.1. Almacenamiento y Concurrencia
- **Estado Actual:** `PersistenceEngine` gestiona bloqueos mediante archivos `.openmemory/locks/*.lock` y pone a dormir el hilo de Node.js usando `Atomics.wait(sharedSleepInt32, 0, 0, ms)` sobre un `SharedArrayBuffer`. Los datos se guardan como archivos JSON independientes.
- **Brecha Respecto al Objetivo Recomendado:** Alta fragilidad de concurrencia. Si dos procesos acceden concurrentemente, el bloqueo síncrono bloquea el event loop. Con miles de ítems de investigación, listar el directorio y leer cada JSON genera cuellos de botella severos de I/O.
- **Solución Recomendada:** Migrar a SQLite embebido. Las transacciones SQLite gestionan bloqueos en nivel de página y memoria sin congelar el hilo.

### 2.2. Motor de Recuperación
- **Estado Actual:** `BM25Engine` en `src/storage/retrieval/bm25.ts` indexa en memoria palabras normalizadas con pesos fijos y stopwords en inglés/español. No tiene tolerancia a errores de tipeo ni búsqueda por prefijo (autocomplete).
- **Brecha Respecto al Objetivo Recomendado:** Mantenimiento de código reinventado. `minisearch` ofrece BM25+, tf-idf, fuzzy search con distancia Levenshtein, búsqueda por prefijos y serialización de índice en ~20KB de biblioteca con cero dependencias.
- **Solución Recomendada:** Reemplazar `bm25.ts` con un adaptador sobre `minisearch`.

### 2.3. Superficie MCP y Consumo de Tokens
- **Estado Actual:** Cada invocación de `ListToolsRequestSchema` devuelve 96 definiciones de herramientas, con esquemas de parámetros extensos.
- **Brecha Respecto al Objetivo Recomendado:** Un agente de desarrollo promedio (Claude Code, OpenCode) desperdicia entre 4.000 y 8.000 tokens únicamente en cargar el catálogo de herramientas de Evocara.
- **Solución Recomendada:** Configurar por defecto `MCPServerOptions.profile = "curated"`, exponiendo solo las 8 herramientas imprescindibles de memoria de trabajo, consulta, guardado, handoff y ADRs.

### 2.4. Gobernanza y Federación
- **Estado Actual:** El 40% del código en `src/storage/domains/` corresponde a federación multi-workspace, consenso por umbrales y blockchain de directivas (`PolicyLineageLedger`).
- **Brecha Respecto al Objetivo Recomendado:** La complejidad añadida penaliza a la gran mayoría de desarrolladores locales. Estos componentes deben permanecer disponibles pero empaquetados como módulos opcionales.
- **Solución Recomendada:** Modularizar el código sin borrarlo, moviendo la federación a `@evocara/federation`.

---

## 3. Matriz de Complejidad y Reducción Proyectada

| Métrica | Estado Actual (HEAD) | Estado Proyectado Anterior (G57) | Estado Objetivo Recomendado | Reducción / Beneficio |
|---|:---:|:---:|:---:|:---:|
| **Líneas de Código en `StorageEngine`** | 7.200 líneas | ~8.500 líneas | ~800 líneas (fachada) | **-88% de acoplamiento** |
| **Herramientas MCP por defecto** | 96 herramientas | >110 herramientas | 8 herramientas | **-91% consumo tokens** |
| **Dependencias internas en constructor**| 25 domain managers | >30 domain managers | 4 subsistemas (lazy) | **-84% tiempo de arranque** |
| **Formato de Persistencia** | Cientos de JSON planos | Cientos de JSON planos | 1 base de datos SQLite | **ACID, indexado, WAL** |
| **Mantenimiento de Búsqueda** | 400 líneas BM25 casero| 400 líneas BM25 casero | Biblioteca OSS probada | **Cero deuda técnica en búsqueda** |

---

## 4. Estrategia de Migración No Destructiva

1. **Fase 1 (Saneamiento):** Cancelar formalmente G57. Dejar el perfil MCP curado por defecto.
2. **Fase 2 (Refactorización de Fachada):** Dividir `StorageEngine` en subsistemas internos preservando intacta la API pública hacia `src/index.ts`, `src/cli.ts` y `src/mcp.ts`.
3. **Fase 3 (Adaptador de Búsqueda):** Introducir `MiniSearch` como motor subyacente de `BM25Engine` sin romper la firma de métodos de consulta.
4. **Fase 4 (Motor SQLite con Migrador Automático):** Diseñar una utilidad `evocara migrate-to-sqlite` que lea la estructura actual de `.openmemory/knowledge/researches/*.json` y la importe a `.openmemory/storage.sqlite` preservando los archivos originales como respaldo.

