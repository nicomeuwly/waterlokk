import * as SQLite from 'expo-sqlite';

const DB_NAME = 'waterlokk.db';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync(DB_NAME);
  await migrate(_db);
  return _db;
}

const MIGRATIONS: Array<(db: SQLite.SQLiteDatabase) => Promise<void>> = [
  async (db) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS water_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount_ml INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        source TEXT NOT NULL CHECK(source IN ('manual', 'unlock'))
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  },
];

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL);`
  );

  const row = await db.getFirstAsync<{ version: number }>(
    'SELECT version FROM schema_version LIMIT 1'
  );
  let current = row?.version ?? 0;

  for (let i = current; i < MIGRATIONS.length; i++) {
    await MIGRATIONS[i]!(db);
    current = i + 1;
    if (row) {
      await db.runAsync('UPDATE schema_version SET version = ?', current);
    } else {
      await db.runAsync('INSERT INTO schema_version (version) VALUES (?)', current);
    }
  }
}
