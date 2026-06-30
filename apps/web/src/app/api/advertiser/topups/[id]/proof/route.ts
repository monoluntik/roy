import { topups } from "@ora/db";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";
import { formatMoney } from "../../../../../../lib/format";
import { sendAdminMessage } from "../../../../../../lib/telegram";

interface ProofPayload {
  proofFileUrl: string;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const topupId = Number(id);
  const body = (await request.json()) as ProofPayload;

  if (!body.proofFileUrl) {
    return NextResponse.json({ error: "proofFileUrl is required" }, { status: 400 });
  }

  const advertiser = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.userId, user.id),
  });
  if (!advertiser) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [updated] = await db
    .update(topups)
    .set({ proofFileUrl: body.proofFileUrl, status: "pending_review" })
    .where(and(eq(topups.id, topupId), eq(topups.advertiserId, advertiser.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const who = advertiser.companyName || user.displayName || user.username || `id ${user.telegramId}`;
  await sendAdminMessage(
    `💰 Новое пополнение от ${who}\nСумма: ${formatMoney(updated.amount, updated.currency as "KZT" | "RUB" | "UZS")}\nПодтверждение: ${updated.proofFileUrl}\n\nПроверьте поступление и подтвердите.`,
    [
      [
        { text: "✅ Оплата прошла", callback_data: `topup:confirm:${updated.id}` },
        { text: "❌ Нет оплаты", callback_data: `topup:reject:${updated.id}` },
      ],
    ],
  );

  return NextResponse.json({ id: updated.id, status: updated.status });
}
