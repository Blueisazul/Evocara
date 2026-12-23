# Architecture Decision Register (ADR) — Evocara
## Registro Consolidado de Decisiones de Arquitectura

---

### Resumen de Decisiones Vigentes

| ADR | Título | Estado | Fecha de Adopción | Ámbito |
|---|---|---|---|---|
| **ADR-EVO-01** | Cancelación del Hito G57 y Preservación de Límites de Alcance | `ACCEPTED` | 2026-11-04 | Gobernanza y Alcance |
| **ADR-EVO-02** | Descomposición Modular Incremental de la Fachada `StorageEngine` | `ACCEPTED` | 2026-11-05 | Núcleo de Persistencia |
| **ADR-EVO-03** | Adopción de `MiniSearch` en Reemplazo de BM25 Casero | `ACCEPTED` | 2026-11-05 | Motor de Recuperación |
| **ADR-EVO-04** | Perfilado Curado por Defecto del Servidor MCP (8 Tools) | `ACCEPTED` | 2026-11-05 | Protocolo de Interfaz |
| **ADR-EVO-05** | Persistencia Predeterminada JSON con SQLite Local Opcional | `ACCEPTED` | 2026-11-05 | Almacenamiento |
| **ADR-EVO-06** | Extracción y Desacoplamiento de Capacidades Federadas | `SUPERSEDED` | 2026-11-06 | Federación (Superado por ADR-12) |
| **ADR-EVO-07** | Delegación de Orquestación de Tareas a Frameworks Externos | `ACCEPTED` | 2026-11-06 | Ciclo de Vida |
| **ADR-EVO-08** | Estandarización de Serialización Determinista Canónica RFC 8785 | `ACCEPTED` | 2026-11-06 | Criptografía / Datos |
| **ADR-EVO-09** | Alineación de Telemetría Operacional con OpenTelemetry | `PROPOSED` | 2026-11-06 | Telemetría |
| **ADR-EVO-10** | Consolidación de Fuente Única de Verdad en Repositorio | `ACCEPTED` | 2026-11-06 | DevEx / Gobernanza |
| **ADR-EVO-11** | Criterios de Descomposición Arquitectónica y Límites de Subsistemas | `ACCEPTED` | 2026-11-06 | Modularización |
| **ADR-EVO-12** | Aislamiento Interno de Federación mediante Carga Diferida (Lazy) | `ACCEPTED` | 2026-11-07 | Federación / Rendimiento |
| **ADR-EVO-13** | Certificación v1.0 LTS, Congelación de Contratos y Release Candidate | `ACCEPTED` | 2026-11-07 | Release Engineering |
| **ADR-EVO-14** | Desincorporación Definitiva de Subsistemas Federados y de Consenso | `IMPLEMENTED_AND_VERIFIED` | 2026-11-09 | Racionalización de Alcance |
| **ADR-EVO-15** | Unificación de Estado Canónico y Desmantelamiento de `StageEngine` | `IMPLEMENTED_AND_VERIFIED` | 2026-11-09 | Persistencia y SSOT |
| **ADR-EVO-16** | Formalización del Catálogo MCP Curado y Política de Deprecación | `ACCEPTED` | 2026-11-12 | Interfaz MCP |
| **ADR-EVO-17** | Racionalización de Contratos de Persistencia y Fachada `StorageEngine` | `ACCEPTED` | 2026-11-12 | Núcleo de Persistencia |
| **ADR-EVO-18** | Adopción del Patrón `write-file-atomic` en Persistencia JSON | `IMPLEMENTED_AND_VERIFIED` | 2026-11-08 | Resiliencia Filesystem |

---

### Detalle de Decisiones

---

#### ADR-EVO-01: Cancelación del Hito G57 y Preservación de Límites de Alcance
- **Estado:** `ACCEPTED`.
- **Contexto:** Se había propuesto un hito G57 que transformaba Evocara en un agente autónomo de codificación ("Autonomous Coding Orchestrator"), con capacidad de ejecutar comandos, loops de auto-corrección y edición automática de código.
- **Problema:** Esto violaba la carta fundacional de Evocara, desvirtuaba el propósito de ser una capa de memoria local-first y competía contra los agentes consumidores (Claude Code, Cline, OpenCode, Antigravity) en lugar de servirlos.
- **Alternativas Consideradas:**
  1. Implementar el orquestador G57 dentro de Evocara.
  2. Implementar un orquestador híbrido con plugins.
  3. Cancelar G57 formalmente y reafirmar el rol de sustrato de memoria persistente.
