import type { WaterEntry } from '@/core/types';
import { getDb } from './db';

export async function addEntry(amount_ml: number, source: 'manual' | 'unlock'): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO water_entries (amount_ml, source) VALUES (?, ?)',
    amount_ml,
    source
  );
}

export async function getTodayEntries(): Promise<WaterEntry[]> {
  const db = await getDb();
  return db.getAllAsync<WaterEntry>(
    `SELECT * FROM water_entries WHERE date(created_at) = date('now') ORDER BY created_at ASC`
  );
}

export async function getTodayTotal(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount_ml), 0) as total FROM water_entries WHERE date(created_at) = date('now')`
  );
  return row?.total ?? 0;
}

export async function getEntriesByDate(date: string): Promise<WaterEntry[]> {
  const db = await getDb();
  return db.getAllAsync<WaterEntry>(
    `SELECT * FROM water_entries WHERE date(created_at) = ? ORDER BY created_at ASC`,
    date
  );
}

export async function getWeekStats(): Promise<Array<{ date: string; total: number }>> {
  const db = await getDb();
  return db.getAllAsync<{ date: string; total: number }>(
    `SELECT date(created_at) as date, SUM(amount_ml) as total
     FROM water_entries
     WHERE created_at >= datetime('now', '-6 days')
     GROUP BY date(created_at)
     ORDER BY date ASC`
  );
}

export async function deleteEntry(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM water_entries WHERE id = ?', id);
}

export async function deleteAllEntries(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM water_entries');
}
