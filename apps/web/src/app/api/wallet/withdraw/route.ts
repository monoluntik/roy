import { walletTransactions } from "@ora/db";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { formatMoney } from "../../../../lib/format";
import { miniAppDeepLink, sendAdminMessage } from "../../../../lib/telegram";

interface WithdrawPayload {
  amount: number;
  requisites: string;
}

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as WithdrawPayload;

  if (!body.amount || body.amount <= 0) {
    return NextResponse.json({ error: "amount must be positive" }, { status: 400 });
  }
  if (body.amount > user.balance) {
    return NextResponse.json({ error: "amount exceeds balance" }, { status: 400 });
  }
  if (!body.requisites?.trim()) {
    return NextResponse.json({ error: "requisites are required" }, { status: 400 });
  }

  const [created] = await db
    .insert(walletTransactions)
    .values({
      userId: user.id,
      type: "withdrawal",
      amount: body.amount,
      currency: user.currency,
      status: "pending",
      description: "Запрос на вывод средств",
      requisites: body.requisites,
    })
    .returning();

  const who = user.displayName || user.username || `id ${user.telegramId}`;
  await sendAdminMessage(
    `💸 Заявка на вывод средств\nОт: ${who}\nСумма: ${formatMoney(created.amount, created.currency as "KZT" | "RUB" | "UZS")}\nРеквизиты: ${body.requisites}`,
    [[{ text: "Открыть обработку", url: miniAppDeepLink(`wd_${created.id}`) }]],
  );

  return NextResponse.json({ id: created.id, status: created.status });
}
