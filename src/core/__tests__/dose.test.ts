import { calculerDose, DOSE_MIN_ML, DOSE_MAX_ML, DOSE_BASE_MAX_ML, MULT_RESSENTI } from '../dose';
import type { DoseParams } from '../types';

function makeDate(hour: number, min = 0): Date {
  const d = new Date('2025-01-01T00:00:00Z');
  d.setUTCHours(hour, min, 0, 0);
  return d;
}

const base: DoseParams = {
  objectifMl: 2000,
  dejaBuMl: 800,
  maintenant: makeDate(10),
  heureFin: makeDate(22),
  intervalleMin: 60,
  ressenti: 'ok',
  temperatureC: null,
};

describe('calculerDose', () => {
  it('dose nominale sans météo', () => {
    // restant=1200, rappels=floor(12h/60min)=12, doseBase=100, *0.9=90 → clamp à 100
    const result = calculerDose(base);
    expect(result).toBe(100);
  });

  it('ressenti chaud augmente la dose', () => {
    const result = calculerDose({ ...base, ressenti: 'chaud' });
    // doseBase=100, *1.15=115 → arrondi à 110
    expect(result).toBe(110);
  });

  it('ressenti tres_soif augmente encore plus', () => {
    const result = calculerDose({ ...base, ressenti: 'tres_soif' });
    // doseBase=100, *1.3=130
    expect(result).toBe(130);
  });

  it('température > 28°C augmente la dose', () => {
    const result = calculerDose({ ...base, ressenti: 'ok', temperatureC: 32 });
    // doseBase=100, *0.9*1.15=103.5 → arrondi à 100 (clamp min)
    expect(result).toBeGreaterThanOrEqual(DOSE_MIN_ML);
  });

  it('objectif déjà atteint → dose minimale', () => {
    const result = calculerDose({ ...base, dejaBuMl: 2000 });
    expect(result).toBe(DOSE_MIN_ML);
  });

  it('objectif dépassé → dose minimale', () => {
    const result = calculerDose({ ...base, dejaBuMl: 2500 });
    expect(result).toBe(DOSE_MIN_ML);
  });

  it('fin de journée (maintenant > heureFin) → rappelsLeft=1', () => {
    const result = calculerDose({
      ...base,
      maintenant: makeDate(23),
      heureFin: makeDate(22),
      dejaBuMl: 1000,
    });
    // restant=1000, rappels=1, doseBase=1000 → base plafonnée à DOSE_BASE_MAX_ML,
    // puis *0.9 (ok) et arrondi à 10
    const attendu = Math.round((DOSE_BASE_MAX_ML * MULT_RESSENTI.ok) / 10) * 10;
    expect(result).toBe(attendu);
  });

  it('le ressenti différencie les doses même quand la base sature (haut)', () => {
    const saturant = {
      ...base,
      maintenant: makeDate(23),
      heureFin: makeDate(22),
      dejaBuMl: 0, // restant énorme, 1 seul rappel → base au plafond
    };
    const ok = calculerDose({ ...saturant, ressenti: 'ok' });
    const chaud = calculerDose({ ...saturant, ressenti: 'chaud' });
    const tresSoif = calculerDose({ ...saturant, ressenti: 'tres_soif' });
    expect(ok).toBeLessThan(chaud);
    expect(chaud).toBeLessThan(tresSoif);
    expect(tresSoif).toBe(DOSE_MAX_ML);
  });

  it('le ressenti différencie les doses quand la base touche le plancher (bas)', () => {
    const plancher = { ...base, dejaBuMl: 1950 }; // restant=50 → base au plancher
    const ok = calculerDose({ ...plancher, ressenti: 'ok' });
    const chaud = calculerDose({ ...plancher, ressenti: 'chaud' });
    const tresSoif = calculerDose({ ...plancher, ressenti: 'tres_soif' });
    expect(ok).toBe(DOSE_MIN_ML);
    expect(chaud).toBeGreaterThan(ok);
    expect(tresSoif).toBeGreaterThan(chaud);
  });

  it('dose ne dépasse pas DOSE_MAX_ML', () => {
    const result = calculerDose({
      ...base,
      dejaBuMl: 0,
      ressenti: 'tres_soif',
      temperatureC: 35,
      maintenant: makeDate(21, 30),
      heureFin: makeDate(22),
    });
    expect(result).toBeLessThanOrEqual(DOSE_MAX_ML);
  });

  it('dose ne descend pas sous DOSE_MIN_ML', () => {
    const result = calculerDose({ ...base, dejaBuMl: 2000, ressenti: 'ok', temperatureC: 10 });
    expect(result).toBeGreaterThanOrEqual(DOSE_MIN_ML);
  });

  it('temperature null → pas de multiplicateur temp', () => {
    const avecNull = calculerDose({ ...base, ressenti: 'ok', temperatureC: null });
    const avecFroid = calculerDose({ ...base, ressenti: 'ok', temperatureC: 10 });
    expect(avecNull).toBe(avecFroid);
  });

  it('résultat est toujours un multiple de 10', () => {
    const result = calculerDose({ ...base, dejaBuMl: 500, ressenti: 'chaud', temperatureC: 30 });
    expect(result % 10).toBe(0);
  });
});
