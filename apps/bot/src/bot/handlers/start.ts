import type { Bot } from "grammy";
import { getOrCreateUser, setUserLanguage } from "../../db/users.js";
import type { SupportedLanguage } from "../../i18n.js";
import { welcomeKeyboard } from "../keyboards.js";
import { welcomeText } from "../screens.js";

function parseReferrerPayload(payload: string | undefined): bigint | undefined {
  const match = payload?.match(/^ref_(\d+)$/);
  return match ? BigInt(match[1]) : undefined;
}

export function registerStartHandlers(bot: Bot): void {
  bot.command("start", async (ctx) => {
    if (!ctx.from) return;

    const referrerTelegramId = parseReferrerPayload(ctx.match);
    const { languageCode } = await getOrCreateUser(ctx.from, referrerTelegramId);

    await ctx.reply(welcomeText(languageCode, ctx.from), {
      reply_markup: welcomeKeyboard(languageCode),
    });
  });

  bot.callbackQuery(/^lang:(ru|en|kk|uz)$/, async (ctx) => {
    if (!ctx.from) return;

    const lang = ctx.match[1] as SupportedLanguage;
    await setUserLanguage(BigInt(ctx.from.id), lang);
    await ctx.editMessageText(welcomeText(lang, ctx.from), {
      reply_markup: welcomeKeyboard(lang),
    });
    await ctx.answerCallbackQuery();
  });
}
