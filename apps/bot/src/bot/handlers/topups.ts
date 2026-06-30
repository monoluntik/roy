import { advertiserProfiles, topups } from "@ora/db";
import { eq, sql } from "drizzle-orm";
import type { Bot } from "grammy";
import { db } from "../../db/index.js";

const ALLOWED_ROLES = new Set(["admin", "superadmin", "cashier"]);

async function getActorRole(telegramId: bigint): Promise<string | null> {
  const actor = await db.query.users.findFirst({
    where: (fields, { eq }) => eq(fields.telegramId, telegramId),
  });
  return actor?.role ?? null;
}

export function registerTopupHandlers(bot: Bot): void {
  bot.callbackQuery(/^topup:(confirm|reject):(\d+)$/, async (ctx) => {
    if (!ctx.from) return;

    const role = await getActorRole(BigInt(ctx.from.id));
    if (!role || !ALLOWED_ROLES.has(role)) {
      await ctx.answerCallbackQuery({ text: "Недостаточно прав", show_alert: true });
      return;
    }

    const action = ctx.match[1];
    const topupId = Number(ctx.match[2]);

    const topup = await db.query.topups.findFirst({ where: eq(topups.id, topupId) });
    if (!topup || topup.status !== "pending_review") {
      await ctx.answerCallbackQuery({ text: "Заявка уже обработана", show_alert: true });
      return;
    }

    if (action === "confirm") {
      await db.transaction(async (tx) => {
        await tx
          .update(topups)
          .set({ status: "confirmed", confirmedByTelegramId: BigInt(ctx.from!.id), confirmedAt: new Date() })
          .where(eq(topups.id, topupId));

        await tx
          .update(advertiserProfiles)
          .set({ balance: sql`${advertiserProfiles.balance} + ${topup.amount}`, updatedAt: new Date() })
          .where(eq(advertiserProfiles.id, topup.advertiserId));
      });
    } else {
      await db
        .update(topups)
        .set({ status: "rejected", confirmedByTelegramId: BigInt(ctx.from.id), confirmedAt: new Date() })
        .where(eq(topups.id, topupId));
    }

    const resolutionLine =
      action === "confirm"
        ? `\n\n✅ Оплата подтверждена (@${ctx.from.username ?? ctx.from.id})`
        : `\n\n❌ Оплата отклонена (@${ctx.from.username ?? ctx.from.id})`;

    const originalText = ctx.callbackQuery.message?.text ?? "";
    await ctx.editMessageText(originalText + resolutionLine);
    await ctx.answerCallbackQuery();
  });
}
