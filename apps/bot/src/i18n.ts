import en from "./locales/en.json" with { type: "json" };
import kk from "./locales/kk.json" with { type: "json" };
import ru from "./locales/ru.json" with { type: "json" };
import uz from "./locales/uz.json" with { type: "json" };

export const SUPPORTED_LANGUAGES = ["ru", "en", "kk", "uz"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: SupportedLanguage = "ru";

type Locale = typeof ru;

const locales: Record<SupportedLanguage, Locale> = { ru, en, kk, uz };

export function isSupportedLanguage(code: string | undefined): code is SupportedLanguage {
  return !!code && (SUPPORTED_LANGUAGES as readonly string[]).includes(code);
}

export function resolveLanguage(telegramLanguageCode: string | undefined): SupportedLanguage {
  const short = telegramLanguageCode?.slice(0, 2).toLowerCase();
  return isSupportedLanguage(short) ? short : DEFAULT_LANGUAGE;
}

export function t(lang: SupportedLanguage): Locale {
  return locales[lang];
}
