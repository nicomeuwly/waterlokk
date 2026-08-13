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

// created_at is stored UTC (SQLite's datetime('now')), but a "day" here is the
// user's calendar day: the wake/sleep window, the goal and the streak are all
// local. 'localtime' converts before grouping, so water drunk at 00:30 in
// Paris counts toward that morning and not the day before.
export async function getTodayEntries(): Promise<WaterEntry[]> {
  const db = await getDb();
  return db.getAllAsync<WaterEntry>(
    `SELECT * FROM water_entries
     WHERE date(created_at, 'localtime') = date('now', 'localtime')
     ORDER BY created_at ASC`
  );
}

export async function getTodayTotal(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount_ml), 0) as total FROM water_entries
     WHERE date(created_at, 'localtime') = date('now', 'localtime')`
  );
  return row?.total ?? 0;
}

export async function getEntriesByDate(date: string): Promise<WaterEntry[]> {
  const db = await getDb();
  return db.getAllAsync<WaterEntry>(
    `SELECT * FROM water_entries
     WHERE date(created_at, 'localtime') = ?
     ORDER BY created_at ASC`,
    date
  );
}

// Returns only days that have entries — a missed day is absent, not a zero
// row. Callers must treat a missing date as 0 (see core/streak.ts), never
// walk these rows as if they were consecutive.
export async function getWeekStats(): Promise<{ date: string; total: number }[]> {
  const db = await getDb();
  return db.getAllAsync<{ date: string; total: number }>(
    `SELECT date(created_at, 'localtime') as date, SUM(amount_ml) as total
     FROM water_entries
     WHERE created_at >= datetime('now', '-6 days')
     GROUP BY date(created_at, 'localtime')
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
