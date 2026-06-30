import { users } from "@ora/db";
import { ne } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { hasAnyRole } from "../../../../lib/roles";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db.select().from(users).where(ne(users.role, "none"));

  return NextResponse.json(
    rows.map((u) => ({
      id: u.id,
      telegramId: u.telegramId.toString(),
      displayName: u.displayName,
      username: u.username,
      role: u.role,
    })),
  );
}
