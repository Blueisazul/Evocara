import { Migration, AppliedMigration } from "./migration-types";
import { initialSchemaMigration } from "./001-initial-schema";

export class MigrationManager {
  private migrations: Migration[] = [initialSchemaMigration];

  constructor(customMigrations?: Migration[]) {
    if (customMigrations && customMigrations.length > 0) {
      this.migrations = customMigrations;
    }
  }

  public registerMigration(migration: Migration): void {
    if (this.migrations.some(m => m.version === migration.version)) {
      throw new Error(`Migration version ${migration.version} is already registered.`);
    }
    this.migrations.push(migration);
    this.migrations.sort((a, b) => a.version - b.version);
  }

  public getRegisteredMigrations(): Migration[] {
    return [...this.migrations];
  }

  public ensureMigrationsTable(db: any): void {
    db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL,
        checksum TEXT NOT NULL
      );
    `);
  }

  public getAppliedMigrations(db: any): AppliedMigration[] {
    this.ensureMigrationsTable(db);
    const stmt = db.prepare(`SELECT version, name, applied_at, checksum FROM schema_migrations ORDER BY version ASC;`);
    const rows = stmt.all();
    return rows.map((r: any) => ({
      version: Number(r.version),
      name: String(r.name),
      applied_at: String(r.applied_at),
      checksum: String(r.checksum),
    }));
  }

  public runMigrations(db: any): { applied: number; currentVersion: number } {
    this.ensureMigrationsTable(db);
    const applied = this.getAppliedMigrations(db);
    const appliedMap = new Map<number, AppliedMigration>();
    for (const a of applied) {
      appliedMap.set(a.version, a);
    }

    let newlyAppliedCount = 0;
    const sorted = [...this.migrations].sort((a, b) => a.version - b.version);

    for (const migration of sorted) {
      const existing = appliedMap.get(migration.version);
      if (existing) {
        if (existing.checksum !== migration.checksum) {
          throw new Error(
            `Migration checksum mismatch for version ${migration.version} (${migration.name}). Expected: ${migration.checksum}, Applied: ${existing.checksum}`
          );
        }
        continue;
      }

      // Apply new migration in transaction
      db.exec("BEGIN IMMEDIATE TRANSACTION;");
      try {
        migration.up(db);
        const insertStmt = db.prepare(`
          INSERT INTO schema_migrations (version, name, applied_at, checksum)
          VALUES (?, ?, ?, ?)
        `);
        insertStmt.run(
          migration.version,
          migration.name,
          new Date().toISOString(),
          migration.checksum
        );
        db.exec("COMMIT;");
        newlyAppliedCount++;
      } catch (err: any) {
        try {
          db.exec("ROLLBACK;");
        } catch (_) {}
        throw new Error(
          `Failed to apply migration ${migration.version} (${migration.name}): ${err.message}`
        );
      }
    }

    const latestApplied = this.getAppliedMigrations(db);
    const currentVersion = latestApplied.length > 0 ? latestApplied[latestApplied.length - 1].version : 0;

    return {
      applied: newlyAppliedCount,
      currentVersion,
    };
  }
}

