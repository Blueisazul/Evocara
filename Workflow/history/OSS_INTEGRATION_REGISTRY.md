# Registro Consolidado de Ecosistema y Gobernanza OSS (OSS Integration Registry) — Evocara

- **Fecha de Actualización:** 1 de noviembre de 2026
- **Estado:** CONSOLIDADO Y EXPANDIDO (WO-EVO-GOV-01)
- **Ubicación del Laboratorio Local:** `C:\OpenMemory\OpenMemory\.work\oss\` (espejado en `C:\OpenMemory\.work\oss\`)
- **Regla Fundamental:** Un proyecto evaluado, analizado o clonado en el laboratorio `.work/oss/` **NO** constituye una dependencia adoptada por el producto. El código fuente de Evocara (`src/`) y sus dependencias (`package.json`) permanecen 100% libres de dependencias OSS adicionales hasta que se apruebe formalmente una orden de trabajo de adopción e incorporación técnica por el usuario.

---

## 1. Taxonomía de Referencias OSS

Para garantizar una gobernanza estricta, trazabilidad y prevención de deuda técnica o riesgos de suministro de software, toda referencia de código abierto en Evocara se clasifica formalmente según dos dimensiones ortogonales: **Tipo de Referencia** (*Reference Type*) y **Modo de Relación** (*Relationship Mode*).

### 1.1 Tipos de Referencia (Reference Types)

| Tipo | Definición | Alcance en Evocara |
|---|---|---|
| **`TECHNICAL`** | Implementaciones de algoritmos, estructuras de datos, protocolos o motores computacionales directamente aplicables al núcleo de Evocara. | Motores de indexación, serializadores deterministas, estructuras de grafos y algoritmos de consenso o hashing. |
| **`METHODOLOGICAL`** | Patrones de diseño de prompts, workflows para agentes autónomos, taxonomías de habilidades, directrices de gobierno o arquitecturas de referencia. | Estructuras de prompting por rol, contratos de retroalimentación, bucles de validación, separación de concerns en agentes. |
| **`SPECIALIZED`** | Proyectos o bibliotecas con funcionalidad especializada no alineada directamente con el core local-first pero potencialmente útil para perfiles o extensiones opcionales. | Herramientas de dominio de nicho, adaptadores a entornos de ejecución específicos o conectores periféricos. |
| **`TOOL`** | Utilidades de desarrollo, scripts de soporte, herramientas de profiling, benchmarking, generación de fixtures o testing de laboratorio. | Harnesses de prueba sintéticos, suites de evaluación de latencia o generadores de datasets de caracterización. |
| **`PRODUCT_DEPENDENCY`** | Bibliotecas candidatas a ser incorporadas formalmente como dependencia de producción en el árbol de dependencias de `package.json`. | Componentes críticos que justifiquen su inclusión por estabilidad, madurez, huella mínima y licencia permisiva. |

### 1.2 Modos de Relación (Relationship Modes)

| Modo | Definición | Implicación en Código y Repositorio |
|---|---|---|
| **`STUDY`** | Análisis teórico, conceptual o documental sin incorporación de código en Evocara. | Cero líneas de código copiadas o importadas. Uso exclusivo como fuente de conocimiento o contraste técnico en auditorías. |
| **`CONCEPTUAL_ADAPTATION`** | Reimplementación limpia (*clean-room*) inspirada en patrones, contratos o algoritmos del proyecto de referencia, sin copia literal ni dependencias transitivas. | Código 100% escrito para la arquitectura de Evocara, con tests propios, tipado TypeScript nativo y mención metodológica/conceptual. |
| **`EXTRACTION_OR_VENDORING`** | Extracción física y controlada de componentes con licencia permisiva compatible, adaptados internamente con atribución explícita en cabeceras de archivo. | Código fuente alojado dentro del repositorio (aislado en subsistema propio), minimizado y sometido al pipeline de compilación y testing interno. |
| **`PRODUCT_DEPENDENCY`** | Incorporación formal como paquete npm en `dependencies` de `package.json`, sujeta a auditoría de supply chain, análisis de dependencias transitivas y huella de instalación. | Requiere Work Order formal aprobada explícitamente por el usuario humano. |

---

## 2. Ciclo de Vida y Mantenimiento de Referencias OSS

Toda referencia registrada en este documento está sujeta a políticas estandarizadas de supervisión y gobernanza a lo largo de su ciclo de vida.

### 2.1 Cadencia de Revisión Periódica
- **Cadencia Ordinaria:** Revisión semestral de todas las referencias activas (`RECOMMENDED`, `CONDITIONALLY_RECOMMENDED`, `STUDY`).
- **Cadencia por Hito:** Revisión obligatoria al inicio de cualquier Work Order que proponga pasar una referencia de `STUDY` a `CONCEPTUAL_ADAPTATION`, `EXTRACTION_OR_VENDORING` o `PRODUCT_DEPENDENCY`.
- **Auditoría de Versiones:** Comprobación periódica de nuevos releases, vulnerabilidades de seguridad reportadas (CVEs) y estado de salud de la comunidad de origen.

### 2.2 Criterios de Obsolescencia y Retiro
Una referencia OSS será marcada como obsoleta, rechazada o retirada cuando se cumpla al menos uno de los siguientes criterios:
1. **Proyecto Archivado o Abandonado:** Repositorio oficial archivado en GitHub/GitLab, o sin actividad de mantenimiento relevante durante más de 12 meses consecutivos.
2. **Vulnerabilidades Críticas No Resueltas:** Existencia de CVEs conocidas con severidad alta o crítica sin parche disponible en un plazo razonable.
3. **Divergencia Arquitectónica Fundamental:** Evolución del proyecto externo hacia dependencias forzadas de servicios en la nube, SaaS privativo, o requerimientos de telemetría contrarios al manifiesto local-first y offline de Evocara.
4. **Incompatibilidad de Licencias:** Cambio de licencia hacia esquemas restrictivos, copyleft fuerte no admisible (e.g., GPL/AGPL frente al modelo comercial/permisivo), o licencias de uso condicionado (e.g., BSL, SSPL).
5. **Obsolescencia Técnica Interna:** La capacidad funcional o conceptual ha sido internalizada, superada por una alternativa superior o ya no es requerida por el roadmap.

### 2.3 Procedimiento de Retiro o Reclasificación
- Cuando una referencia cumple un criterio de obsolescencia, su estado de evaluación pasa inmediatamente a `REJECTED_LIFECYCLE_RISK`, `RETIRED_OBSOLETE` o `DEFERRED`.
- Se documenta en este registro la fecha de retiro, el motivo detallado de la desestimación y la alternativa recomendada.
- Los clones o artefactos locales en `.work/oss/` correspondientes a proyectos retirados se eliminan o archivan para optimizar el almacenamiento del repositorio.

---

## 3. Inventario Consolidado de Tecnologías y Referencias OSS Evaluadas

### 1. MiniSearch (`lucaong/minisearch`)
- **Tipo de Referencia:** `PRODUCT_DEPENDENCY` / `TECHNICAL`.
- **Modo de Relación:** `PRODUCT_DEPENDENCY` (Adoptada formalmente en WO-EVO-03).
- **Función:** Motor de búsqueda de texto completo en memoria con soporte BM25+, coincidencia difusa (*fuzzy search* basada en distancia Levenshtein), búsqueda por prefijo, y ponderación explícita de campos.
- **Repositorio Oficial:** `https://github.com/lucaong/minisearch.git`
- **Commit / Versión Adoptada:** Commit `3d239d1c3ae7aef1bf5d8945dd7b5f0709f646f5` (Release v7.2.0 en `package.json`).
- **Licencia Verificada:** **MIT** (Comprobada en `LICENSE.txt`). Compatible 100% con Evocara.
- **Dependencias Transitivas:** 0 (Cero dependencias adicionales).
- **Módulo Implementado:** `src/storage/retrieval/minisearch-adapter.ts` (desacoplado de `StorageEngine`) e integrado en `src/storage/retrieval/bm25.ts`.
- **Estado de Evaluación:** `ADOPTED_AS_PRODUCT_DEPENDENCY`.
- **Resultado de Validación:** Aceleración empírica en benchmark de entre 16x y 1966x en latencia de consulta, resolución de erratas tipográficas (de 0 a 417 hits recuperados), y 125/125 PASS en suites de regresión.
- **Riesgos y Limitaciones:** Búsqueda difusa acotada a términos de 4 o más caracteres (`fuzzy: 0.2`) para prevenir falsos positivos en términos cortos. Preservada la ordenación determinista por ciclo de vida TMS, timestamp y ID estable.

