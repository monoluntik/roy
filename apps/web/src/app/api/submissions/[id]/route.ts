import { taskSubmissions } from "@ora/db";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { miniAppDeepLink, sendAdminMessage } from "../../../../lib/telegram";

interface SubmitLinkPayload {
  submissionLink: string;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const submissionId = Number(id);
  const body = (await request.json()) as SubmitLinkPayload;

  if (!body.submissionLink) {
    return NextResponse.json({ error: "submissionLink is required" }, { status: 400 });
  }

  const [updated] = await db
    .update(taskSubmissions)
    .set({ submissionLink: body.submissionLink, submittedAt: new Date(), status: "active", reviewComment: null })
    .where(and(eq(taskSubmissions.id, submissionId), eq(taskSubmissions.userId, user.id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const task = await db.query.tasks.findFirst({ where: (fields, { eq }) => eq(fields.id, updated.taskId) });
  const who = user.displayName || user.username || `id ${user.telegramId}`;
  await sendAdminMessage(
    `✅ Выполнение отправлено на проверку\nОт: ${who}\nЗадание: «${task?.title ?? updated.taskId}»\nСсылка: ${updated.submissionLink}`,
    [[{ text: "Открыть модерацию", url: miniAppDeepLink(`msub_${updated.id}`) }]],
  );

  return NextResponse.json({ id: updated.id, status: updated.status, submissionLink: updated.submissionLink });
}
