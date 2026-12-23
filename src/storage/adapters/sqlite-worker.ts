import { parentPort } from "worker_threads";

let db: any = null;

if (!parentPort) {
  throw new Error("sqlite-worker must be run inside a Worker thread.");
}

parentPort.on("message", (msg: any) => {
  if (!msg || !msg.id) return;
  const { id, type } = msg;

  try {
    switch (type) {
      case "init": {
        const { dbPath, synchronous = "NORMAL", busyTimeoutMs = 5000 } = msg;
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { DatabaseSync } = require("node:sqlite");
        db = new DatabaseSync(dbPath);
        db.exec(`
          PRAGMA journal_mode = WAL;
          PRAGMA synchronous = ${synchronous};
          PRAGMA busy_timeout = ${busyTimeoutMs};
          PRAGMA foreign_keys = ON;
        `);
        parentPort!.postMessage({ id, success: true });
        break;
      }

      case "exec": {
        if (!db) throw new Error("Database not initialized in worker");
        db.exec(msg.sql);
        parentPort!.postMessage({ id, success: true });
        break;
      }

      case "run": {
        if (!db) throw new Error("Database not initialized in worker");
        const stmt = db.prepare(msg.sql);
        const result = stmt.run(...(msg.params || []));
        parentPort!.postMessage({
          id,
          success: true,
          result: {
            changes: result.changes,
            lastInsertRowid: result.lastInsertRowid ? String(result.lastInsertRowid) : undefined,
          },
        });
        break;
      }

      case "get": {
        if (!db) throw new Error("Database not initialized in worker");
        const stmt = db.prepare(msg.sql);
        const row = stmt.get(...(msg.params || []));
        parentPort!.postMessage({ id, success: true, result: row || null });
        break;
      }

      case "all": {
        if (!db) throw new Error("Database not initialized in worker");
        const stmt = db.prepare(msg.sql);
        const rows = stmt.all(...(msg.params || []));
        parentPort!.postMessage({ id, success: true, result: rows || [] });
        break;
      }

      case "transaction": {
        if (!db) throw new Error("Database not initialized in worker");
        const { statements } = msg; // Array of { sql, params, type?: 'run' | 'exec' }
        db.exec("BEGIN IMMEDIATE TRANSACTION;");
        try {
          const results: any[] = [];
          for (const s of statements) {
            if (s.params && s.params.length > 0) {
              const stmt = db.prepare(s.sql);
              results.push(stmt.run(...s.params));
            } else {
              db.exec(s.sql);
              results.push({ changes: 0 });
            }
          }
          db.exec("COMMIT;");
          parentPort!.postMessage({ id, success: true, result: results });
        } catch (txErr: any) {
          try {
            db.exec("ROLLBACK;");
          } catch (_) {}
          throw txErr;
        }
        break;
      }

      case "close": {
        if (db) {
          try {
            db.close();
          } finally {
            db = null;
          }
        }
        parentPort!.postMessage({ id, success: true });
        break;
      }

      default:
        throw new Error(`Unknown message type: ${type}`);
    }
  } catch (err: any) {
    parentPort!.postMessage({
      id,
      success: false,
      error: err.message,
      code: err.code || "ERR_SQLITE_WORKER",
    });
  }
});

