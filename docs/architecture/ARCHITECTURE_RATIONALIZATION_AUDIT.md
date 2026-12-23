# Auditoría Integral de Arquitectura, Racionalización Técnica y Evaluación del Ecosistema OSS de Evocara

- **Fecha de Auditoría:** 31 de octubre de 2026
- **Estado de Auditoría:** COMPLETADA
- **Veredicto Arquitectónico:** `ARCHITECTURE_REQUIRES_RATIONALIZATION`
- **Repositorio Local Canónico:** `C:\OpenMemory\OpenMemory` (Espacio de trabajo raíz: `C:\OpenMemory`)
- **Remoto Canónico:** `https://github.com/Blueisazul/Evocara`
- **Versión Declarada:** `0.4.0`
- **Equipo Auditor:** Arquitectura de Sistemas Distribuidos, Ingeniería TypeScript/MCP, Seguridad Multiworkspace, Evaluación OSS, Calidad de Software y Estrategia de Producto.

---

## 1. Resumen Ejecutivo

Evocara nació con una misión clara y diferenciadora: **ser una capa de memoria persistente, local-first, modular, auditable y estrictamente aislada por proyecto para agentes de desarrollo e inteligencia artificial**. Su valor reside en capturar conocimiento epistémico, resolver contradicciones temporales mediante un sistema de mantenimiento de la verdad (Truth Maintenance System - TMS), garantizar trazabilidad y procedencia de decisiones (ADRs), y alimentar a los agentes con paquetes de contexto relevantes y acotados en presupuesto de tokens.

La presente auditoría técnica independiente confirma que los fundamentos epistémicos y de gobernanza local (KnowledgeTMS, ScopedContextPack, EventLogger, SessionRegistry) son **sólidos, funcionales y de alto valor**. Asimismo, se verificó empíricamente que los hitos de referencia recientes (G54 con 68/68 pruebas PASS, G55 con 67/67 pruebas PASS y G56 con 64/64 pruebas PASS) se encuentran completamente implementados y funcionales en el working tree local.

Sin embargo, el análisis técnico revela una **deriva de alcance (scope creep) crítica** y una **sobreingeniería acumulativa de gran magnitud**:
1. **Crisis de Identidad Funcional:** El proyecto ha transitado desde una capa de memoria hacia un sistema operativo distribuido para agentes. Ha implementado su propia cadena de bloques (blockchain con bloque génesis y Merkle-like hash chaining en `PolicyLineageLedger`), consenso bizantino multi-workspace con firmas compuestas Ed25519 (`FederatedThresholdConsensusManager`), un orquestador de workflows DAG (`FederatedAgentOrchestrator`), un analizador de cuellos de botella (`FederatedBottleneckAnalyzer`) y un controlador de reasignación dinámica de tareas (`AdaptiveWorkflowController`). Peor aún, el proyectado hito G57 planeaba construir un "mercado descentralizado de capacidades de agentes con negociación de SLAs y penalizaciones".
2. **Paradoja del Almacenamiento:** Mientras los módulos superiores operan bajo abstracciones de consenso distribuido y blockchain, el sustrato de persistencia subyacente sigue siendo una colección de **archivos JSON planos** leídos y escritos con `fs.readFileSync`/`fs.writeFileSync` en disco, coordinados por un mecanismo de bloqueo ad-hoc (`PersistenceEngine`) con esperas atómicas (`Atomics.wait`).
3. **Monolito en Fachadas:** `src/storage.ts` se ha transformado en una "God Class" de **7.200 líneas** que instancia más de 25 subsistemas en su constructor en cada invocación. La superficie MCP (`src/mcp.ts`) contiene **3.934 líneas y 96 herramientas registradas**, saturando los catálogos y consumiendo presupuestos masivos de tokens en agentes LLM. El CLI (`src/cli.ts`) supera las **3.000 líneas**.

**Recomendación Central:** Detener de inmediato la expansión hacia orquestación y marketplaces. Cancelar G57. Reenfocar Evocara en su núcleo de memoria y contexto. Racionalizar la arquitectura extrayendo la federación y consenso a módulos o extensiones opcionales, modernizar el motor de recuperación con bibliotecas maduras probadas (como MiniSearch u Orama) y evolucionar el almacenamiento JSON hacia una base transaccional embebida ACID (SQLite local).

