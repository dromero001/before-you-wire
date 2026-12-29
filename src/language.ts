import { createContext, use } from 'react';
import { type Language, TEXTS, type Texts, type Writing } from './texts.ts';

export const LanguageContext = createContext<Language>('es');

export interface Speech extends Writing {
  readonly language: Language;
  readonly t: Texts;
  /** Weekday, day and month, for the boxes of the calendar. */
  readonly shortDay: (day: string) => string;
  readonly rate: (value: number) => string;
}

const LOCALES: Readonly<Record<Language, string>> = { es: 'es-ES', en: 'en-GB' };

const at = (day: string) => new Date(`${day}T00:00:00Z`);

export function speechIn(language: Language): Speech {
  const locale = LOCALES[language];
  const amount = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, useGrouping: 'always' });
  const rate = new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 });
  const long = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const short = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const countries = new Intl.DisplayNames(locale, { type: 'region', fallback: 'code' });
  return {
    language,
    t: TEXTS[language],
    money: ({ currency, cents }) => `${amount.format(cents / 100)} ${currency}`,
    day: (day) => long.format(at(day)),
    shortDay: (day) => short.format(at(day)),
    country: (code) => countries.of(code) ?? code,
    rate: (value) => rate.format(value),
  };
}

export function useSpeech(): Speech {
  return speechIn(use(LanguageContext));
}
