import type { Bot } from "grammy";

export function registerAdminHandlers(bot: Bot): void {
  bot.command("chatid", async (ctx) => {
    await ctx.reply(`Chat ID: \`${ctx.chat.id}\``, { parse_mode: "MarkdownV2" });
  });
}
