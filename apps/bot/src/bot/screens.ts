import type { User as TelegramUser } from "grammy/types";
import { t, type SupportedLanguage } from "../i18n.js";

function displayName(from: TelegramUser): string {
  if (from.username) {
    return `@${from.username}`;
  }
  return [from.first_name, from.last_name].filter(Boolean).join(" ");
}

export function welcomeText(lang: SupportedLanguage, from: TelegramUser): string {
  return t(lang).welcome.replace("{name}", displayName(from));
}

export function platformText(lang: SupportedLanguage): string {
  return t(lang).platform_text;
}

export function howText(lang: SupportedLanguage): string {
  return t(lang).how_text;
}

export function offerText(lang: SupportedLanguage): string {
  return t(lang).offer_text;
}
