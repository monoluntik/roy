import { taskSubmissions, tasks, users } from "@ora/db";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { hasAnyRole } from "../../../../lib/roles";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "moderator"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db
    .select({
      id: taskSubmissions.id,
      status: taskSubmissions.status,
      submissionLink: taskSubmissions.submissionLink,
      reviewComment: taskSubmissions.reviewComment,
      bookedAt: taskSubmissions.bookedAt,
      submittedAt: taskSubmissions.submittedAt,
      taskId: tasks.id,
      taskTitle: tasks.title,
      taskPlatform: tasks.platform,
      taskPriceAmount: tasks.priceAmount,
      taskCurrency: tasks.currency,
      userId: users.id,
      userDisplayName: users.displayName,
      userUsername: users.username,
    })
    .from(taskSubmissions)
    .innerJoin(tasks, eq(taskSubmissions.taskId, tasks.id))
    .innerJoin(users, eq(taskSubmissions.userId, users.id))
    .where(and(eq(taskSubmissions.status, "active"), isNotNull(taskSubmissions.submittedAt)))
    .orderBy(desc(taskSubmissions.submittedAt));

  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      status: r.status,
      submissionLink: r.submissionLink,
      reviewComment: r.reviewComment,
      bookedAt: r.bookedAt.toISOString(),
      submittedAt: r.submittedAt?.toISOString() ?? null,
      task: { id: r.taskId, title: r.taskTitle, platform: r.taskPlatform, priceAmount: r.taskPriceAmount, currency: r.taskCurrency },
      user: { id: r.userId, displayName: r.userDisplayName, username: r.userUsername },
    })),
  );
}
