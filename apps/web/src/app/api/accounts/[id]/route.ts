import { bloggerAccounts, socialAccounts } from "@ora/db";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const accountId = Number(id);
  const kind = request.nextUrl.searchParams.get("kind");

  if (kind === "blogger") {
    await db
      .delete(bloggerAccounts)
      .where(and(eq(bloggerAccounts.id, accountId), eq(bloggerAccounts.userId, user.id)));
  } else {
    await db
      .delete(socialAccounts)
      .where(and(eq(socialAccounts.id, accountId), eq(socialAccounts.userId, user.id)));
  }

  return new NextResponse(null, { status: 204 });
}