---

## 2. Estado Real del Proyecto

### 2.1. Verificación del Entorno y Repositorios

- **Espacio de Trabajo Raíz:** `C:\OpenMemory`
- **Repositorio Git Canónico:** `C:\OpenMemory\OpenMemory`
- **Configuración Remota:** `origin https://github.com/Blueisazul/Evocara.git (fetch & push)`
- **Rama Activa:** `master`
- **Último Commit en Historia:** `5f91441 docs(g36): incorporate automated test harness and update preflight status` (3 commits por delante de `origin/master`).
- **Estado del Working Tree:** Contiene modificaciones locales y archivos sin seguimiento correspondientes a los hitos G37 a G56. Toda la suite compila limpiamente (`npm run build` -> `tsc` código 0).
- **Protección Git:** La entrada `*` en `C:\OpenMemory\.git/info/exclude` se encuentra intacta, mitigando problemas de sobreindexación del host.
- **Ubicaciones Protegidas:**
  - `C:\Users\sant1\Downloads\OpenMemory`: No accedida, no inspeccionada, completamente intocada.
  - `InventoryHub\inventory-data.json`: Ausente (`Test-Path` devuelve `False`), garantizando el aislamiento de datos de negocio.
- **Artefactos Certificados de Release v0.4.0 GA (`.work/artifacts/`):**
  - `evocara-0.4.0.tgz` -> SHA-256: `70f31da7e822bfa8ece60395212e009cac9d39761d02af0325d6c3ee3b8a730a` (**VERIFICADO EXACTO**).
  - `evocara-0.4.0.cdx.json` -> SHA-256: `6621e53a415cc7406c02bfcbf55a769c19e5591c338656baa876e23fe23bb0dc` (**VERIFICADO EXACTO**).
  - `evocara-0.4.0-manifest.json` -> SHA-256: `5edeb88fd07cffa85c803fe1bd347205c019a91c6dbdca83d0e8859d76ed5108` (**VERIFICADO EXACTO**).

---

## 3. Arquitectura Implementada

### 3.1. Estructura de Capas Actual

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   SUPERFICIE DE ACCESO EXTERNO                         │
│  CLI (src/cli.ts: 3.000 líneas) │ MCP Server (src/mcp.ts: 3.934 líneas) │
│  - 96 herramientas duales (openmemory_* / evocara_*)                    │
│  - Adaptadores: OpenCode, Claude Code, Cline, Antigravity              │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Invoca directamente
┌───────────────────────────────────▼────────────────────────────────────┐
│                  FACHADA MONOLÍTICA (GOD CLASS)                        │
│             StorageEngine (src/storage.ts: 7.200 líneas)               │
│  - Instancia 25+ subsistemas en su constructor                         │
│  - Punto único de acoplamiento para almacenamiento, memoria y gobierno│
└─────────┬──────────────────────┬───────────────────────┬───────────────┘
          │                      │                       │
┌─────────▼────────┐   ┌─────────▼─────────┐   ┌─────────▼───────────────┐
│ NÚCLEO DE MEMORIA│   │ RECUPERACIÓN      │   │ GOBERNANZA Y FEDERACIÓN │
│ - KnowledgeTMS   │   │ - BM25Engine      │   │ - PolicyPromotion       │
│ - ScopedContext  │   │ - HybridEngine    │   │ - ThresholdConsensus    │
│ - SessionRegistry│   │ - SemanticAdapter │   │ - PolicyLineageLedger   │
│ - TaskDAG        │   │   (Deterministic) │   │ - PolicyDriftAuditor    │
│ - EventLogger    │   │                   │   │ - AgentOrchestrator     │
│ - ADRGovernance  │   │                   │   │ - BottleneckAnalyzer    │
└─────────┬────────┘   └─────────┬─────────┘   │ - AdaptiveWorkflow      │
          │                      │             └─────────┬───────────────┘
          └──────────────────────┼───────────────────────┘
                                 │
