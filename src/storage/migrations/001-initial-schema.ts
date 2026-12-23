import { Migration } from "./migration-types";

export const initialSchemaMigration: Migration = {
  version: 1,
  name: "001_initial_schema",
  checksum: "a1f89c02d4e76839b25e64817a599b503023e104f2c00a6e87901cb00194e82f",
  up: (db: any) => {
    // 1. Control de migraciones
    db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL,
        checksum TEXT NOT NULL
      );
    `);

    // 2. Dominio Researches
    db.exec(`
      CREATE TABLE IF NOT EXISTS researches (
        id TEXT PRIMARY KEY,
        schema_version INTEGER NOT NULL DEFAULT 1,
        topic TEXT NOT NULL,
        category TEXT NOT NULL,
        summary TEXT,
        status TEXT NOT NULL,
        session_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_researches_cat ON researches (category);
      CREATE INDEX IF NOT EXISTS idx_researches_updated ON researches (updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_researches_session ON researches (session_id);
      CREATE INDEX IF NOT EXISTS idx_researches_agent ON researches (agent_id);
    `);

    // 3. Dominio Knowledge Items & Relations
    db.exec(`
      CREATE TABLE IF NOT EXISTS knowledge_items (
        id TEXT PRIMARY KEY,
        research_id TEXT,
        type TEXT,
        classification TEXT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        lifecycle_state TEXT,
        valid_from TEXT,
        valid_until TEXT,
        recorded_at TEXT,
        created_at TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        FOREIGN KEY (research_id) REFERENCES researches(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ki_research ON knowledge_items (research_id);
      CREATE INDEX IF NOT EXISTS idx_ki_type ON knowledge_items (type);
      CREATE INDEX IF NOT EXISTS idx_ki_class ON knowledge_items (classification);
      CREATE INDEX IF NOT EXISTS idx_ki_lifecycle ON knowledge_items (lifecycle_state);

      CREATE TABLE IF NOT EXISTS knowledge_relations (
        id TEXT PRIMARY KEY,
        relation_type TEXT NOT NULL,
        source_id TEXT NOT NULL,
        target_id TEXT NOT NULL,
        target_research_id TEXT,
        rationale TEXT,
        created_at TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_kr_source ON knowledge_relations (source_id);
      CREATE INDEX IF NOT EXISTS idx_kr_target ON knowledge_relations (target_id);
    `);

    // 4. Dominio ADR Core & Gobernanza
    db.exec(`
      CREATE TABLE IF NOT EXISTS adrs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL,
        date TEXT NOT NULL,
        context TEXT NOT NULL,
        decision TEXT NOT NULL,
        consequences TEXT,
        proposed_by_agent_id TEXT,
        session_id TEXT,
        raw_markdown TEXT,
        payload_json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_adrs_status ON adrs (status);

      CREATE TABLE IF NOT EXISTS adr_votes (
        id TEXT PRIMARY KEY,
        adr_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        session_id TEXT,
        decision TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        rationale TEXT,
        FOREIGN KEY (adr_id) REFERENCES adrs(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_adr_votes_adr ON adr_votes (adr_id);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_adr_votes_unique ON adr_votes (adr_id, agent_id);
    `);

    // 5. Dominio Sesiones y Tareas
    db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        agent_id TEXT NOT NULL,
        status TEXT NOT NULL,
        started_at TEXT NOT NULL,
        last_active_at TEXT NOT NULL,
        completed_at TEXT,
        payload_json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions (status);
      CREATE INDEX IF NOT EXISTS idx_sessions_agent ON sessions (agent_id);

      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        session_id TEXT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL,
        created_agent_id TEXT NOT NULL,
        assigned_agent_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS idx_tasks_session ON tasks (session_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks (status);
    `);

    // 6. Auditoría de Eventos y Metadatos (KV)
    db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        agent_id TEXT,
        session_id TEXT,
        timestamp TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_events_type_time ON events (event_type, timestamp DESC);

      CREATE TABLE IF NOT EXISTS metadata_store (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  },
  down: (db: any) => {
    db.exec(`
      DROP TABLE IF EXISTS metadata_store;
      DROP TABLE IF EXISTS events;
      DROP TABLE IF EXISTS tasks;
      DROP TABLE IF EXISTS sessions;
      DROP TABLE IF EXISTS adr_votes;
      DROP TABLE IF EXISTS adrs;
      DROP TABLE IF EXISTS knowledge_relations;
      DROP TABLE IF EXISTS knowledge_items;
      DROP TABLE IF EXISTS researches;
      DROP TABLE IF EXISTS schema_migrations;
    `);
  }
};