- **Decisión:** Cancelar G57. Evocara permanece estrictamente como una capa de memoria estructurada y retrieval determinista.
- **Consecuencias:** Se eliminan riesgos de divergencia de alcance y se mantiene la neutralidad respecto a las herramientas de desarrollo.

---

#### ADR-EVO-02: Descomposición Modular Incremental de la Fachada `StorageEngine`
- **Estado:** `ACCEPTED`.
- **Contexto:** `StorageEngine` superaba los 2.500 líneas en un único archivo monolítico, acoplando persistencia, tareas, resolución de conflictos, TMS, federación y auditoría de políticas.
- **Problema:** Alto riesgo de regresión al modificar funcionalidades simples; dificultad para testear componentes aislados.
- **Alternativas Consideradas:**
  1. Reescritura total ("Big Bang").
  2. Descomposición incremental mediante delegación de fachada a subsistemas especializados en `src/storage/subsystems/`.
- **Decisión:** Adoptar descomposición incremental conservando la interfaz pública de `StorageEngine` para evitar romper clientes existentes.
- **Consecuencias:** En las fases R6 y R7 se extrajeron exitosamente `KnowledgeTMSSubsystem`, `WorkstreamTaskSubsystem` y `FederationSubsystem`, reduciendo la complejidad del núcleo sin romper ningún contrato público.

---

#### ADR-EVO-03: Adopción de `MiniSearch` en Reemplazo de BM25 Casero
- **Estado:** `ACCEPTED`.
- **Contexto:** Evocara utilizaba una implementación artesanal de BM25 que carecía de optimizaciones de prefijos, tolerancia a errores léxicos y estructuras de búsqueda eficientes.
- **Problema:** Desarrollar y mantener un motor léxico completo requiere un esfuerzo desproporcionado que no aporta valor diferencial frente a librerías maduras.
- **Alternativas Consideradas:**
  1. Reescribir el motor casero desde cero.
  2. Adoptar una dependencia nativa C++ (e.g. SQLite FTS5 como requerimiento obligatorio).
  3. Adoptar `MiniSearch` (licencia MIT, TypeScript puro, 0 dependencias nativas, indexación en memoria veloz).
- **Decisión:** Adoptar `MiniSearch` como indexador léxico predeterminado (`src/storage/retrieval/minisearch-adapter.ts`).
- **Consecuencias:** Aumento drástico de rendimiento y precisión de búsqueda manteniendo portabilidad multiplataforma total y empaquetado hermético.

---

#### ADR-EVO-04: Perfilado Curado por Defecto del Servidor MCP (8 Tools)
- **Estado:** `ACCEPTED`.
- **Contexto:** El servidor MCP exponía más de 29 herramientas, la mayoría de bajo nivel (inspección de locks, votación de consensos internos, etc.), lo cual saturaba el contexto de los modelos LLM.
- **Problema:** Los LLMs consumían tokens excesivos leyendo descripciones de herramientas innecesarias y seleccionaban herramientas internas erróneas.
- **Alternativas Consideradas:**
  1. Mantener las 29 herramientas obligatorias.
  2. Eliminar 21 herramientas rompiendo compatibilidad regresiva.
  3. Ofrecer perfilado dual: Perfil Curado por defecto (8 herramientas esenciales para el flujo cognitivo) y perfil de compatibilidad bajo demanda.
- **Decisión:** Adoptar el perfil curado de 8 herramientas (`evocara_*`), conservando la compatibilidad con las 29 herramientas mediante flag/configuración.
- **Consecuencias:** Reducción del 70 % en la carga de contexto de herramientas MCP para los agentes consumidores.

---

