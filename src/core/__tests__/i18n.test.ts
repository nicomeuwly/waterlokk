import { resolveLocale, isLocale, LOCALES, FALLBACK_LOCALE } from '../i18n/types';
import { translate, CATALOGUES } from '../i18n/translate';
import { fr } from '../i18n/fr';
import { formatAmount, formatDecimal, groupSeparator, groupThreshold } from '../i18n/format';

describe('resolveLocale', () => {
  it('matches on the primary subtag, so de-CH gets German', () => {
    expect(resolveLocale(['de-CH'])).toBe('de');
    expect(resolveLocale(['en-GB'])).toBe('en');
    expect(resolveLocale(['es-MX'])).toBe('es');
  });

  it('honours the order iOS reports, taking the first supported one', () => {
    expect(resolveLocale(['it-IT', 'de-DE', 'fr-FR'])).toBe('de');
  });

  it('falls back to English for an unsupported language', () => {
    expect(resolveLocale(['ja-JP'])).toBe(FALLBACK_LOCALE);
    expect(resolveLocale([])).toBe(FALLBACK_LOCALE);
  });

  it('is case-insensitive', () => {
    expect(resolveLocale(['FR-fr'])).toBe('fr');
  });
});

describe('isLocale', () => {
  it('accepts shipped languages and rejects others', () => {
    expect(isLocale('fr')).toBe(true);
    expect(isLocale('ja')).toBe(false);
  });
});

describe('catalogue completeness', () => {
  const keys = Object.keys(fr) as (keyof typeof fr)[];

  it.each(LOCALES)('%s defines every key, with no empty string', (locale) => {
    const catalogue = CATALOGUES[locale];
    for (const key of keys) {
      expect(typeof catalogue[key]).toBe('string');
      expect(catalogue[key].trim()).not.toBe('');
    }
  });

  it.each(LOCALES)('%s has no extra keys beyond the French source', (locale) => {
    expect(Object.keys(CATALOGUES[locale]).sort()).toEqual([...keys].sort());
  });

  // A translator dropping or renaming a {placeholder} silently breaks the
  // string at runtime — the value would never be substituted.
  it.each(LOCALES)('%s keeps the same placeholders as the French source', (locale) => {
    const placeholders = (s: string) => (s.match(/\{(\w+)\}/g) ?? []).sort();
    for (const key of keys) {
      expect(placeholders(CATALOGUES[locale][key])).toEqual(placeholders(fr[key]));
    }
  });
});

describe('translate', () => {
  it('returns the string for the requested locale', () => {
    expect(translate('fr', 'common.continue')).toBe('Continuer');
    expect(translate('de', 'common.continue')).toBe('Weiter');
  });

  it('fills placeholders', () => {
    expect(translate('en', 'addWater.outOfRange', { max: 2000 })).toBe(
      'Enter an amount between 1 and 2000 ml.',
    );
  });

  it('leaves an unmatched placeholder visible rather than blanking it', () => {
    expect(translate('en', 'home.remaining')).toContain('{amount}');
  });
});

describe('number and decimal formatting', () => {
  it('uses each locale s grouping convention', () => {
    expect(formatAmount('fr', 2500)).toBe('2 500');
    expect(formatAmount('en', 2500)).toBe('2,500');
    expect(formatAmount('de', 2500)).toBe('2.500');
  });

  it('uses each locale s decimal mark', () => {
    expect(formatDecimal('fr', 2.5)).toBe('2,5');
    expect(formatDecimal('en', 2.5)).toBe('2.5');
  });

  it('exposes a group separator for the UI-thread formatter', () => {
    expect(groupSeparator('en')).toBe(',');
    expect(groupSeparator('de')).toBe('.');
  });

  // Spanish only groups from five digits up, so probing with a four-digit
  // sample would report "no separator" and silently fall back.
  it('resolves the Spanish separator despite 1000 being ungrouped', () => {
    expect(groupSeparator('es')).toBe('.');
  });

  // The rolling counter and the static "/ 2500 ml" sit side by side on home;
  // if the worklet grouped where Intl does not, the two would disagree.
  it('reports the threshold Intl actually groups at', () => {
    expect(groupThreshold('es')).toBe(10000);
    expect(groupThreshold('fr')).toBe(1000);
    expect(groupThreshold('en')).toBe(1000);
    expect(groupThreshold('de')).toBe(1000);
  });

  it('never returns an empty separator', () => {
    for (const locale of LOCALES) {
      expect(groupSeparator(locale).length).toBeGreaterThan(0);
    }
  });
});
