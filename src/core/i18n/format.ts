import type { Locale } from './types';

// BCP-47 tags for Intl. Plain primary subtags are enough here: they pick the
// right month names, grouping separators and decimal marks for each language.
const INTL_TAG: Record<Locale, string> = {
  fr: 'fr-FR',
  en: 'en-US',
  de: 'de-DE',
  es: 'es-ES',
};

export function intlTag(locale: Locale): string {
  return INTL_TAG[locale];
}

/** Millilitres with the locale's grouping separator (1 250 / 1,250 / 1.250). */
export function formatAmount(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL_TAG[locale]).format(value);
}

// Fallback separators, used when the engine cannot report one. Hermes ships a
// trimmed Intl: `format` is there, but `formatToParts` is not guaranteed, so
// the separator is recovered from a formatted sample instead.
const FALLBACK_GROUP: Record<Locale, string> = {
  fr: ' ', // narrow no-break space, matching fr-FR
  en: ',',
  de: '.',
  es: '.',
};

/**
 * Smallest value this locale actually groups, so the UI-thread formatter can
 * match Intl instead of contradicting it.
 *
 * Spanish only groups from five digits up: Intl renders 2500 as "2500" while a
 * naive formatter writes "2.500". Both are defensible in isolation, but the
 * home screen shows them side by side (the rolling counter next to "/ 2500 ml"),
 * and the mismatch is glaring.
 */
export function groupThreshold(locale: Locale): number {
  try {
    // If 1000 comes back ungrouped, the locale starts grouping at 10000.
    const sample = new Intl.NumberFormat(INTL_TAG[locale]).format(1000);
    return /[^0-9]/.test(sample) ? 1000 : 10000;
  } catch {
    return locale === 'es' ? 10000 : 1000;
  }
}

/**
 * The grouping separator for a locale, so the UI-thread formatter in
 * AnimatedNumber can match Intl without being able to call it (worklets have
 * no access to Intl).
 */
export function groupSeparator(locale: Locale): string {
  try {
    // 10000, not 1000: Spanish only groups from five digits up, so a
    // four-digit sample would report "no separator" for es.
    const sample = new Intl.NumberFormat(INTL_TAG[locale]).format(10000);
    const middle = sample.replace(/[0-9]/g, '');
    if (middle.length === 1) return middle;
  } catch {
    // fall through to the table
  }
  return FALLBACK_GROUP[locale];
}

/** Short weekday + day + short month, e.g. "jeu. 13 août" / "Thu, Aug 13". */
export function formatShortDate(locale: Locale, date: Date): string {
  return new Intl.DateTimeFormat(INTL_TAG[locale], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/** Day + short month, e.g. "20 août" / "Aug 20" — used by the trial timeline. */
export function formatDayMonth(locale: Locale, date: Date): string {
  return new Intl.DateTimeFormat(INTL_TAG[locale], {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/** Decimal with one fractional digit, e.g. "2,5" (fr/de/es) or "2.5" (en). */
export function formatDecimal(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL_TAG[locale], {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}