#### ADR-EVO-05: Persistencia Predeterminada JSON con SQLite Local Opcional
- **Estado:** `ACCEPTED`.
- **Contexto:** Los desarrolladores valoran la inspección humana directa y el versionado Git de los archivos de memoria (`.json`), pero proyectos de gran escala requieren consultas relacionales y concurrencia transaccional.
- **Problema:** Forzar SQLite como único backend dificulta la inspección rápida; forzar JSON limita la escala.
- **Decisión:** Mantener JSON estructurado como almacenamiento predeterminado local-first. Proporcionar un adaptador opt-in basado en `node:sqlite` nativo (`src/storage/adapters/node-sqlite-adapter.ts`), sin dependencias de red ni binarios externos.
- **Consecuencias:** Cobertura de ambos casos de uso sin imponer sobrecarga a usuarios estándar.

---

#### ADR-EVO-12: Aislamiento Interno de Federación mediante Carga Diferida (Lazy)
- **Estado:** `ACCEPTED` (Sustituye a ADR-EVO-06).
- **Contexto:** Los módulos federados (`federated-consensus.ts`, `federated-agent-orchestrator.ts`, etc.) representan una complejidad elevada que no se utiliza en el 95 % de los despliegues monorepo/locales.
- **Decisión:** Encapsular toda la lógica federada dentro de `FederationSubsystem`, instanciándola únicamente bajo demanda mediante lazy loading si el usuario habilita explícitamente la federación.
- **Consecuencias:** Cero penalización en el arranque y tiempo de importación de Evocara para el flujo local estándar.

---

#### ADR-EVO-13: Certificación v1.0 LTS, Congelación de Contratos y Release Candidate
- **Estado:** `ACCEPTED`.
- **Contexto:** Tras culminar las fases R1 a R8, era imperativo congelar la API pública y emitir una versión con garantías de soporte a largo plazo.
- **Decisión:** Certificar `1.0.0` como versión LTS. Congelar los 10 subpath exports en `package.json` y garantizar compatibilidad retroactiva con los alias `openmemory_*`.
- **Consecuencias:** Estabilidad absoluta para el ecosistema de consumidores externos.

---

#### ADR-EVO-14: Desincorporación Definitiva de Subsistemas Federados y de Consenso
- **Estado:** `IMPLEMENTED_AND_VERIFIED` (Ejecutado y verificado en Work Order `WO-EVO-21`, 2026-11-09).
- **Contexto:** Durante G50–G56 se añadieron 16 gestores federados (6.628 LOC en `domains/` + invocadores en `mcp.ts`, `cli.ts` y `storage.ts`, totalizando 15.300+ LOC) que implementan orquestación multiagente, blockchains locales de políticas (`policy-lineage-ledger.ts`) y consensos Ed25519. Aunque aislados por ADR-EVO-12 con carga diferida, al acceder a cualquiera de ellos se generaban 24 archivos de estado en `.openmemory/` que contaminaban el workspace.
- **Problema:** Violaba el principio fundacional de Evocara (capa de memoria local, no un orquestador ni red federada). Incrementaba la superficie de mantenimiento sin beneficio para los agentes de desarrollo.
- **Decisión:** Desincorporar definitivamente del runtime los 16 gestores federados, archivando su código histórico en `archive/federated-domains/`. Podar de `src/storage.ts` las propiedades y métodos proxy asociados; sustituir comandos CLI federados y llamadas MCP correspondientes por respuestas descriptivas de desincorporación controlada.
- **Consecuencias:** Reducción sustancial del tamaño y complejidad del runtime en `src/`, preservación histórica íntegra en `archive/` sin impacto sobre consumidores de memoria, compilación TypeScript limpia (`npx tsc --noEmit` PASS) y verificación de empaquetado CI al 100%.

---

