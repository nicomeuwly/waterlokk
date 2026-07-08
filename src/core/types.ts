export type Ressenti = 'ok' | 'chaud' | 'tres_soif';

export interface DoseParams {
  objectifMl: number;
  dejaBuMl: number;
  maintenant: Date;
  heureFin: Date;
  intervalleMin: number;
  ressenti: Ressenti;
  temperatureC: number | null;
}

export interface WaterEntry {
  id: number;
  amount_ml: number;
  created_at: string;
  source: 'manual' | 'unlock';
}

export interface Settings {
  weight_kg: number;
  wake_hour: number;
  wake_minute: number;
  sleep_hour: number;
  sleep_minute: number;
  interval_min: number;
  notifications_enabled: boolean;
  onboarding_done: boolean;
}
