import type { Settings } from '@/core/types';
import { getDb } from './db';

const DEFAULTS: Settings = {
  weight_kg: 70,
  wake_hour: 7,
  wake_minute: 0,
  sleep_hour: 22,
  sleep_minute: 0,
  interval_min: 60,
  notifications_enabled: false,
  onboarding_done: false,
};

async function getRaw(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row?.value ?? null;
}

async function setRaw(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
}

export async function getSetting<K extends keyof Settings>(key: K): Promise<Settings[K]> {
  const raw = await getRaw(key);
  if (raw === null) return DEFAULTS[key];
  const defaultVal = DEFAULTS[key];
  if (typeof defaultVal === 'boolean') return (raw === 'true') as unknown as Settings[K];
  if (typeof defaultVal === 'number') return Number(raw) as unknown as Settings[K];
  return raw as unknown as Settings[K];
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  await setRaw(key, String(value));
}

export async function getAllSettings(): Promise<Settings> {
  const result = { ...DEFAULTS };
  const keys = Object.keys(DEFAULTS) as Array<keyof Settings>;
  await Promise.all(keys.map(async (k) => {
    (result[k] as Settings[typeof k]) = await getSetting(k);
  }));
  return result;
}

export async function isOnboardingDone(): Promise<boolean> {
  return getSetting('onboarding_done');
}