#### ADR-EVO-15: Unificación de Estado Canónico y Desmantelamiento de `StageEngine`
- **Estado:** `IMPLEMENTED_AND_VERIFIED` (Ejecutado y verificado en Work Order `WO-EVO-21`, 2026-11-09).
- **Contexto:** `StageEngine` (`src/stage-engine.ts`, 709 LOC) gobernaba una cascada de 12 fases para OpenCode y persistía en `.openmemory/stage-state.json`. `StorageEngine` persistía en `.openmemory/project-state.json`. Ambos persistían `activeGoal`, `tasks`, `currentPhase`, `roadmap` e `history`.
- **Problema:** Duplicación de estado y condición de carrera en disco por dos instancias independientes de `StorageEngine` corriendo en runtime.
- **Decisión:** Establecer `.openmemory/project-state.json` como la Única Fuente de Verdad (SSOT). Modificar el constructor de `StageEngine` para recibir la instancia activa de `StorageEngine` por inyección de dependencias (eliminando la instanciación redundante). Unificar toda lectura y escritura de fases en `storage.saveCanonicalState(state)` y purgar físicamente cualquier archivo residual `stage-state.json`. Adaptar `BackupManager` y `restoreBackup` para migrar e ignorar `stage-state.json`.
- **Consecuencias:** Cero discrepancias entre estados, eliminación de inicializaciones duplicadas en memoria y compatibilidad total demostrada en la suite `tests/state-unification.test.ts` (7/7 PASS).

---

#### ADR-EVO-16: Formalización del Catálogo MCP Curado, Guardián en Runtime y Política de Compatibilidad
- **Estado Formal:** `ACCEPTED` (Ratificado formalmente por el responsable del proyecto el 2026-11-12 en WO-EVO-30).
- **Alcance y Justificación:** Aprobada la formalización del catálogo MCP curado de exactamente 8 operaciones (`status`, `query_knowledge`, `record_knowledge`, `get_adr`, `save_adr`, `get_handoff`, `update_handoff`, `analyze_knowledge_tms`), el guardián de autorización estricto en runtime (`GAP-SEC-01`), la política de prefijos documentada (`openmemory_`, `evocara_`, `dual`) y el auto-enrollment transparente de sesiones.
- **Relación con Decisiones Previas:** Complementa directamente a `ADR-EVO-04` (Perfilado Curado de 8 herramientas por defecto). Mientras ADR-EVO-04 regulaba el anuncio de herramientas en `ListTools`, ADR-EVO-16 extiende el control hacia la ejecución en `CallTool` (guardián en runtime `GAP-SEC-01`), normaliza prefijos (`openmemory_`, `evocara_`, `dual`) y define la política de compatibilidad.
- **Contexto y Problema:** Anteriormente, `CallToolRequestSchema` carecía de validación de perfil en ejecución, permitiendo a clientes invocar herramientas internas no anunciadas y saturar la ventana de contexto de los modelos LLM o acoplarse a contratos no estabilizados.
- **Decisión Normativa v1.0.0 LTS:**
  1. Formalizar las **8 herramientas curadas canónicas**: `status`, `query_knowledge`, `record_knowledge`, `get_adr`, `save_adr`, `get_handoff`, `update_handoff` y `analyze_knowledge_tms`.
  2. Implementar guardián de autorización estricto en runtime (`getEffectiveTools`): cualquier invocación no autorizada bajo el perfil activo se rechaza fail-closed (`403 Forbidden`).
  3. Soporte determinista de prefijos (`openmemory` por defecto, `evocara`, y `dual`), con normalización interna unificada sin duplicar código de negocio.
  4. Auto-enrollment transparente de sesiones en mutaciones curadas (`record_knowledge`, `save_adr`, `update_handoff`) para permitir el uso seguro por parte de clientes MCP de caja negra.
  5. Desincorporación formal (`RETIRED`) de herramientas federadas históricas (consenso, ledger, workflow DAG) del runtime de producción.
- **Consecuencias y Compatibilidad:** Reducción verificada de la ventana de contexto a 8 herramientas curadas por defecto, rechazo fail-closed en `CallToolRequestSchema` de herramientas y prefijos no autorizados (sin mutaciones en disco ante rechazo, verificado en `tests/mcp-security.test.ts` y `tests/adr-16-17-compliance.test.ts`), y compatibilidad SemVer 1.x para los 4 entornos de agentes verificados.
- **Contrato Normativo Asociado:** Formalizado en `Workflow/09_PUBLIC_CONTRACTS_V1.md`.
- **Registro de Ratificación Humana:** Aprobado por el responsable del proyecto el 2026-11-12 (WO-EVO-30). Ratificación formal reconfirmada expresamente por el responsable humano del proyecto el **2026-12-23 (AE-005, posterior a AE-004)**; cumplimiento verificado por `tests/adr-16-17-compliance.test.ts` y `tests/mcp-security.test.ts`.

