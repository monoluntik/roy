import { users, walletTransactions } from "@ora/db";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";
import { hasAnyRole } from "../../../../../../lib/roles";

interface ProcessPayload {
  action: "done" | "reject";
  receiptFileUrl?: string;
  rejectionReason?: string;
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "cashier"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const txId = Number(id);
  const body = (await request.json()) as ProcessPayload;

  const tx = await db.query.walletTransactions.findFirst({ where: eq(walletTransactions.id, txId) });
  if (!tx || tx.status !== "pending") return NextResponse.json({ error: "Not found or already processed" }, { status: 404 });

  if (body.action === "done") {
    if (!body.receiptFileUrl) {
      return NextResponse.json({ error: "receiptFileUrl is required" }, { status: 400 });
    }

    const updated = await db.transaction(async (dbTx) => {
      const [updatedTx] = await dbTx
        .update(walletTransactions)
        .set({
          status: "completed",
          receiptFileUrl: body.receiptFileUrl,
          processedByTelegramId: user.telegramId,
          processedAt: new Date(),
        })
        .where(eq(walletTransactions.id, txId))
        .returning();

      await dbTx
        .update(users)
        .set({ balance: sql`${users.balance} - ${tx.amount}`, updatedAt: new Date() })
        .where(eq(users.id, tx.userId));

      return updatedTx;
    });

    return NextResponse.json({ id: updated.id, status: updated.status });
  }

  if (!body.rejectionReason?.trim()) {
    return NextResponse.json({ error: "rejectionReason is required" }, { status: 400 });
  }

  const [updated] = await db
    .update(walletTransactions)
    .set({
      status: "rejected",
      rejectionReason: body.rejectionReason,
      processedByTelegramId: user.telegramId,
      processedAt: new Date(),
    })
    .where(eq(walletTransactions.id, txId))
    .returning();

  return NextResponse.json({ id: updated.id, status: updated.status });
}
