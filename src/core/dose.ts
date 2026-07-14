import type { DoseParams, Ressenti } from './types';

export const MULT_RESSENTI: Record<Ressenti, number> = {
  ok: 0.9,
  chaud: 1.15,
  tres_soif: 1.3,
};
export const TEMP_SEUIL_C = 28;
export const MULT_TEMP_CHAUD = 1.15;
export const DOSE_MIN_ML = 100;
export const DOSE_MAX_ML = 600;
export const DOSE_ROUND_ML = 10;

// The base dose is capped BELOW the final max so the ressenti multiplier can
// always differentiate the answers: without this headroom, any big base
// saturates at DOSE_MAX_ML and "Ça va" yields the same dose as "Très soif".
export const DOSE_BASE_MAX_ML = DOSE_MAX_ML / MULT_RESSENTI.tres_soif;

export function calculerDose(params: DoseParams): number {
  const { objectifMl, dejaBuMl, maintenant, heureFin, intervalleMin, ressenti, temperatureC } = params;

  const restant = Math.max(0, objectifMl - dejaBuMl);
  const msLeft = Math.max(0, heureFin.getTime() - maintenant.getTime());
  const rappelsLeft = Math.max(1, Math.floor(msLeft / (intervalleMin * 60_000)));

  const doseBase = restant / rappelsLeft;
  const multRessenti = MULT_RESSENTI[ressenti];
  const multTemp = temperatureC !== null && temperatureC > TEMP_SEUIL_C ? MULT_TEMP_CHAUD : 1.0;

  const base = Math.min(DOSE_BASE_MAX_ML, Math.max(DOSE_MIN_ML, doseBase * multTemp));
  const raw = base * multRessenti;
  const clamped = Math.min(DOSE_MAX_ML, Math.max(DOSE_MIN_ML, raw));
  return Math.round(clamped / DOSE_ROUND_ML) * DOSE_ROUND_ML;
}
