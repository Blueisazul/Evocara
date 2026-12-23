# Evaluación del Ecosistema Open Source (OSS) para Evocara

- **Fecha de Evaluación:** 31 de octubre de 2026
- **Estado:** COMPLETADO
- **Objetivo:** Evaluar soluciones abiertas consolidadas que puedan complementar o sustituir componentes propios de Evocara, reduciendo complejidad y coste de mantenimiento sin violar los principios irrenunciables (local-first, sin APIs comerciales obligatorias, aislamiento estricto y privacidad por diseño).

---

## 1. Categorías de Investigación y Candidatos Evaluados

Se analizaron herramientas y bibliotecas maduras en 8 dominios fundamentales:

1. **Memoria para Agentes:** Mem0 (`mem0ai/mem0`), Graphiti (`getzep/graphiti`), Letta/MemGPT (`letta-ai/letta`).
2. **Grafos de Conocimiento:** Graphiti, Kùzu (`kuzudb/kuzu`), CozoDB (`cozodb/cozo`).
3. **Persistencia y Almacenamiento Local:** SQLite nativo (`node:sqlite`), `better-sqlite3`, `asg017/sqlite-vec`, DuckDB.
4. **Recuperación y Búsqueda (Full-Text & Híbrida):** MiniSearch (`lucaong/minisearch`), Orama (`oramasearch/orama`).
5. **Protocolos de Agentes e Interoperabilidad:** MCP TypeScript SDK (`@modelcontextprotocol/sdk`).
6. **Criptografía y Serialización Canónica:** Node.js native `crypto`, `cyberphone/json-canonicalization` (RFC 8785).
7. **Observabilidad y Telemetría:** OpenTelemetry API (`@opentelemetry/api`).
8. **Orquestación y Coordinación Externa:** LangGraph (`langchain-ai/langgraph`), Temporal (`temporalio/temporal`).

---

## 2. Análisis Detallado de Candidatos por Categoría

### 2.1. Memoria para Agentes

#### Candidato: Mem0 (`mem0ai/mem0`)
- **Repositorio:** `https://github.com/mem0ai/mem0`
- **Lenguaje:** Python / TypeScript (SDK cliente)
- **Licencia:** Apache-2.0
- **Descripción:** Capa de memoria personalizada para agentes e IA conversacional con extracción automática de preferencias y entidades.
- **Limitaciones para Evocara:** Diseñado principalmente para arquitecturas en la nube. Depende de modelos de embeddings externos (OpenAI, Voyage, etc.) y vector databases remotas (Qdrant, Pinecone). No provee Truth Maintenance System (TMS) epistémico ni verificación determinista de procedencia.
- **Recomendación:** `REJECT` como dependencia de ejecución; `BENCHMARK` para diseño conceptual de extracción.

#### Candidato: Letta / MemGPT (`letta-ai/letta`)
- **Repositorio:** `https://github.com/letta-ai/letta`
- **Lenguaje:** Python
- **Licencia:** Apache-2.0
- **Descripción:** Runtime de agentes con gestión jerárquica de memoria de contexto (memoria de trabajo, memoria de archivo y recuperación mediante llamadas a herramientas).
- **Limitaciones para Evocara:** Es un harness de agente completo en Python, no una biblioteca ligera embebible en Node.js. Choca con la identidad de Evocara (Evocara es una biblioteca de memoria para agentes, no un agente en sí misma).
- **Recomendación:** `REJECT`.

---

### 2.2. Grafos de Conocimiento y Relaciones Temporales

#### Candidato: Graphiti (`getzep/graphiti`)
- **Repositorio:** `https://github.com/getzep/graphiti`
- **Lenguaje:** Python
- **Licencia:** Apache-2.0
- **Descripción:** Grafo de conocimiento temporal para agentes que invalida automáticamente hechos obsoletos asociando marcas de tiempo a las aristas.
- **Limitaciones para Evocara:** Requiere un backend pesado de base de datos de grafos (Neo4j o FalkorDB) y ejecución en Python. Incompatible con un motor local-first distribuible vía npm.
- **Recomendación:** `REJECT` para el runtime; `BENCHMARK` para validar la lógica temporal del `KnowledgeTMS`.

#### Candidato: Kùzu (`kuzudb/kuzu`)
- **Repositorio:** `https://github.com/kuzudb/kuzu`
- **Lenguaje:** C++ con bindings Node.js
- **Licencia:** MIT
- **Descripción:** Base de datos de grafos de propiedades embebida en memoria/disco con lenguaje Cypher.
- **Hallazgo Crítico:** El repositorio oficial upstream ha sido archivado tras la adquisición de la empresa creadora. Aunque el código es abierto, el riesgo de estancamiento y problemas de compilación de binarios C++ en Windows hacen inviable su adopción.
- **Recomendación:** `REJECT` por riesgo de ciclo de vida.

---

