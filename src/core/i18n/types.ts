// The languages the app ships. `fr` is the source of truth: every other
// catalogue must provide the same keys, and TypeScript enforces it (see
// catalogues.ts) so a forgotten string is a build error, not a French word
// leaking into a German screen.
export const LOCALES = ['fr', 'en', 'de', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

// English, not French: it is the App Store's fallback and the language a user
// with an unsupported system locale is most likely to read.
export const FALLBACK_LOCALE: Locale = 'en';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * Pick the best supported locale for a device's preferred languages, in the
 * order iOS reports them.
 *
 * Tags arrive as BCP-47 (`de-CH`, `en-US`), so only the primary subtag is
 * matched — a Swiss German device gets German, not the fallback.
 */
export function resolveLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const primary = tag.split('-')[0]?.toLowerCase();
    if (primary !== undefined && isLocale(primary)) return primary;
  }
  return FALLBACK_LOCALE;
}
