import { taskSubmissions, tasks } from "@ora/db";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { hasAnyRole } from "../../../../lib/roles";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const taskId = Number(id);

  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, taskId) });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const submission = await db.query.taskSubmissions.findFirst({
    where: and(eq(taskSubmissions.taskId, taskId), eq(taskSubmissions.userId, user.id)),
  });

  const canView = task.status === "active" || !!submission || hasAnyRole(user.role, ["admin", "superadmin", "moderator"]);
  if (!canView) return NextResponse.json({ error: "Not found" }, { status: 404 });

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
    expiresAt: task.expiresAt?.toISOString() ?? null,
    mySubmissionStatus: submission?.status ?? null,
    mySubmissionId: submission?.id ?? null,
    mySubmissionLink: submission?.submissionLink ?? null,
    mySubmissionComment: submission?.reviewComment ?? null,
  });
}
