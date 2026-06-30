import { taskSubmissions, tasks } from "@ora/db";
import { and, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const taskId = Number(id);

  const existing = await db.query.taskSubmissions.findFirst({
    where: and(eq(taskSubmissions.taskId, taskId), eq(taskSubmissions.userId, user.id)),
  });
  if (existing) {
    return NextResponse.json({ error: "Already booked" }, { status: 409 });
  }

  const result = await db.transaction(async (tx) => {
    const [updatedTask] = await tx
      .update(tasks)
      .set({ slotsBooked: sql`${tasks.slotsBooked} + 1` })
      .where(and(eq(tasks.id, taskId), eq(tasks.status, "active"), sql`${tasks.slotsBooked} < ${tasks.slotsTotal}`))
      .returning();

    if (!updatedTask) return null;

    const [submission] = await tx
      .insert(taskSubmissions)
      .values({ taskId, userId: user.id })
      .returning();

    return submission;
  });

  if (!result) {
    return NextResponse.json({ error: "No free slots" }, { status: 409 });
  }

  return NextResponse.json({ id: result.id, status: result.status });
}