---

#### ADR-EVO-17: Racionalización de Persistencia, Estabilización de Fachada `StorageEngine` y Congelación de Contratos v1.0.0
- **Estado Formal:** `ACCEPTED` (Ratificado formalmente por el responsable del proyecto el 2026-11-12 en WO-EVO-30).
- **Alcance y Justificación:** Aprobada la congelación de la fachada pública `StorageEngine` y los 10 subpath exports durante v1.0.0 LTS para no romper compatibilidad SemVer 1.x con integraciones existentes, reconociendo la delegación interna como deuda técnica tolerable y difiriendo formalmente cualquier cambio estructural destructivo a la versión mayor `v2.0.0`.
- **Relación con Decisiones Previas:** Es la continuación y estabilización de `ADR-EVO-02` (Descomposición Modular Incremental de `StorageEngine`). ADR-EVO-02 estableció el principio de extraer la lógica interna hacia subsistemas (`src/storage/subsystems/`) preservando la API pública de la fachada para no romper clientes.
- **Contexto y Problema:** Auditorías históricas reportaron 261 métodos públicos y 104 métodos inline en `StorageEngine`. Se propuso inicialmente reducir drásticamente el número de métodos antes del release.
- **Evaluación Arquitectónica (WO-EVO-25):**
  1. En WO-EVO-21 se retiraron físicamente más de 3.000 LOC de código federado de `StorageEngine` (archivadas en `archive/federated-domains/`).
  2. En WO-EVO-22 se integró `MiniSearch` universal en persistencia JSON, eliminando el escaneo O(N) y las listas fijas de proyectos.
  3. En WO-EVO-23 y WO-EVO-24 se verificaron los 10 subpath exports públicos y la estabilidad multiconsumidor (155 checks PASS).
  4. La presencia de métodos públicos de conveniencia y delegación en `StorageEngine` representa una **deuda técnica de elegancia interna aceptada**, pero **NO constituye un defecto que comprometa la estabilidad, seguridad ni interoperabilidad**.
  5. Una eliminación masiva de métodos públicos en este punto rompería la compatibilidad hacia atrás con plugins de OpenCode y contratos de integración existentes.
- **Decisión Normativa v1.0.0 LTS:**
  1. Congelar la API pública de `StorageEngine` y los 10 subpath exports para v1.0.0 LTS, garantizando estabilidad contractual SemVer 1.x.
  2. Ratificar las extracciones ya completadas (`KnowledgeTMSSubsystem`, `WorkstreamTaskSubsystem`, `SessionRegistry`, `ADRGovernanceSubsystem`, `PersistenceEngine`, `PathSecurity`).
  3. Diferir formalmente cualquier reducción destructiva de firmas públicas hacia la versión mayor `v2.0.0` (`DEFERRED_POST_V1`).
- **Consecuencias:** Estabilidad garantizada para usuarios y harnesses, cero regresiones de integración y una frontera clara entre deuda técnica aceptada y estabilidad operativa.
- **Contrato Normativo Asociado:** Formalizado en `Workflow/09_PUBLIC_CONTRACTS_V1.md`.
- **Registro de Ratificación Humana:** Aprobado por el responsable del proyecto el 2026-11-12 (WO-EVO-30). Ratificación formal reconfirmada expresamente por el responsable humano del proyecto el **2026-12-23 (AE-005, posterior a AE-004)**; cumplimiento verificado por `tests/adr-16-17-compliance.test.ts` y `tests/mcp-security.test.ts`.

---

