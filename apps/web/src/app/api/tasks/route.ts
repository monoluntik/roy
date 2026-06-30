import { taskSubmissions, tasks } from "@ora/db";
import { and, eq, inArray, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../lib/auth";
import { db } from "../../../lib/db";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const activeTasks = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.status, "active"), or(eq(tasks.audience, "all"), eq(tasks.audience, user.accountType))));

  const submissions = activeTasks.length
    ? await db
        .select()
        .from(taskSubmissions)
        .where(
          and(
            eq(taskSubmissions.userId, user.id),
            inArray(
              taskSubmissions.taskId,
              activeTasks.map((t) => t.id),
            ),
          ),
        )
    : [];

  const submissionByTask = new Map(submissions.map((s) => [s.taskId, s.status]));

  return NextResponse.json(
    activeTasks.map((t) => ({
      id: t.id,
      title: t.title,
      platform: t.platform,
      priceAmount: t.priceAmount,
      currency: t.currency,
      slotsTotal: t.slotsTotal,
      slotsBooked: t.slotsBooked,
      expiresAt: t.expiresAt?.toISOString() ?? null,
      mySubmissionStatus: submissionByTask.get(t.id) ?? null,
    })),
  );
}
