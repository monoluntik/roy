import { tasks } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../../../lib/auth";
import { db } from "../../../../../../lib/db";
import { hasAnyRole } from "../../../../../../lib/roles";

interface ModeratePayload {
  action: "approve" | "reject" | "revision";
  comment?: string;
}

const STATUS_BY_ACTION = {
  approve: "active",
  reject: "rejected",
  revision: "needs_revision",
} as const;

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "moderator"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await request.json()) as ModeratePayload;

  if (!STATUS_BY_ACTION[body.action]) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  if (body.action !== "approve" && !body.comment?.trim()) {
    return NextResponse.json({ error: "comment is required for reject/revision" }, { status: 400 });
  }

  const [updated] = await db
    .update(tasks)
    .set({
      status: STATUS_BY_ACTION[body.action],
      moderatorComment: body.comment ?? null,
      moderatedByTelegramId: user.telegramId,
      moderatedAt: new Date(),
    })
    .where(eq(tasks.id, Number(id)))
    .returning();

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ id: updated.id, status: updated.status });
}