#### ADR-EVO-18: Adopción del Patrón `write-file-atomic` en Persistencia JSON
- **Estado:** `IMPLEMENTED_AND_VERIFIED` (Ejecutado y Verificado en WO-EVO-18).
- **Contexto:** En sistemas Windows, indexadores y antivirus generan bloqueos transitorios (`EBUSY`/`EPERM`) en escrituras sobre archivos JSON.
- **Problema:** Fallos esporádicos en sesiones de alta intensidad concurrente si los adaptadores usan escrituras directas.
- **Decisión:** Implementar la función robusta `robustAtomicWriteFileSync` en `src/storage/core/persistence-engine.ts` e inyectarla en `JsonFileStorageAdapter.atomicWrite`, proveyendo `fsyncSync`, bucle de 25 reintentos con `Atomics.wait(15)` y limpieza garantizada de temporales. Se descartó la incorporación de la dependencia externa `write-file-atomic` al demostrarse que el motor nativo de Evocara resuelve el 100% de los requisitos.
- **Consecuencias:** Resiliencia completa y robustez enterprise en entornos Windows, verificada con 7/7 tests empíricos PASS y 0 dependencias añadidas.

---

#### ADR-EVO-19: Validación Multiconsumidor Estándar e Interoperabilidad Homogénea
- **Estado:** `IMPLEMENTED_AND_VERIFIED` (Ejecutado y Verificado en Work Order `WO-EVO-23`, Fase 6).
- **Contexto:** Evocara fue concebida como capa de memoria persistente independiente de cualquier agente particular. Existían adaptadores para OpenCode, Claude Code, Cline y Antigravity, pero faltaba una validación empírica unificada de interoperabilidad y continuidad de memoria cruzada entre ellos.
- **Problema:** Riesgo de fragmentación funcional donde clientes no-OpenCode sufrieran diferencias de contratos o fallos de autorización por requerir herramientas no curadas.
- **Decisión:** Establecer una suite contractual y funcional multiconsumidor (`tests/multi-consumer-integration.test.ts` y `tests/memory-continuity-scenarios.test.ts`) que evalúe a los 4 adaptadores y a clientes MCP estándar sobre STDIO e InMemoryTransport. Implementar auto-registro transparente de sesiones no enrolladas en herramientas de mutación curada (`openmemory_record_knowledge`, `openmemory_save_adr`, `openmemory_update_handoff`) para permitir el consumo inmediato y seguro de clientes estándar sin requerir llamadas fuera del perfil curado.
- **Consecuencias:** Interoperabilidad 100% homogénea demostrada en tests empíricos; transferencia íntegra de conocimiento, procedencia y handoffs entre OpenCode y Claude Code; cero fuga cross-project; latencia sub-20ms.

---

#### ADR-EVO-20: Certificación Determinista de Empaquetado LTS v1.0.0 y Política de Publicación Humana
- **Estado:** `IMPLEMENTED_AND_VERIFIED` (Ejecutado y Verificado en Work Order `WO-EVO-23`, Fase 6).
- **Contexto:** El tarball histórico `.work/artifacts/evocara-1.0.0.tgz` (621.349 bytes, 7/11/2026) contenía código de dominios federados posteriormente podados en WO-EVO-21 y WO-EVO-22.
- **Problema:** Necesidad de garantizar que el candidato distribuible v1.0.0 LTS sea hermético, reproducible, libre de dependencias de desarrollo y que instale sin errores en un sandbox externo sin repositorio, sin ejecutar publicaciones destructivas ni alterar el índice Git del usuario.
- **Decisión:** Catalogar formalmente el tarball histórico como `RELEASE_ARTIFACT_STALE`. Generar y certificar deterministamente el candidato limpio (`evocara-1.0.0.tgz`, 581.116 bytes, SHA-256 `1fd6e00b9b70cc37c59ff91e00c8f2e3acede39e70183ba4b18fc0723ed86452`) en sandbox temporal (`tests/lts-clean-packaging.test.ts`), verificando los 10 subpath exports públicos (`tests/subpath-contracts.test.ts`). Declarar el producto en estado `READY_FOR_HUMAN_RELEASE_AUTHORIZATION`, reservando la publicación en npm y GitHub Releases exclusivamente a la decisión humana.
- **Consecuencias:** Garantía absoluta de reproducibilidad y hermeticidad para despliegues productivos. Cero operaciones destructivas en Git (no commits, no resets, no push, no publish).