---

### 2. JSON Canonicalization (`cyberphone/json-canonicalization`)
- **Tipo de Referencia:** `TECHNICAL`.
- **Modo de Relación:** `CONCEPTUAL_ADAPTATION` / `EXTRACTION_OR_VENDORING`.
- **Función:** Implementación de referencia del estándar IETF RFC 8785 para canonicalización determinista de estructuras JSON.
- **Repositorio Oficial:** `https://github.com/cyberphone/json-canonicalization.git`
- **Commit / Versión Inspeccionada:** Commit `32a48195b9b20fe67b1795e39e4509f14d860b45`.
- **Licencia Verificada:** **Apache-2.0** (Comprobada en `LICENSE`). Compatible con Evocara.
- **Ubicación Local en Lab:** `.work/oss/security/json-canonicalization/`.
- **Estado de Evaluación:** `RECOMMENDED`.
- **Uso Potencial:** Reemplazar las rutinas artesanales de ordenación de claves para hashing de bloques y votos en `PolicyLineageLedger` y `FederatedThresholdConsensusManager`.
- **Riesgos y Limitaciones:** Ninguno identificado. Biblioteca pequeña, pura y sin dependencias.

---

### 3. Orama (`oramasearch/orama`)
- **Tipo de Referencia:** `TECHNICAL`.
- **Modo de Relación:** `STUDY`.
- **Función:** Motor de búsqueda híbrido (texto completo BM25 + búsqueda vectorial) en TypeScript puro sin binarios nativos.
- **Repositorio Oficial:** `https://github.com/oramasearch/orama.git`
- **Commit / Versión Inspeccionada:** Release v3.0.x (Inspección documental y de especificación).
- **Licencia Verificada:** **Apache-2.0**. Compatible con Evocara.
- **Ubicación Local en Lab:** No clonado físicamente en esta fase para preservar espacio.
- **Estado de Evaluación:** `DEFERRED` (Candidata de benchmarking documentada).
- **Uso Potencial:** Alternativa a MiniSearch si se requiere unificación de búsqueda vectorial y léxica en una sola biblioteca en TypeScript puro.
- **Riesgos y Limitaciones:** Huella de memoria y complejidad de esquemas superior a MiniSearch para casos léxicos simples.

