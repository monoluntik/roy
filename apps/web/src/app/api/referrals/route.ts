import { referrals } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../lib/auth";
import { db } from "../../../lib/db";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db.select().from(referrals).where(eq(referrals.referrerUserId, user.id));

  const botUsername = process.env.NEXT_PUBLIC_BOT_USERNAME ?? "";

  return NextResponse.json({
    referredCount: rows.length,
    shareLink: botUsername ? `https://t.me/${botUsername}?start=ref_${user.telegramId}` : "",
  });
}
