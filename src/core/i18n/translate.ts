import { fr, type Catalogue, type TranslationKey } from './fr';
import { en } from './en';
import { de } from './de';
import { es } from './es';
import { FALLBACK_LOCALE, type Locale } from './types';

export const CATALOGUES: Record<Locale, Catalogue> = { fr, en, de, es };

export interface TranslateOptions {
  /** Values for {placeholders} in the string. Numbers are stringified as-is —
   *  format them (Intl, formatMl) before passing them in. */
  readonly [name: string]: string | number;
}

const PLACEHOLDER = /\{(\w+)\}/g;

/**
 * Translate `key` into `locale`, filling {placeholders} from `values`.
 *
 * A key missing from a catalogue falls back to English rather than rendering
 * the raw key: TypeScript already makes that unreachable (every catalogue is
 * typed as a complete `Catalogue`), so this only guards a catalogue loaded at
 * runtime. An unmatched placeholder is left untouched — a visible `{amount}`
 * in a screenshot is a better bug report than a silent empty string.
 */
export function translate(
  locale: Locale,
  key: TranslationKey,
  values?: TranslateOptions,
): string {
  const template = CATALOGUES[locale][key] ?? CATALOGUES[FALLBACK_LOCALE][key];
  if (values === undefined) return template;

  return template.replace(PLACEHOLDER, (match, name: string) => {
    const value = values[name];
    return value === undefined ? match : String(value);
  });
}