---

### 4. SQLite Embebido (`node:sqlite`)
- **Tipo de Referencia:** `TECHNICAL` / `PRODUCT_DEPENDENCY`.
- **Modo de Relación:** `PRODUCT_DEPENDENCY` (Adoptado como módulo nativo incorporado sin npm en WO-EVO-04-CONST).
- **Función:** Motor de base de datos relacional transaccional embebida con soporte WAL (Write-Ahead Logging), claves foráneas y locking nativo en C.
- **Repositorio / Origen:** Módulo nativo en Node.js v22.15.0+ (`node:sqlite`, clase `DatabaseSync`).
- **Commit / Versión Adoptada:** Node.js v22.15.0 built-in (Cero dependencias npm externas, cero compilación C++ nativa en Windows).
- **Licencia Verificada:** **Dominio Público** (SQLite engine). 100% compatible con Evocara.
- **Módulo Implementado:** `src/storage/adapters/node-sqlite-adapter.ts` (`NodeSqliteStorageAdapter`), motor de migraciones en `src/storage/migrations/`, desacoplados de `StorageEngine` mediante interfaz `IStoragePersistenceAdapter`.
- **Estado de Evaluación:** `ADOPTED_AS_BUILTIN_PERSISTENCE`.
- **Resultado de Validación:**
  - 50 lecturas concurrentes completadas en 0 ms durante transacción exclusiva de escritura en WAL mode.
  - Medición de 0 heartbeats del Event Loop durante la espera en manejador C de SQLite (`busy_timeout`), confirmando política de transacciones SQL puras sub-milisegundo.
  - Verificación de paridad criptográfica SHA-256 del 100% en migración sobre datos reales de `.openmemory/`.
  - 10/10 PASS en pruebas unitarias del adaptador.
- **Riesgos y Mitigaciones:**
  - Emite `ExperimentalWarning` en Node 22; mitigado mediante desacoplamiento polimórfico (`JsonFileStorageAdapter` mantiene capacidad de fallback instantáneo).
  - Coerción explícita de campos opcionales `undefined` a `null` para cumplir con los requisitos estrictos de enlace de parámetros en `DatabaseSync`.

---

### 5. `sqlite-vec` (`asg017/sqlite-vec`)
- **Tipo de Referencia:** `TECHNICAL`.
- **Modo de Relación:** `STUDY`.
- **Función:** Extensión vectorial ligera en C puro para SQLite.
- **Repositorio Oficial:** `https://github.com/asg017/sqlite-vec.git`
- **Licencia Verificada:** Apache-2.0.
- **Estado de Evaluación:** `DEFERRED`.
- **Uso Potencial:** Búsqueda semántica local sin servicios cloud.
- **Riesgos y Limitaciones:** Requiere compilar o distribuir binarios nativos precompilados para Windows x64 y otras plataformas.

---

