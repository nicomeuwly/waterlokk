import {
  calculerSerieEnCours,
  compterJoursAtteints,
  calculerMeilleureSerie,
  toLocalDateStr,
  type DayTotal,
} from '../streak';

const GOAL = 2500;
const TODAY = new Date(2026, 7, 13); // 13 août 2026, heure locale

describe('toLocalDateStr', () => {
  it('uses the local calendar day, not UTC', () => {
    // 00:30 local — toISOString() would report the previous day east of UTC.
    expect(toLocalDateStr(new Date(2026, 7, 14, 0, 30))).toBe('2026-08-14');
  });
});

describe('calculerSerieEnCours', () => {
  it('counts consecutive days back from yesterday', () => {
    const stats: DayTotal[] = [
      { date: '2026-08-10', total: 2500 },
      { date: '2026-08-11', total: 2500 },
      { date: '2026-08-12', total: 2500 },
      { date: '2026-08-13', total: 500 },
    ];
    expect(calculerSerieEnCours(stats, GOAL, TODAY)).toBe(3);
  });

  it('breaks the streak on a missed day, even though the row is absent', () => {
    // 08-11 has no entry at all — the regression this module exists for.
    const stats: DayTotal[] = [
      { date: '2026-08-09', total: 2500 },
      { date: '2026-08-10', total: 2500 },
      { date: '2026-08-12', total: 2500 },
      { date: '2026-08-13', total: 750 },
    ];
    expect(calculerSerieEnCours(stats, GOAL, TODAY)).toBe(1);
  });

  it('ignores today, so a partial day never breaks the streak', () => {
    const stats: DayTotal[] = [
      { date: '2026-08-12', total: 2500 },
      { date: '2026-08-13', total: 10 },
    ];
    expect(calculerSerieEnCours(stats, GOAL, TODAY)).toBe(1);
  });

  it('returns 0 when yesterday fell short', () => {
    const stats: DayTotal[] = [
      { date: '2026-08-11', total: 2500 },
      { date: '2026-08-12', total: 1000 },
    ];
    expect(calculerSerieEnCours(stats, GOAL, TODAY)).toBe(0);
  });

  it('returns 0 with no data', () => {
    expect(calculerSerieEnCours([], GOAL, TODAY)).toBe(0);
  });
});

describe('compterJoursAtteints', () => {
  it('counts goal-meeting days excluding today', () => {
    const stats: DayTotal[] = [
      { date: '2026-08-09', total: 2500 },
      { date: '2026-08-10', total: 1000 },
      { date: '2026-08-12', total: 2600 },
      { date: '2026-08-13', total: 2600 },
    ];
    expect(compterJoursAtteints(stats, GOAL, TODAY)).toBe(2);
  });
});

describe('calculerMeilleureSerie', () => {
  it('finds the longest consecutive run, gaps breaking it', () => {
    const stats: DayTotal[] = [
      { date: '2026-08-07', total: 2500 },
      { date: '2026-08-08', total: 2500 },
      // 08-09 manqué
      { date: '2026-08-10', total: 2500 },
      { date: '2026-08-11', total: 2500 },
      { date: '2026-08-12', total: 2500 },
    ];
    expect(calculerMeilleureSerie(stats, GOAL, TODAY)).toBe(3);
  });

  it('is never smaller than the current streak', () => {
    const stats: DayTotal[] = [
      { date: '2026-08-11', total: 2500 },
      { date: '2026-08-12', total: 2500 },
    ];
    const cur = calculerSerieEnCours(stats, GOAL, TODAY);
    expect(calculerMeilleureSerie(stats, GOAL, TODAY)).toBeGreaterThanOrEqual(cur);
  });

  it('returns 0 with no data', () => {
    expect(calculerMeilleureSerie([], GOAL, TODAY)).toBe(0);
  });
});
