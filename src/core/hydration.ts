export const ML_PER_KG = 33;
export const MIN_DAILY_GOAL_ML = 1500;
export const MAX_DAILY_GOAL_ML = 4000;
export const ROUND_TO_ML = 100;

export function calculerObjectifQuotidien(poidsKg: number): number {
  const raw = poidsKg * ML_PER_KG;
  const rounded = Math.round(raw / ROUND_TO_ML) * ROUND_TO_ML;
  return Math.min(MAX_DAILY_GOAL_ML, Math.max(MIN_DAILY_GOAL_ML, rounded));
}