┌────────────────────────────────▼───────────────────────────────────────┐
│                  SUSTRATO DE PERSISTENCIA Y BLOQUEO                    │
│ PersistenceEngine (src/storage/core/persistence-engine.ts: 505 líneas) │
│ - Bloqueos de archivos (.openmemory/locks) con Atomics.wait            │
│ - Serialización JSON plana en .openmemory/knowledge/researches/*.json  │
│ - SQLiteLifecycleManager (abstracción desconectada del motor principal)│
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Inventario Funcional Exhaustivo

| Subsistema / Módulo | Archivos Principales | Responsabilidad Primaria | Dependencias | Estado de Verificación | Valor para la Visión |
|---|---|---|---|---|---|
| **KnowledgeTMS** | `src/storage/domains/knowledge-tms.ts` | Sistema de mantenimiento de la verdad, detección de contradicciones, supersession y estados epistémicos. | `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **CRÍTICO (Diferenciador central)** |
| **ScopedContextPack** | `src/storage/domains/scoped-context-pack.ts` | Empaquetado determinista de contexto acotado por presupuestos de tokens para LLMs. | `types.ts`, `bm25.ts` | `IMPLEMENTED_AND_VERIFIED` | **CRÍTICO** |
| **EventLogger** | `src/storage/core/event-logger.ts` | Registro append-only inmutable de eventos de ciclo de vida con hash-chaining. | `fs`, `crypto` | `IMPLEMENTED_AND_VERIFIED` | **ALTO** |
| **Session & Handoff** | `session-registry.ts`, `handoff-continuity.ts` | Continuidad operacional entre sesiones de agentes y transferencia estructurada. | `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **ALTO** |
| **TaskDAG & ADR** | `task-dag.ts`, `adr-governance.ts` | Gestión de tareas DAG y registro de decisiones de arquitectura. | `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **ALTO** |
| **Adapters** | `src/adapters/*` | Normalización e integración con OpenCode, Claude Code, Cline y Antigravity. | `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **ALTO** |
| **BM25 & Hybrid Engine** | `bm25.ts`, `hybrid-engine.ts`, `semantic-adapter.ts` | Motor de búsqueda léxico BM25 y adaptador de embeddings deterministas. | `math`, `types.ts` | `IMPLEMENTED_WITH_LIMITATIONS` (Lento en grandes volúmenes, reinicia índice en memoria) | **MEDIO (Candidato a OSS)** |
| **PersistenceEngine** | `src/storage/core/persistence-engine.ts` | Manejo de bloqueos con Atomics y persistencia en archivos JSON. | `fs`, `path`, `crypto` | `IMPLEMENTED_WITH_LIMITATIONS` (Fragilidad de concurrencia y escalabilidad) | **ALTO (Requiere evolución a SQLite)** |
| **PolicyLineageLedger** (G56) | `policy-lineage-ledger.ts` | Cadena de bloques con génesis, serialización RFC-8785 y detección de bifurcaciones. | `crypto`, `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **BAJO / SOBREINGENIERÍA para núcleo local** |
| **ThresholdConsensus** (G56) | `federated-threshold-consensus.ts` | Consenso distribuido con quórum y firmas Ed25519 compuestas. | `crypto`, `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **BAJO para desarrollador individual / MEDIO para federación enterprise** |
| **PolicyPromotion** (G56) | `federated-policy-promotion.ts` | Gestión de dossiers de políticas y barreras anti-autopromoción. | `crypto`, `policy-governance.ts` | `IMPLEMENTED_AND_VERIFIED` | **MEDIO (Gobernanza avanzada)** |
| **PolicyDriftAuditor** (G56) | `policy-drift-auditor.ts` | Auditoría en runtime de violaciones de políticas y derivas operativas. | `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **MEDIO** |
| **AdaptiveWorkflowController** (G55) | `adaptive-workflow-controller.ts` | Reasignación dinámica de agentes y balanceo de carga de workflows. | `types.ts`, `task-dag.ts` | `IMPLEMENTED_AND_VERIFIED` | **DESALINEADO (Pertenece a orquestador, no a memoria)** |
| **BottleneckAnalyzer** (G55) | `federated-bottleneck-analyzer.ts` | Análisis de ruta crítica y saturación de agentes. | `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **DESALINEADO (Pertenece a observabilidad/orquestación)** |
| **PolicySynthesizer** (G55) | `organizational-policy-synthesizer.ts` | Inducción autónoma de políticas organizacionales a partir de telemetría. | `crypto`, `types.ts` | `IMPLEMENTED_AND_VERIFIED` | **MEDIO / AVANZADO** |
| **FederatedCapabilityRegistry** (G57) | `federated-capability-registry.ts` | Archivo vacío de 0 bytes para el proyectado mercado de agentes. | Ninguna | `PLANNED / CANCEL_CANDIDATE` | **NULO / ANTIPATRÓN** |

---

## 5. Evaluación de los Hitos G54, G55 y G56

Los tres hitos de referencia fueron evaluados ejecutando sus suites de prueba respectivas de forma aislada:

1. **Hito G54 (68/68 PASS):**
   - Suite A (`test-g54-agent-orchestration.js`): 15/15 PASS.
   - Suite B (`test-g54-federated-dag.js`): 15/15 PASS.
   - Suite C (`test-g54-governance-resilience.js`): 16/16 PASS.
   - Suite D (`test-g54-federated-orchestration-e2e.js`): 22/22 PASS.
   - *Hallazgo:* La lógica de validación de DAG, detección de ciclos y estados epistémicos (`PASS`, `FAIL`, `UNKNOWN`) funciona con precisión determinista.
2. **Hito G55 (67/67 PASS):**
   - Suite A (`test-g55-policy-synthesis.js`): 17/17 PASS.
   - Suite B (`test-g55-bottleneck-analysis.js`): 17/17 PASS.
   - Suite C (`test-g55-adaptive-workflow.js`): 16/16 PASS.
   - Suite D (`test-g55-adaptive-ecosystem-e2e.js`): 17/17 PASS.
   - *Hallazgo:* Se garantiza el invariante fail-closed (las políticas inducidas permanecen como `PROPOSED` y requieren confirmación humana o quórum para activarse).
3. **Hito G56 (64/64 PASS):**
   - Suite A (`test-g56-policy-promotion.js`): 16/16 PASS.
   - Suite B (`test-g56-threshold-consensus.js`): 16/16 PASS.
   - Suite C (`test-g56-policy-lineage.js`): 17/17 PASS.
   - Suite D (`test-g56-governance-drift-e2e.js`): 15/15 PASS.
   - *Hallazgo:* El libro mayor de políticas (`PolicyLineageLedger`) implementa una cadena de bloques estricta que detecta bifurcaciones, alteraciones de datos y enlaces rotos. El consenso de umbrales previene ataques de replay y dobles votos.

**Conclusión sobre G54-G56:** Las implementaciones superan todas las pruebas unitarias y de integración end-to-end con rigor matemático y criptográfico. **No hay fallos de corrección en el código existente**. Sin embargo, la pregunta estratégica no es si el código funciona, sino si este código debe estar en el núcleo de un sistema de memoria para agentes.

---

## 6. Fortalezas Técnicas

1. **Rigor Epistémico (Anti-Alucinación y Anti-Presunción):** El principio `UNKNOWN != COMPLIANT` y la diferenciación estricta entre `FACT`, `OBSERVATION`, `HYPOTHESIS` y `CONCLUSION` evitan que los agentes asuman éxitos no verificados.
2. **Truth Maintenance System (TMS):** Capacidad probada para rastrear qué hechos invalidan a cuáles, evitando que un agente continúe investigando o actuando sobre supuestos obsoletos (`SUPERSEDED`).
3. **Independencia Total de la Nube:** Cero dependencias de APIs externas, cero llamadas de red obligatorias, ejecución 100% offline y local-first.
4. **Respeto a las Restricciones Operativas:** Uso de SHA-256 y Ed25519 nativos de Node.js sin bibliotecas criptográficas externas pesadas o inseguras.
5. **Cobertura y Reproductibilidad de Pruebas:** Suites completas y reproducibles que corren en directorios temporales aislados (`os.tmpdir()`) sin alterar los datos productivos.

---

## 7. Debilidades Técnicas

1. **Acoplamiento Extremo en `StorageEngine`:** Más de 7.200 líneas en un único archivo. Todo componente nuevo se agrega como propiedad pública o privada de esta clase.
2. **Persistencia en Archivos JSON Individuales:** Cada registro de investigación es un archivo `.json` en disco. Consultar conocimientos exige escanear el directorio y parsear JSONs en cada arranque.
3. **Bloqueos Síncronos Bloqueantes:** El uso de `Atomics.wait` sobre `SharedArrayBuffer` para simular sueño síncrono en operaciones de bloqueo puede degradar el event loop de Node.js si la contención aumenta.
4. **Reconstrucción In-Memory del Índice BM25:** El índice de búsqueda no persiste estructuradamente en un índice invertido eficiente; se reconstruye leyendo registros en memoria.
5. **Explosión de la Superficie MCP:** Registrar 96 herramientas MCP sobrecarga el catálogo que se expone a los agentes LLM, incrementando drásticamente el consumo de tokens en la fase de descubrimiento de herramientas y aumentando la probabilidad de selección errónea.

---

## 8. Deuda Técnica Identificada

1. **Archivo Vacío en el Núcleo:** `src/storage/domains/federated-capability-registry.ts` tiene tamaño 0 bytes. Debe eliminarse o sanearse formalmente.
2. **Duplicación de Lógica de Sanitización de Secretos:** Existen rutinas de sanitización dispersas entre `src/storage.ts`, `src/adapters/memory-sanitizer.ts` y varios domain managers.
3. **Stubs de SQLite Desconectados:** `src/storage/core/sqlite-lifecycle.ts` define mantenimiento de WAL y checkpoints, pero el almacenamiento principal de Evocara no utiliza activamente una base de datos SQLite para sus colecciones principales.
4. **Duplicación de Definiciones MCP Duales:** La duplicación sistemática de herramientas bajo prefijos `openmemory_*` y `evocara_*` duplica el tamaño de `src/mcp.ts`.

---

## 9. Riesgos de Seguridad

1. **Denegación de Servicio Local por Contención de Bloqueos:** Múltiples agentes o procesos compitiendo por `.openmemory/locks/` con `sleepSync` pueden colapsar los hilos de Node.js.
2. **Sobrecarga de Contexto para el Modelo (Context Poisoning / Token Exhaustion):** Exponer 96 herramientas en un solo servidor MCP satura los límites de atención de modelos con contextos reducidos.
3. **Falsa Sensación de Seguridad Distribuida:** La presencia de blockchain y firmas compuestas Ed25519 sobre archivos JSON locales en una misma máquina no aporta resistencia a ataques si el usuario o un proceso con permisos locales puede mutar los archivos en disco. Las garantías bizantinas sólo tienen sentido en redes con nodos hostiles no coludidos, no en un filesystem local.
4. **Path Traversal:** Adecuadamente mitigado mediante `PathSecurity` (`assertSecureFileName`, `validateDomainId`), pero debe mantenerse como invariante no negociable.

---

## 10. Sobreingeniería y Duplicaciones

### 10.1. El Caso de la "Blockchain de Políticas" (`PolicyLineageLedger`)
`PolicyLineageLedger` implementa una cadena de bloques completa (bloque génesis a altura 0, hash chaining con `previousBlockHash`, serialización canónica RFC-8785 determinista, detección de bifurcaciones competitivas).
- *¿Para qué necesita un desarrollador o agente local una blockchain para versionar políticas de proyecto?* Un sistema de control de versiones basado en Git o un registro inmutable append-only estándar en SQLite cubre exactamente la misma necesidad con el 10% de la complejidad.

### 10.2. El Caso del "Orquestador de Tareas y Balanceador de Agentes"
`AdaptiveWorkflowController` y `FederatedBottleneckAnalyzer` calculan rutas críticas, detectan si un agente tiene más de 3 tareas concurrentes y reasignan dinámicamente tareas a otros agentes.
- Esto convierte a Evocara en un competidor redundante y rudimentario de plataformas consagradas de orquestación como LangGraph, Temporal, CrewAI o AutoGen. Evocara debe recordar lo que hicieron los agentes, no planificar sus agendas ni actuar como un scheduler de procesos.

---

## 11. Evaluación del Modelo de Memoria y Conocimiento

El modelo conceptual de memoria de Evocara está bien estructurado:
- **`ResearchRecord` & `KnowledgeItem`:** Unidad atómica adecuada para registrar fuentes, hechos, hallazgos e hipótesis.
- **`KnowledgeTMS`:** Sobresaliente. Permite marcar estados (`PROPOSED`, `VALIDATED`, `ACCEPTED`, `SUPERSEDED`, `DEPRECATED`, `REJECTED`) con justificación y roles (`LEAD_AGENT`, `HUMAN_OPERATOR`).
- **`ScopedContextPack`:** Imprescindible. Genera paquetes de contexto con scoring BM25 + relevancia temporal dentro de presupuestos estrictos de tokens (ej. 2.000 tokens), evitando alucinaciones y reduciendo costes de inferencia.

**Veredicto sobre Memoria:** Es el corazón del valor de Evocara y debe protegerse, refinarse y desacoplarse del resto del sistema.

---

## 12. Evaluación de Federación y Gobernanza

- **Utilidad Real:** Es valiosa únicamente en entornos corporativos donde múltiples repositorios o workspaces colaboran bajo políticas de cumplimiento comunes (ej. un monorepo o arquitectura de microservicios).
- **Problema de Arquitectura:** En lugar de ser un módulo complementario u opcional, está soldado al núcleo de `StorageEngine`. Un desarrollador que usa Evocara en un solo proyecto está forzado a cargar y mantener 15 clases de federación, consenso y linaje.
- **Recomendación:** Desacoplar la federación en un paquete o plugin opcional (`@evocara/federation`). El núcleo (`@evocara/core`) debe permanecer liviano, rápido y centrado en la memoria local.

---

## 13. Evaluación del Ecosistema OSS

Se investigaron en detalle las soluciones abiertas consolidadas en el ecosistema (detalladas en `docs/architecture/OSS_ECOSYSTEM_EVALUATION.md`).

1. **Memoria de Agentes:**
   - `mem0ai/mem0`: Centrado en embeddings y vector stores externos (Pinecone, Qdrant). Incompatible con el principio local-first sin APIs comerciales.
   - `getzep/graphiti`: Excelente enfoque de grafos temporales, pero atado a Python y bases Neo4j/FalkorDB.
2. **Motores de Búsqueda Embebidos:**
   - `lucaong/minisearch`: Biblioteca TypeScript/JS madura (licencia MIT), sin dependencias externas, con soporte BM25+, tolerancia a fallos tipográficos y búsqueda por prefijo. Reemplazo directo ideal para los 400 renglones de `src/storage/retrieval/bm25.ts`.
   - `oramasearch/orama`: Motor TypeScript puro (Apache-2.0), soporte nativo para búsqueda vectorial y de texto completo híbrida sin binarios nativos.
3. **Almacenamiento Local Transaccional:**
   - `node:sqlite` (nativo en Node 22+) y `better-sqlite3`: Permiten transicionar de archivos JSON planos a un almacenamiento ACID con soporte para `sqlite-vec` (búsqueda vectorial local embebida en C con cero llamadas cloud).
4. **Canonicidad y Criptografía:**
   - `json-canonicalization` / RFC 8785: Estándar para firmas deterministas, permitiendo reemplazar serializadores caseros.

---

## 14. Oportunidades de Reutilización

1. **Reemplazo del Motor BM25 casero por `MiniSearch` o `Orama`:** Ahorra mantenimiento, añade búsqueda difusa (fuzzy search) y optimiza el consumo de memoria.
2. **Adopción de SQLite como sustrato de almacenamiento persistente:** Elimina problemas de concurrencia y bloqueos frágiles basados en `Atomics.wait`.
3. **Estandarización de Telemetría con OpenTelemetry:** En lugar de un formato de log propietario en `events.jsonl`, adoptar contratos estándar de trazas y eventos.

---

## 15. Componentes que Deben Seguir Siendo Propios

1. **`KnowledgeTMS` (Truth Maintenance System):** Lógica epistémica única adaptada a flujos de agentes y revisión humana. No existe una alternativa OSS equivalente ligera en Node.js.
2. **`ScopedContextPackBuilder`:** Estrategia propietaria de optimización de contexto y presupuestos de tokens.
3. **`SessionRegistry` y `HandoffContinuity`:** Esenciales para la continuidad entre sesiones de agentes (OpenCode, Claude Code, Cline).
4. **`ADRGovernance`:** Registro estructurado de decisiones arquitectónicas adaptado a pair programming con IA.
5. **`Adapters`:** Integraciones sanitizadas con los clientes de desarrollo soportados.

---

## 16. Componentes Candidatos a Integración OSS

1. **`src/storage/retrieval/bm25.ts`** -> Integrar `MiniSearch` o `@orama/orama`.
2. **`src/storage/core/persistence-engine.ts`** -> Integrar almacenamiento SQLite transaccional.
3. **Serialización canónica RFC-8785** -> Integrar biblioteca estándar RFC 8785.

---

## 17. Componentes Candidatos a Simplificación o Retirada del Núcleo

1. **`PolicyLineageLedger`:** Retirar del núcleo estándar. Convertir en extensión opcional para auditoría forense empresarial.
2. **`FederatedThresholdConsensusManager`:** Retirar del núcleo estándar. Trasladar a módulo de federación multi-workspace.
3. **`AdaptiveWorkflowController` & `FederatedBottleneckAnalyzer`:** Proponer su deprecación y retiro. No pertenecen al alcance de memoria de Evocara.

---

## 18. Revisión y Veredicto sobre el Hito G57

- **Propuesta Original de G57:** "Mercado Descentralizado de Capacidades y Orquestación Basada en Reputación Criptográfica (G57-A a G57-E)".
- **Veredicto Técnico:** `CANCEL` (Cancelación definitiva en su diseño actual).
- **Justificación:**
  1. **Violación Directa de la Visión:** Convierte a Evocara en un marketplace de agentes y un orquestador de SLAs, violando explícitamente el Principio 3 ("Evocara no debe convertirse en un marketplace de agentes ni en un orquestador general de agentes").
  2. **Sobreingeniería Extrema:** Pretende crear contratos de servicio, atestaciones de reputación y penalizaciones por incumplimiento de SLA para agentes locales, cuando el 99% de los usuarios busca que su agente de desarrollo recuerde qué archivos modificó ayer y qué decisiones arquitectónicas se tomaron.
  3. **Cero Líneas en Producción:** A la fecha, G57 sólo tiene un archivo vacío (`federated-capability-registry.ts`). No hay código de negocio que deba rescatarse ni usuarios que dependan de él.

---

## 19. Arquitectura Objetivo Recomendada

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        SUPERFICIE PÚBLICA CURADA                       │
│  - MCP Server Curado (8 herramientas esenciales de memoria)            │
│  - CLI Modular (comandos de memoria, contexto, handoff y ADRs)         │
│  - Adaptadores Ligeros: OpenCode, Claude Code, Cline, Antigravity      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                       EVOCARA CORE MEMORY ENGINE                       │
│                     (@evocara/core - Modular)                          │
│                                                                        │
│   ┌────────────────────┐ ┌────────────────────┐ ┌──────────────────┐   │
│   │   KnowledgeTMS     │ │  ScopedContextPack │ │ Session & Handoff│   │
│   │ (Estados Epistémic)│ │  (Budget Manager)  │ │   (Continuity)   │   │
│   └────────────────────┘ └────────────────────┘ └──────────────────┘   │
│   ┌────────────────────┐ ┌────────────────────┐ ┌──────────────────┐   │
│   │   ADRGovernance    │ │    EventLogger     │ │   PathSecurity   │   │
│   │(Decision Lifecycle)│ │(Audit & Lineage Log│ │ (Isolation Gate) │   │
│   └────────────────────┘ └────────────────────┘ └──────────────────┘   │
└───────────────────┬────────────────────────────┬───────────────────────┘
                    │                            │
┌───────────────────▼───────────┐    ┌───────────▼───────────────────────┐
│ MOTOR DE BÚSQUEDA HÍBRIDO OSS │    │  SUSTRATO TRANSACCIONAL EMBEBIDO  │
│ - MiniSearch / Orama          │    │ - SQLite Local (ACID, WAL)        │
│   (BM25+, Fuzzy, Prefijo)     │    │ - sqlite-vec (Vectores locales)   │
│ - Zero Cloud / Zero APIs Ext. │    │ - Cero bloqueos Atomics.wait      │
└───────────────────────────────┘    └───────────────────────────────────┘
                    │
                    ▼ (Extensión Opcional Desacoplada)
┌────────────────────────────────────────────────────────────────────────┐
│                    @evocara/federation (OPCIONAL)                      │
│ - Multi-Workspace Governance & Threshold Consensus                     │
│ - Policy Promotion & Lineage Ledger                                    │
│ - Multi-Repo Git Hooks                                                 │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 20. Roadmap Propuesto

- **P0 — Racionalización Inmediata y Mitigación de Deuda Técnica:**
  - Cancelación formal de G57 y saneamiento de archivos temporales.
  - De-monolitización de `src/storage.ts` dividiéndolo en subsistemas modulares (`core`, `retrieval`, `governance`).
  - Reducción del perfil por defecto de MCP a las 8 herramientas curadas de memoria.
- **P1 — Modernización de Almacenamiento y Recuperación:**
  - Integración de `MiniSearch` / `Orama` para sustituir el motor BM25 casero.
  - Migración del sustrato de almacenamiento de archivos JSON planos hacia SQLite embebido (`node:sqlite`).
- **P2 — Modularización y Empaquetado:**
  - Desacoplamiento de las capacidades federadas (G54-G56) hacia una extensión opcional `@evocara/federation`.
- **P3 — Conectores Estándar:**
  - Conectores ligeros con LangGraph y frameworks de agentes para consumo de memoria.

---

## 21. Decisiones Pendientes de Aprobación

Todas las propuestas han sido registradas en `docs/architecture/ARCHITECTURE_DECISION_REGISTER.md` bajo el estado `PROPOSED`:
- **ADR-EVO-01:** Cancelación formal de G57 (Mercado Descentralizado de Agentes).
- **ADR-EVO-02:** Descomposición de la fachada `StorageEngine`.
- **ADR-EVO-03:** Adopción de motor de recuperación OSS (`MiniSearch` / `Orama`).
- **ADR-EVO-04:** Curación y perfilado estricto del servidor MCP.
- **ADR-EVO-05:** Migración del almacenamiento de JSON plano a SQLite local transaccional.
- **ADR-EVO-06:** Extracción de capacidades federadas avanzadas a módulo opcional.

---

## 22. Riesgos y Limitaciones de la Auditoría

- La auditoría se condujo sin modificar código productivo ni instalar dependencias nuevas en `package.json`.
- La evaluación de SQLite se basa en la especificación técnica y las capacidades del runtime Node.js; su adopción definitiva requerirá un benchmark de migración no destructivo de los JSON existentes.

---

## 23. Conclusión y Recomendación Estratégica

Evocara cuenta con una base conceptual extraordinaria en su sistema de mantenimiento de la verdad (`KnowledgeTMS`), su empaquetado de contexto (`ScopedContextPack`) y su trazabilidad de decisiones (`ADRGovernance`). Sin embargo, el proyecto ha sufrido una sobreingeniería expansiva que amenazaba con convertirlo en una amalgama de blockchain, orquestador de agentes y marketplace descentralizado sobre una base frágil de archivos JSON.

**La racionalización técnica propuesta devolverá a Evocara su foco original:** ser el estándar indiscutible de memoria local-first, determinista y auditable para agentes de desarrollo.

