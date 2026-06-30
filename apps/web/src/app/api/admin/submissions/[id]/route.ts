import { taskSubmissions, tasks, users } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";
import { hasAnyRole } from "../../../../../lib/roles";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "moderator"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const submission = await db.query.taskSubmissions.findFirst({ where: eq(taskSubmissions.id, Number(id)) });
  if (!submission) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, submission.taskId) });
  const submitter = await db.query.users.findFirst({ where: eq(users.id, submission.userId) });

  return NextResponse.json({
    id: submission.id,
    status: submission.status,
    submissionLink: submission.submissionLink,
    reviewComment: submission.reviewComment,
    bookedAt: submission.bookedAt.toISOString(),
    submittedAt: submission.submittedAt?.toISOString() ?? null,
    task: task
      ? { id: task.id, title: task.title, platform: task.platform, priceAmount: task.priceAmount, currency: task.currency }
      : null,
    user: submitter
      ? { id: submitter.id, displayName: submitter.displayName, username: submitter.username }
      : null,
  });
}
