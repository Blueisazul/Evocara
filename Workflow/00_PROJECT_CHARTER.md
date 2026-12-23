# Project Charter — Evocara
## Carta Fundacional, Principios y Límites del Producto

---

### 1. Identidad de Evocara

**Evocara** es una capa de memoria persistente, local-first y determinista diseñada para agentes de inteligencia artificial y entornos de desarrollo interactivo.

Evocara **no es**:
- Un agente autónomo de programación.
- Un segundo orquestador de flujos de trabajo.
- Una plataforma general de gobernanza o gestión multiagente.
- Un sustituto del desarrollador ni del agente que lidera la sesión.

Evocara **es**:
- La memoria a largo plazo que permite a los agentes recordar decisiones arquitectónicas, lecciones aprendidas, dependencias de tareas, estados de sesión y conocimiento validado a lo largo del tiempo, sin depender de servicios en la nube ni perder contexto entre reinicios.

---

### 2. Problema que Resuelve

Los agentes de desarrollo modernos sufren de **amnesia de sesión**:
1. **Pérdida de contexto entre sesiones:** Al reiniciar la ventana de contexto, el agente olvida acuerdos previos, decisiones de diseño tomadas y errores ya corregidos.
2. **Sobrecarga de contexto:** Inyectar historiales conversacionales extensos satura la ventana de atención del LLM y eleva los costes de tokens.
3. **Alucinación y contradicción:** Sin una base estructurada y determinista, el agente reintroduce dependencias descartadas o contradice decisiones anteriores.
4. **Dependencia de la nube y costes continuos:** Las soluciones comerciales de memoria centralizada exigen suscripciones, APIs remotas obligatorias, telemetría propietaria y transmisión de código sensible.

Evocara resuelve esto proporcionando un sustrato local, rápido, estructurado y sin dependencias externas obligatorias para almacenar, indexar y recuperar conocimiento relevante según la tarea activa.

---

### 3. Objetivos del Producto

- **Persistencia Confiable:** Garantizar almacenamiento durable, transaccional y recuperable ante fallos del sistema o bloqueos del proceso.
- **Recuperación Determinista:** Priorizar algoritmos de búsqueda transparentes, reproducibles y locales (BM25 / MiniSearch y SQLite FTS5) frente a vectores no deterministas y de caja negra.
- **Interoperabilidad Universal:** Conectividad mediante el protocolo estándar MCP (Model Context Protocol) y adaptadores ligeros para herramientas líderes (Claude Code, Cline, Cursor, OpenCode, Antigravity).
- **Procedencia y Ciclo de Vida:** Registrar cuándo, quién y por qué se creó cada pieza de conocimiento, con soporte para obsolescencia, supersedencia y resolución de contradicciones.
- **Coste Cero de Infraestructura:** Operación completamente funcional en la máquina del desarrollador, sin bases de datos remotas ni servicios de pago.

---

### 4. Usuarios y Consumidores

1. **Agentes de Desarrollo:** Modelos de lenguaje que interactúan con código fuente mediante MCP o CLI.
2. **Desarrolladores Humanos:** Programadores que inspeccionan, auditan y guían la evolución arquitectónica del proyecto.
3. **Herramientas y Extensiones:** IDEs, plugins de terminal y frameworks de automatización local.

---

### 5. Principios No Negociables (Core Tenets)

1. **Local-First por Defecto:** Toda la funcionalidad esencial opera localmente. La red no es un requisito de runtime.
2. **Persistencia JSON por Defecto con SQLite Opt-in:** Archivos legibles por humanos (`.json`) para simplicidad y control de versiones; base de datos relacional (`node:sqlite`) optativa para alta concurrencia o grandes volúmenes.
3. **Determinismo sobre Magia:** La recuperación semántica y léxica debe ofrecer resultados estables y auditables.
4. **Trazabilidad Criptográfica y Procedencia:** Todo artefacto, decisión y cambio de esquema debe contar con procedencia verificable.
5. **Autonomía Operativa y Filosofía OSS:** Dependencias estrictamente Open Source. Rechazo de servicios comerciales o APIs propietarias obligatorias.
6. **Simplicidad y Límites Estrictos de Alcance:** Evitar la tentación de orquestar flujos, compilar código o tomar el control del ciclo de vida del agente.

---

### 6. Límites Explícitos del Producto (Scope Boundaries)

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PERÍMETRO DE EVOCARA                            │
│                                                                        │
│   [ DENTRO DEL NÚCLEO ]                 [ FUERA DEL NÚCLEO ]           │
│   • Almacenamiento local (JSON/SQLite)  • Ejecución o compilación      │
│   • Índice léxico y recuperación BM25   • Agentes autónomos / loops    │
│   • Ciclo de vida (TMS, ADRs, tareas)   • Orquestación multiagente     │
│   • Servidor MCP curado (8 tools)       • Almacenamiento en la nube    │
│   • Adaptadores multicliente            • Modelos de embeddings remotos│
│   • CLI dual (evocara / openmemory)     • Servicios SaaS propietarios  │
│   • Exportación de Context Packs        • Plataformas de mensajería    │
└────────────────────────────────────────────────────────────────────────┘
```

- **Pertenece al Núcleo:** Persistencia de memoria, búsqueda local, gestión de ADRs, registro de sesiones, grafo de tareas asociadas a memoria, contratos de adaptadores.
- **Queda Fuera del Núcleo:** Cualquier mecanismo de control de agentes (como bucles de razonamiento ReAct autónomos), servicios de telemetría comercial obligatorios, y sincronización remota no autorizada.

