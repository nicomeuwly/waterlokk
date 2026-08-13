import { estCoucheTardif, LATE_SLEEP_MIN } from '../schedule';

describe('estCoucheTardif', () => {
  it('stays quiet for an ordinary bedtime', () => {
    expect(estCoucheTardif(21 * 60 + 45)).toBe(false);
    expect(estCoucheTardif(18 * 60)).toBe(false);
  });

  it('stays quiet at the 22:00 default, so the note never becomes wallpaper', () => {
    expect(estCoucheTardif(22 * 60)).toBe(false);
  });

  it('warns from the threshold on', () => {
    expect(estCoucheTardif(LATE_SLEEP_MIN)).toBe(true);
    expect(estCoucheTardif(23 * 60 + 45)).toBe(true);
  });

  it('covers the latest bedtime the steppers allow (23:45)', () => {
    // 24 * 60 - STEP, the upper bound in both schedule screens.
    expect(estCoucheTardif(24 * 60 - 15)).toBe(true);
  });
});
