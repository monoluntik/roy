import { tasks } from "@ora/db";
import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { formatMoney } from "../../../../lib/format";
import { miniAppDeepLink, sendAdminMessage } from "../../../../lib/telegram";

async function getAdvertiserProfile(userId: number) {
  return db.query.advertiserProfiles.findFirst({ where: (fields, { eq }) => eq(fields.userId, userId) });
}

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const advertiser = await getAdvertiserProfile(user.id);
  if (!advertiser) return NextResponse.json([]);

  const rows = await db
    .select()
    .from(tasks)
    .where(eq(tasks.advertiserId, advertiser.id))
    .orderBy(desc(tasks.createdAt));

  return NextResponse.json(
    rows.map((t) => ({
      id: t.id,
      title: t.title,
      platform: t.platform,
      priceAmount: t.priceAmount,
      currency: t.currency,
      slotsTotal: t.slotsTotal,
      slotsBooked: t.slotsBooked,
      status: t.status,
      moderatorComment: t.moderatorComment,
      expiresAt: t.expiresAt?.toISOString() ?? null,
      createdAt: t.createdAt.toISOString(),
    })),
  );
}

interface CreatePayload {
  title: string;
  description: string;
  requirements?: string;
  platform: string;
  priceAmount: number;
  slotsTotal: number;
  audience?: "user" | "blogger" | "all";
  durationDays?: number;
}

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const advertiser = await getAdvertiserProfile(user.id);
  if (!advertiser) return NextResponse.json({ error: "Advertiser profile not found" }, { status: 404 });

  const body = (await request.json()) as CreatePayload;
  if (!body.title || !body.description || !body.platform || !body.priceAmount || !body.slotsTotal) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const durationDays = body.durationDays && body.durationDays > 0 ? body.durationDays : 7;

  const [created] = await db
    .insert(tasks)
    .values({
      advertiserId: advertiser.id,
      title: body.title,
      description: body.description,
      requirements: body.requirements ?? null,
      platform: body.platform,
      priceAmount: body.priceAmount,
      currency: advertiser.currency,
      slotsTotal: body.slotsTotal,
      audience: body.audience ?? "all",
      status: "pending_review",
      expiresAt: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000),
    })
    .returning();

  const who = advertiser.companyName || user.displayName || user.username || `id ${user.telegramId}`;
  await sendAdminMessage(
    `📋 Новое задание на модерацию\nОт: ${who}\n«${created.title}»\nОплата: ${formatMoney(created.priceAmount, created.currency as "KZT" | "RUB" | "UZS")} × ${created.slotsTotal} слотов`,
    [[{ text: "Открыть модерацию", url: miniAppDeepLink(`mtask_${created.id}`) }]],
  );

  return NextResponse.json({ id: created.id, status: created.status });
}
