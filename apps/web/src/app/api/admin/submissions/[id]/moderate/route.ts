import { advertiserProfiles, taskSubmissions, tasks, users, walletTransactions } from "@ora/db";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";
import { hasAnyRole } from "../../../../../../lib/roles";

interface ModeratePayload {
  action: "approve" | "reject" | "revision";
  comment?: string;
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "moderator"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const submissionId = Number(id);
  const body = (await request.json()) as ModeratePayload;

  if (!["approve", "reject", "revision"].includes(body.action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  if (body.action !== "approve" && !body.comment?.trim()) {
    return NextResponse.json({ error: "comment is required for reject/revision" }, { status: 400 });
  }

  const submission = await db.query.taskSubmissions.findFirst({ where: eq(taskSubmissions.id, submissionId) });
  if (!submission) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (body.action !== "approve") {
    const [updated] = await db
      .update(taskSubmissions)
      .set({
        status: body.action === "reject" ? "rejected" : "needs_revision",
        reviewComment: body.comment ?? null,
        reviewedAt: new Date(),
        moderatedByTelegramId: user.telegramId,
      })
      .where(eq(taskSubmissions.id, submissionId))
      .returning();
    return NextResponse.json({ id: updated.id, status: updated.status });
  }

  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, submission.taskId) });
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  if (task.advertiserId) {
    const advertiser = await db.query.advertiserProfiles.findFirst({
      where: eq(advertiserProfiles.id, task.advertiserId),
    });
    if (advertiser && advertiser.balance < task.priceAmount) {
      return NextResponse.json({ error: "Advertiser balance insufficient" }, { status: 409 });
    }
  }

  const result = await db.transaction(async (tx) => {
    const [updatedSubmission] = await tx
      .update(taskSubmissions)
      .set({ status: "approved", reviewComment: null, reviewedAt: new Date(), moderatedByTelegramId: user.telegramId })
      .where(eq(taskSubmissions.id, submissionId))
      .returning();

    await tx
      .update(users)
      .set({ balance: sql`${users.balance} + ${task.priceAmount}`, updatedAt: new Date() })
      .where(eq(users.id, submission.userId));

    await tx.insert(walletTransactions).values({
      userId: submission.userId,
      type: "credit",
      amount: task.priceAmount,
      currency: task.currency,
      status: "completed",
      description: `Выполнение задания «${task.title}»`,
    });

    if (task.advertiserId) {
      await tx
        .update(advertiserProfiles)
        .set({ balance: sql`${advertiserProfiles.balance} - ${task.priceAmount}`, updatedAt: new Date() })
        .where(eq(advertiserProfiles.id, task.advertiserId));
    }

    return updatedSubmission;
  });

  return NextResponse.json({ id: result.id, status: result.status });
}