### 2.3. Persistencia y Almacenamiento Local

#### Candidato: SQLite Embebido (`node:sqlite` nativo o `better-sqlite3`)
- **Repositorio:** Módulo nativo Node.js / `https://github.com/WiseLibs/better-sqlite3`
- **Lenguaje:** C / C++ / JavaScript
- **Licencia:** MIT / Public Domain
- **Descripción:** El estándar mundial de almacenamiento local embebido ACID con soporte WAL (Write-Ahead Logging).
- **Ventajas para Evocara:**
  - Sustituye los cientos de archivos `.json` individuales y las llamadas síncronas de lectura en disco por transacciones indexadas en un solo archivo `.openmemory/storage.sqlite`.
  - Elimina la necesidad de bloqueos manuales en `.openmemory/locks/` y el uso frágil de `Atomics.wait`.
  - Excelente rendimiento y compatibilidad comprobada en Windows, Linux y macOS.
- **Recomendación:** `ADOPT` como evolución estructural del `PersistenceEngine`.

#### Candidato: `sqlite-vec` (`asg017/sqlite-vec`)
- **Repositorio:** `https://github.com/asg017/sqlite-vec`
- **Lenguaje:** C puro con bindings Node.js
- **Licencia:** Apache-2.0
- **Descripción:** Extensión vectorial ligera para SQLite, sucesor moderno de `sqlite-vss`. Permite búsqueda por similitud de cosenos en tablas virtuales `vec0`.
- **Ventajas:** Cero dependencias de servicios cloud de vectores.
- **Recomendación:** `INVESTIGATE / BENCHMARK` para búsqueda semántica local sin nube.

---

### 2.4. Recuperación y Búsqueda (Full-Text & Híbrida)

#### Candidato: MiniSearch (`lucaong/minisearch`)
- **Repositorio:** `https://github.com/lucaong/minisearch`
- **Lenguaje:** JavaScript / TypeScript (con tipos oficiales)
- **Licencia:** MIT
- **Commit Evaluado en Lab:** `3d239d1c3ae7aef1bf5d8945dd7b5f0709f646f5` (v7.2.0)
- **Descripción:** Motor de búsqueda de texto completo en memoria, ultraligero, cero dependencias, con soporte BM25+, coincidencia difusa (fuzzy search), búsqueda por prefijo y ponderación por campos (field boosting).
- **Ventajas para Evocara:**
  - Reemplaza 400 líneas de código casero en `src/storage/retrieval/bm25.ts`.
  - Serialización directa del índice para carga instantánea en arranques en frío.
  - Madurez alta, ampliamente probado en producción en Node.js y navegadores.
- **Recomendación:** `ADAPT / ADOPT` para el motor léxico de Evocara.

#### Candidato: Orama (`oramasearch/orama`)
- **Repositorio:** `https://github.com/oramasearch/orama`
- **Lenguaje:** TypeScript nativo
- **Licencia:** Apache-2.0
- **Descripción:** Motor de búsqueda de texto completo, vectorial e híbrido en TypeScript puro con cero dependencias externas.
- **Ventajas para Evocara:**
  - Resuelve tanto la búsqueda BM25 como la búsqueda híbrida y vectorial en una única biblioteca pura de TypeScript sin necesidad de compilar extensiones C++.
  - Ideal para entornos restringidos o instalaciones universales npm.
- **Recomendación:** `BENCHMARK` comparativo frente a MiniSearch.

---

### 2.5. Criptografía y Serialización Canónica

#### Candidato: `cyberphone/json-canonicalization` (RFC 8785)
- **Repositorio:** `https://github.com/cyberphone/json-canonicalization`
- **Lenguaje:** JavaScript / Node.js
- **Licencia:** Apache-2.0
- **Commit Evaluado en Lab:** `32a48195b9b20fe67b1795e39e4509f14d860b45`
- **Descripción:** Implementación de referencia del estándar IETF RFC 8785 para canonicalización determinista de estructuras JSON.
- **Ventajas:** Garantiza que los digests criptográficos calculados en `PolicyLineageLedger` y `FederatedThresholdConsensusManager` sean interoperables y deterministas en cualquier runtime.
- **Recomendación:** `ADOPT` como biblioteca estándar.

---

### 2.6. Orquestación y Coordinación Externa

#### Candidatos: LangGraph (`langchain-ai/langgraph`), Temporal (`temporalio/temporal`)
- **Descripción:** Plataformas líderes para modelar workflows cíclicos de agentes, asignación de tareas, gestión de estados duraderos y resiliencia.
- **Evaluación Estratégica:** Evocara NO debe intentar competir con LangGraph, AutoGen ni Temporal construyendo su propio scheduler de tareas (`AdaptiveWorkflowController`) ni su propio marketplace de agentes (el propuesto G57).
- **Recomendación:** `WRAP / ADAPT` creando adaptadores de lectura y escritura de memoria para que agentes construidos en LangGraph puedan usar Evocara como su almacén de memoria persistente de largo plazo.

