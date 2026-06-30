import { tasks } from "@ora/db";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";
import { formatMoney } from "../../../../../lib/format";
import { miniAppDeepLink, sendAdminMessage } from "../../../../../lib/telegram";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const advertiser = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.userId, user.id),
  });
  if (!advertiser) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  const task = await db.query.tasks.findFirst({
    where: and(eq(tasks.id, Number(id)), eq(tasks.advertiserId, advertiser.id)),
  });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    id: task.id,
    title: task.title,
    description: task.description,
    requirements: task.requirements,
    platform: task.platform,
    priceAmount: task.priceAmount,
    currency: task.currency,
    slotsTotal: task.slotsTotal,
    slotsBooked: task.slotsBooked,
    status: task.status,
    moderatorComment: task.moderatorComment,
    expiresAt: task.expiresAt?.toISOString() ?? null,
    createdAt: task.createdAt.toISOString(),
  });
}

interface UpdatePayload {
  title?: string;
  description?: string;
  requirements?: string;
  priceAmount?: number;
  slotsTotal?: number;
  resubmit?: boolean;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const advertiser = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.userId, user.id),
  });
  if (!advertiser) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  const taskId = Number(id);
  const body = (await request.json()) as UpdatePayload;

  const update: Record<string, unknown> = {};
  if (body.title !== undefined) update.title = body.title;
  if (body.description !== undefined) update.description = body.description;
  if (body.requirements !== undefined) update.requirements = body.requirements;
  if (body.priceAmount !== undefined) update.priceAmount = body.priceAmount;
  if (body.slotsTotal !== undefined) update.slotsTotal = body.slotsTotal;
  if (body.resubmit) {
    update.status = "pending_review";
    update.moderatorComment = null;
  }

  const [updated] = await db
    .update(tasks)
    .set(update)
    .where(and(eq(tasks.id, taskId), eq(tasks.advertiserId, advertiser.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (body.resubmit) {
    const who = advertiser.companyName || user.displayName || user.username || `id ${user.telegramId}`;
    await sendAdminMessage(
      `📋 Задание отправлено повторно на модерацию\nОт: ${who}\n«${updated.title}»\nОплата: ${formatMoney(updated.priceAmount, updated.currency as "KZT" | "RUB" | "UZS")} × ${updated.slotsTotal} слотов`,
      [[{ text: "Открыть модерацию", url: miniAppDeepLink(`mtask_${updated.id}`) }]],
    );
  }

  return NextResponse.json({ id: updated.id, status: updated.status });
}
