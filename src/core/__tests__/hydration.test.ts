import { calculerObjectifQuotidien, MIN_DAILY_GOAL_ML, MAX_DAILY_GOAL_ML } from '../hydration';

describe('calculerObjectifQuotidien', () => {
  it('calcule 70kg → 2310 → arrondi à 2300', () => {
    expect(calculerObjectifQuotidien(70)).toBe(2300);
  });

  it('calcule 60kg → 1980 → arrondi à 2000', () => {
    expect(calculerObjectifQuotidien(60)).toBe(2000);
  });

  it('clamp minimum : 40kg → 1320 → clamp à 1500', () => {
    expect(calculerObjectifQuotidien(40)).toBe(MIN_DAILY_GOAL_ML);
  });

  it('clamp maximum : 130kg → 4290 → clamp à 4000', () => {
    expect(calculerObjectifQuotidien(130)).toBe(MAX_DAILY_GOAL_ML);
  });

  it('arrondit à la centaine : 75kg → 2475 → 2500', () => {
    expect(calculerObjectifQuotidien(75)).toBe(2500);
  });

  it('arrondit à la centaine basse : 63kg → 2079 → 2100', () => {
    expect(calculerObjectifQuotidien(63)).toBe(2100);
  });
});