---

## 3. Matriz de Evaluación Técnica Cuantitativa (Escala 1 a 5)

| Criterio | Mem0 | Graphiti | SQLite / node:sqlite | MiniSearch | Orama | json-canonicalize | LangGraph (como cliente) |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Madurez** | 4 | 3 | 5 | 5 | 4 | 5 | 5 |
| **Documentación** | 4 | 4 | 5 | 5 | 5 | 4 | 5 |
| **Mantenibilidad** | 4 | 3 | 5 | 5 | 5 | 5 | 5 |
| **Seguridad** | 3 | 3 | 5 | 5 | 5 | 5 | 4 |
| **Compatibilidad Node/Win** | 3 | 1 | 5 | 5 | 5 | 5 | 4 |
| **Facilidad de Integración**| 2 | 1 | 4 | 5 | 5 | 5 | 4 |
| **Rendimiento Local** | 3 | 2 | 5 | 5 | 5 | 5 | 4 |
| **Independencia Externa** | 2 | 1 | 5 | 5 | 5 | 5 | 3 |
| **Coste Total de Adopción** | 4 | 5 | 3 | 1 | 2 | 1 | 2 |

*Nota sobre costes: 1 = Adopción trivial o nula fricción; 5 = Fricción extrema o inviable.*

---

## 4. Análisis de Licencias y Compatibilidad con Evocara (Licencia MIT)

| Proyecto OSS | Licencia | Compatible con MIT | Obligaciones de Atribución | Restricciones Comerciales | Riesgo de Contagio Copyleft |
|---|---|:---:|---|---|:---:|
| **MiniSearch** | MIT | **SÍ** | Preservar copyright en avisos | Ninguna | NULO |
| **Orama** | Apache-2.0 | **SÍ** | Notificación de licencia y cambios | Ninguna | NULO |
| **json-canonicalization** | Apache-2.0 | **SÍ** | Notificación de licencia | Ninguna | NULO |
| **better-sqlite3** | MIT | **SÍ** | Preservar copyright | Ninguna | NULO |
| **sqlite-vec** | Apache-2.0 | **SÍ** | Notificación de licencia | Ninguna | NULO |
| **OpenTelemetry API** | Apache-2.0 | **SÍ** | Notificación de licencia | Ninguna | NULO |
| **Graphiti** | Apache-2.0 | SÍ (pero inviable por arquitectura) | N/A | Ninguna | NULO |

Todas las bibliotecas recomendadas operan bajo licencias permisivas (MIT o Apache-2.0), completamente compatibles con la distribución pública de Evocara.

---

## 5. Matriz de Decisión Estratégica OSS

| Componente Evocara | Alternativa OSS | Ventaja Principal | Desventaja / Compromiso | Coste Integración | Riesgo | Recomendación |
|---|---|---|---|---|---|:---:|
| **`src/storage/retrieval/bm25.ts`** | `MiniSearch` | Elimina código propio, añade fuzzy search y prefijos | Reemplazar lógica de scoring actual | Muy bajo | Mínimo | **ADOPT** |
| **`src/storage/retrieval/hybrid-engine.ts`** | `Orama` | Motor híbrido vectorial + BM25 en TS puro | Sustituir adaptadores deterministas | Medio | Bajo | **BENCHMARK** |
| **`src/storage/core/persistence-engine.ts`** | `node:sqlite` / SQLite | Persistencia ACID, consultas indexadas, cero Atomics | Migrar esquemas desde JSON | Medio | Bajo | **ADOPT** |
| **`src/storage/domains/knowledge-tms.ts`** | *Ninguna* (Propietario) | Razonamiento epistémico y TMS único para agentes | Mantenimiento propio | N/A | N/A | **KEEP** |
| **Canonicidad en Ledgers/Consenso** | `json-canonicalization` (RFC 8785) | Estandarización IETF probada | Dependencia externa mínima | Trivial | Nulo | **ADOPT** |
| **Orquestación de Tareas / SLAs (G57)** | `LangGraph` / `Temporal` | Especialistas en orquestación y workflows de agentes | Delegar ejecución al agente | Bajo | Nulo para el núcleo | **REJECT G57 / DELEGAR** |

---

## 6. Conclusiones y Próximos Pasos

1. **Adopción Inmediata de MiniSearch:** Integrar `minisearch` permitirá sanear y potenciar el subsistema de recuperación sin añadir dependencias nativas C++.
2. **Evolución Hacia SQLite Local:** Preparar una capa de almacenamiento transaccional para evitar la saturación de archivos JSON planos a medida que la memoria del proyecto crece.
3. **Foco en el Valor Propio:** Mantener `KnowledgeTMS`, `ScopedContextPack` y `SessionRegistry` como el núcleo diferenciador de Evocara.