### 6. Mem0 (`mem0ai/mem0`)
- **Tipo de Referencia:** `TECHNICAL`.
- **Modo de Relación:** `STUDY`.
- **Función:** Capa de memoria para agentes e IA conversacional.
- **Repositorio Oficial:** `https://github.com/mem0ai/mem0.git`
- **Licencia Verificada:** Apache-2.0.
- **Estado de Evaluación:** `REJECTED_AS_RUNTIME_DEPENDENCY`.
- **Motivo de Rechazo:** Arquitectura fuertemente acoplada a bases de datos vectoriales en la nube (Qdrant, Pinecone) y llamadas a APIs de LLMs comerciales. Incompatible con los principios local-first y offline de Evocara.

---

### 7. Graphiti (`getzep/graphiti`)
- **Tipo de Referencia:** `METHODOLOGICAL` / `TECHNICAL`.
- **Modo de Relación:** `STUDY`.
- **Función:** Grafo de conocimiento temporal para agentes.
- **Repositorio Oficial:** `https://github.com/getzep/graphiti.git`
- **Licencia Verificada:** Apache-2.0.
- **Estado de Evaluación:** `REJECTED_AS_RUNTIME_DEPENDENCY` (Conceptos asimilables metodológicamente).
- **Motivo de Rechazo:** Requiere runtime Python y base de datos Neo4j / FalkorDB externa. Conceptos temporales útiles exclusivamente como referencia teórica para la evolución de `KnowledgeTMS`.

---

### 8. Kùzu (`kuzudb/kuzu`)
- **Tipo de Referencia:** `PRODUCT_DEPENDENCY`.
- **Modo de Relación:** `STUDY`.
- **Función:** Base de datos de grafos de propiedades embebida en C++ con bindings Node.js.
- **Repositorio Oficial:** `https://github.com/kuzudb/kuzu.git`
- **Licencia Verificada:** MIT.
- **Estado de Evaluación:** `REJECTED_LIFECYCLE_RISK`.
- **Motivo de Rechazo:** Repositorio oficial archivado tras adquisición corporativa; riesgo inaceptable de abandono del código según los criterios de obsolescencia de Evocara.

---

### 9. Matt Pocock Skills (`mattpocock/skills`)
- **Tipo de Referencia:** `METHODOLOGICAL`.
- **Modo de Relación:** `CONCEPTUAL_ADAPTATION`.
- **Función:** Patrones de prompting por rol, diseño de interfaces de agentes, gates de verificación y preservación de estado conversacional/operativo.
- **Repositorio Oficial:** `https://github.com/mattpocock/skills.git`
- **Licencia Verificada:** MIT.
- **Estado de Evaluación:** `RECOMMENDED`.
- **Justificación:** Los patrones de definición estricta de roles, gates de verificación pre/post ejecución y preservación de estado son altamente aplicables para el robustecimiento de los tres prompts maestros de Evocara (Auditoría, Construcción y Continuidad). Permite formalizar contratos operativos en agentes sin incorporar librerías externas.

---

### 10. MemPalace (`MemPalace`)
- **Tipo de Referencia:** `TECHNICAL`.
- **Modo de Relación:** `STUDY`.
- **Función:** Técnicas de indexación espacial, organización jerárquica de recuerdos y recuperación estructurada mediante metáfora de palacio de la memoria.
- **Licencia Verificada:** MIT / Permisiva.
- **Estado de Evaluación:** `CONDITIONALLY_RECOMMENDED`.
- **Justificación:** Aporta conceptos valiosos de indexación espacial y memoria jerárquica relevantes para la evolución futura de `MemoryCoreSubsystem`. Condicionada a validación de rendimiento, impacto en huella de memoria y compatibilidad estricta con el modelo de almacenamiento local y serialización JSON/SQLite de Evocara.

---

### 11. Jakub Krehel Skills (`jakubkrehel/skills`)
- **Tipo de Referencia:** `SPECIALIZED`.
- **Modo de Relación:** `STUDY`.
- **Función:** Catálogo amplio de habilidades y utilidades automatizadas para asistentes y agentes.
- **Licencia Verificada:** MIT.
- **Estado de Evaluación:** `DEFERRED`.
- **Justificación:** Catálogo extenso de skills pero con alto grado de especificidad para entornos particulares de desarrollo que no corresponden a la arquitectura nuclear de Evocara. Se mantiene como referencia de consulta metodológica sin acción inmediata planificada.

---

## 4. Invariantes de Aislamiento del Laboratorio OSS

1. Los directorios en `.work/oss/` están excluidos del empaquetado npm y de Git en producción.
2. Ningún archivo de `.work/oss/` se importa ni referencia en `src/`.
3. No se han añadido dependencias a `package.json` durante las fases de auditoría, construcción o reconciliación. Toda adición de dependencias requiere una Work Order explícitamente aprobada por el usuario humano.
4. Cualquier adaptación conceptual derivada de proyectos OSS debe ser reimplementada de forma limpia (*clean-room*) bajo los estándares de código, tipado estricto y pruebas de Evocara.
