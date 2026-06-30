import { InlineKeyboard } from "grammy";
import { config } from "../config.js";
import { SUPPORTED_LANGUAGES, t, type SupportedLanguage } from "../i18n.js";

function openAppRow(keyboard: InlineKeyboard, lang: SupportedLanguage): InlineKeyboard {
  return keyboard.webApp(t(lang).btn_open_app, config.miniAppUrl).row();
}

export function welcomeKeyboard(lang: SupportedLanguage): InlineKeyboard {
  const keyboard = new InlineKeyboard();

  for (const code of SUPPORTED_LANGUAGES) {
    keyboard.text(t(code).lang_name, `lang:${code}`);
  }
  keyboard.row();

  openAppRow(keyboard, lang);
  keyboard.text(t(lang).btn_platform, "nav:platform").row();
  keyboard.text(t(lang).btn_how, "nav:how").row();
  keyboard.text(t(lang).btn_offer, "nav:offer").row();

  return keyboard;
}

export function platformKeyboard(lang: SupportedLanguage): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  openAppRow(keyboard, lang);
  keyboard.text(t(lang).btn_how, "nav:how").row();
  return keyboard;
}

export function howKeyboard(lang: SupportedLanguage): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  openAppRow(keyboard, lang);
  keyboard.text(t(lang).btn_platform, "nav:platform").row();
  return keyboard;
}

export function offerKeyboard(lang: SupportedLanguage): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  openAppRow(keyboard, lang);
  keyboard.url(t(lang).btn_offer_doc, config.offerUrl).row();
  keyboard.url(t(lang).btn_privacy_doc, config.privacyUrl).row();
  return keyboard;
}
