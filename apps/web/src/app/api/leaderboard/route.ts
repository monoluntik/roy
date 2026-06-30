import { taskSubmissions, walletTransactions } from "@ora/db";
import { and, count, eq, sum } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../lib/auth";
import { db } from "../../../lib/db";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const completedCounts = await db
    .select({ userId: taskSubmissions.userId, completedTasks: count() })
    .from(taskSubmissions)
    .where(eq(taskSubmissions.status, "approved"))
    .groupBy(taskSubmissions.userId);

  const paidOut = await db
    .select({ userId: walletTransactions.userId, totalPaid: sum(walletTransactions.amount) })
    .from(walletTransactions)
    .where(and(eq(walletTransactions.type, "withdrawal"), eq(walletTransactions.status, "completed")))
    .groupBy(walletTransactions.userId);

  const completedByUser = new Map(completedCounts.map((r) => [r.userId, r.completedTasks]));
  const paidByUser = new Map(paidOut.map((r) => [r.userId, Number(r.totalPaid ?? 0)]));

  const userIds = [...new Set([...completedByUser.keys(), ...paidByUser.keys()])];
  if (userIds.length === 0) return NextResponse.json([]);

  const profiles = await db.query.users.findMany({
    where: (fields, { inArray }) => inArray(fields.id, userIds),
  });
  const profileById = new Map(profiles.map((p) => [p.id, p]));

  const leaderboard = userIds
    .map((id) => {
      const profile = profileById.get(id);
      return {
        displayName: profile?.displayName ?? null,
        username: profile?.username ?? null,
        completedTasks: completedByUser.get(id) ?? 0,
        totalPaid: paidByUser.get(id) ?? 0,
        currency: profile?.currency ?? "KZT",
      };
    })
    .sort((a, b) => b.totalPaid - a.totalPaid || b.completedTasks - a.completedTasks)
    .slice(0, 100);

  return NextResponse.json(leaderboard);
}
