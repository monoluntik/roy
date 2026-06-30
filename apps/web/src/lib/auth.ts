import { referrals, users } from "@ora/db";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "./db";
import { isSuperAdminTelegramId } from "./roles";
import { validateInitData } from "./telegram-auth";

export type AuthedUser = typeof users.$inferSelect;

const SUPPORTED_LANGUAGES = ["ru", "en", "kk", "uz"];

function resolveLanguage(code: string | undefined): string {
  const short = code?.slice(0, 2).toLowerCase();
  return short && SUPPORTED_LANGUAGES.includes(short) ? short : "ru";
}

export async function getAuthedUser(request: NextRequest) {
  const authHeader = request.headers.get("authorization") ?? "";
  const initData = authHeader.startsWith("tma ") ? authHeader.slice(4) : null;
  if (!initData) return null;

  const botToken = process.env.BOT_TOKEN;
  if (!botToken) throw new Error("BOT_TOKEN is not configured");

  const validated = validateInitData(initData, botToken);
  if (!validated) return null;

  const telegramId = BigInt(validated.user.id);

  const existing = await db.query.users.findFirst({
    where: (fields, { eq }) => eq(fields.telegramId, telegramId),
  });

  if (existing) {
    const shouldPromote = isSuperAdminTelegramId(telegramId) && existing.role !== "superadmin";

    const [updated] = await db
      .update(users)
      .set({
        username: validated.user.username ?? null,
        firstName: validated.user.first_name,
        lastName: validated.user.last_name ?? null,
        ...(shouldPromote ? { role: "superadmin" as const } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.telegramId, telegramId))
      .returning();

    if (existing.pendingReferrerTelegramId) {
      await registerReferral(existing.pendingReferrerTelegramId, updated.id);
    }

    return updated;
  }

  const [created] = await db
    .insert(users)
    .values({
      telegramId,
      username: validated.user.username ?? null,
      firstName: validated.user.first_name,
      lastName: validated.user.last_name ?? null,
      languageCode: resolveLanguage(validated.user.language_code),
      role: isSuperAdminTelegramId(telegramId) ? "superadmin" : "none",
    })
    .returning();

  if (validated.startParam?.startsWith("ref_")) {
    await registerReferral(BigInt(validated.startParam.slice(4)), created.id);
  }

  return created;
}

async function registerReferral(referrerTelegramId: bigint, referredUserId: number): Promise<void> {
  const referrer = await db.query.users.findFirst({
    where: (fields, { eq }) => eq(fields.telegramId, referrerTelegramId),
  });

  if (referrer && referrer.id !== referredUserId) {
    await db.insert(referrals).values({ referrerUserId: referrer.id, referredUserId }).onConflictDoNothing();
  }

  await db
    .update(users)
    .set({ pendingReferrerTelegramId: null })
    .where(eq(users.id, referredUserId));
}
