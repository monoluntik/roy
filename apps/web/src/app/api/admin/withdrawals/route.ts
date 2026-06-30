import { users, walletTransactions } from "@ora/db";
import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { hasAnyRole } from "../../../../lib/roles";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "cashier"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db
    .select({
      id: walletTransactions.id,
      amount: walletTransactions.amount,
      currency: walletTransactions.currency,
      status: walletTransactions.status,
      requisites: walletTransactions.requisites,
      receiptFileUrl: walletTransactions.receiptFileUrl,
      rejectionReason: walletTransactions.rejectionReason,
      createdAt: walletTransactions.createdAt,
      userId: users.id,
      userDisplayName: users.displayName,
      userUsername: users.username,
    })
    .from(walletTransactions)
    .innerJoin(users, eq(walletTransactions.userId, users.id))
    .where(and(eq(walletTransactions.type, "withdrawal"), eq(walletTransactions.status, "pending")))
    .orderBy(desc(walletTransactions.createdAt));

  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      type: "withdrawal" as const,
      amount: r.amount,
      currency: r.currency,
      status: r.status,
      description: null,
      requisites: r.requisites,
      receiptFileUrl: r.receiptFileUrl,
      rejectionReason: r.rejectionReason,
      createdAt: r.createdAt.toISOString(),
      user: { id: r.userId, displayName: r.userDisplayName, username: r.userUsername },
    })),
  );
}
