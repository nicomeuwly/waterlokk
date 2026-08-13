import React, { createContext, useContext, useMemo } from 'react';
import { getLocales } from 'expo-localization';
import {
  resolveLocale,
  translate,
  formatAmount,
  formatShortDate,
  formatDayMonth,
  formatDecimal,
  type Locale,
  type TranslationKey,
  type TranslateOptions,
} from '@/core/i18n';

interface LocaleValue {
  locale: Locale;
  /** Translate a key, filling {placeholders}. */
  t: (key: TranslationKey, values?: TranslateOptions) => string;
  /** Millilitres with the locale's grouping separator. */
  formatMl: (value: number) => string;
  formatDate: (date: Date) => string;
  formatDayMonth: (date: Date) => string;
  formatDecimal: (value: number) => string;
}

const LocaleContext = createContext<LocaleValue | null>(null);

// The device language decides, with English as the fallback — there is no
// in-app language picker by design (iOS users expect the system setting to
// win, and one less preference is one less thing to sync to the scheduled
// notifications).
//
// Read once at module load: iOS restarts the app when the system language
// changes, so re-reading on every render would buy nothing.
const DEVICE_LOCALE: Locale = resolveLocale(getLocales().map((l) => l.languageTag));

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo<LocaleValue>(() => {
    const locale = DEVICE_LOCALE;
    return {
      locale,
      t: (key, values) => translate(locale, key, values),
      formatMl: (n) => formatAmount(locale, n),
      formatDate: (d) => formatShortDate(locale, d),
      formatDayMonth: (d) => formatDayMonth(locale, d),
      formatDecimal: (n) => formatDecimal(locale, n),
    };
  }, []);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleValue {
  const ctx = useContext(LocaleContext);
  if (ctx === null) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}

/** The resolved device locale, for code outside React (notification scheduling). */
export function getDeviceLocale(): Locale {
  return DEVICE_LOCALE;
}
