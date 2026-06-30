import { users } from "@ora/db";
import { eq } from "drizzle-orm";
import type { User as TelegramUser } from "grammy/types";
import { config } from "../config.js";
import { DEFAULT_LANGUAGE, resolveLanguage, type SupportedLanguage } from "../i18n.js";
import { db } from "./index.js";

function isSuperAdmin(telegramId: bigint): boolean {
  return config.superAdminIds.includes(telegramId);
}

export async function getOrCreateUser(
  from: TelegramUser,
  referrerTelegramId?: bigint,
): Promise<{ telegramId: bigint; languageCode: SupportedLanguage }> {
  const telegramId = BigInt(from.id);
  const validReferrer = referrerTelegramId && referrerTelegramId !== telegramId ? referrerTelegramId : undefined;

  const existing = await db.query.users.findFirst({
    where: (fields, { eq }) => eq(fields.telegramId, telegramId),
  });

  if (existing) {
    const shouldPromote = isSuperAdmin(telegramId) && existing.role !== "superadmin";

    await db
      .update(users)
      .set({
        username: from.username ?? null,
        firstName: from.first_name,
        lastName: from.last_name ?? null,
        ...(shouldPromote ? { role: "superadmin" as const } : {}),
        ...(validReferrer && !existing.pendingReferrerTelegramId ? { pendingReferrerTelegramId: validReferrer } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.telegramId, telegramId));

    return { telegramId, languageCode: existing.languageCode as SupportedLanguage };
  }

  const languageCode = resolveLanguage(from.language_code);

  await db.insert(users).values({
    telegramId,
    username: from.username ?? null,
    firstName: from.first_name,
    lastName: from.last_name ?? null,
    languageCode,
    role: isSuperAdmin(telegramId) ? "superadmin" : "none",
    pendingReferrerTelegramId: validReferrer ?? null,
  });

  return { telegramId, languageCode };
}

export async function setUserLanguage(telegramId: bigint, languageCode: SupportedLanguage): Promise<void> {
  await db
    .update(users)
    .set({ languageCode, updatedAt: new Date() })
    .where(eq(users.telegramId, telegramId));
}

export async function getUserLanguage(telegramId: bigint): Promise<SupportedLanguage> {
  const existing = await db.query.users.findFirst({
    where: (fields, { eq }) => eq(fields.telegramId, telegramId),
  });

  return existing ? (existing.languageCode as SupportedLanguage) : DEFAULT_LANGUAGE;
}
