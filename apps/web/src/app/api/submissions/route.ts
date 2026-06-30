import { taskSubmissions, tasks } from "@ora/db";
import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../lib/auth";
import { db } from "../../../lib/db";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
    })
    .from(taskSubmissions)
    .innerJoin(tasks, eq(taskSubmissions.taskId, tasks.id))
    .where(eq(taskSubmissions.userId, user.id))
    .orderBy(desc(taskSubmissions.bookedAt));

  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      status: r.status,
      submissionLink: r.submissionLink,
      reviewComment: r.reviewComment,
      bookedAt: r.bookedAt.toISOString(),
      submittedAt: r.submittedAt?.toISOString() ?? null,
      task: {
        id: r.taskId,
        title: r.taskTitle,
        platform: r.taskPlatform,
        priceAmount: r.taskPriceAmount,
        currency: r.taskCurrency,
      },
    })),
  );
}
