import type { Bot } from "grammy";
import { getUserLanguage } from "../../db/users.js";
import { howKeyboard, offerKeyboard, platformKeyboard } from "../keyboards.js";
import { howText, offerText, platformText } from "../screens.js";

export function registerNavigationHandlers(bot: Bot): void {
  bot.callbackQuery("nav:platform", async (ctx) => {
    if (!ctx.from) return;

    const lang = await getUserLanguage(BigInt(ctx.from.id));
    await ctx.reply(platformText(lang), { reply_markup: platformKeyboard(lang) });
    await ctx.answerCallbackQuery();
  });

  bot.callbackQuery("nav:how", async (ctx) => {
    if (!ctx.from) return;

    const lang = await getUserLanguage(BigInt(ctx.from.id));
    await ctx.reply(howText(lang), { reply_markup: howKeyboard(lang) });
    await ctx.answerCallbackQuery();
  });

  bot.callbackQuery("nav:offer", async (ctx) => {
    if (!ctx.from) return;

    const lang = await getUserLanguage(BigInt(ctx.from.id));
    await ctx.reply(offerText(lang), { reply_markup: offerKeyboard(lang) });
    await ctx.answerCallbackQuery();
  });
}
