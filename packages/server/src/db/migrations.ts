import { getDb, SCHEMA } from './schema.js';

export function runMigrations(): void {
  const db = getDb();

  // Run the schema creation (all IF NOT EXISTS, safe to re-run)
  db.exec(SCHEMA);

  // Track schema version for future migrations
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const currentVersion = db.prepare(
    'SELECT MAX(version) as version FROM schema_version'
  ).get() as { version: number | null } | undefined;

  const version = currentVersion?.version ?? 0;

  const migrations: Array<{ version: number; sql: string }> = [
    // Future migrations go here
    // { version: 1, sql: 'ALTER TABLE devices ADD COLUMN icon TEXT DEFAULT ""' },
  ];

  const pending = migrations.filter(m => m.version > version);

  if (pending.length > 0) {
    const applyMigration = db.transaction(() => {
      for (const migration of pending) {
        db.exec(migration.sql);
        db.prepare('INSERT INTO schema_version (version) VALUES (?)').run(migration.version);
        console.log(`[db] Applied migration v${migration.version}`);
      }
    });
    applyMigration();
  }

  console.log(`[db] Schema ready (v${version + pending.length})`);
}
