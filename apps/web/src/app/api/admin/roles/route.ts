import { users } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { hasAnyRole, type StaffRole } from "../../../../lib/roles";

interface GrantPayload {
  identifier: string;
  role: StaffRole;
}

const GRANTABLE_ROLES: StaffRole[] = ["none", "admin", "moderator", "cashier"];

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as GrantPayload;
  const identifier = body.identifier?.trim();

  if (!identifier || !GRANTABLE_ROLES.includes(body.role)) {
    return NextResponse.json({ error: "Invalid identifier or role" }, { status: 400 });
  }

  const target = identifier.startsWith("@")
    ? await db.query.users.findFirst({ where: (fields, { eq }) => eq(fields.username, identifier.slice(1)) })
    : /^\d+$/.test(identifier)
      ? await db.query.users.findFirst({ where: (fields, { eq }) => eq(fields.telegramId, BigInt(identifier)) })
      : null;

  if (!target) {
    return NextResponse.json({ error: "User not found — they must have opened the mini app at least once" }, { status: 404 });
  }

  if (target.role === "superadmin") {
    return NextResponse.json({ error: "Cannot change a super admin's role" }, { status: 403 });
  }

  const [updated] = await db
    .update(users)
    .set({ role: body.role, roleGrantedByTelegramId: user.telegramId, roleGrantedAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, target.id))
    .returning();

  return NextResponse.json({ id: updated.id, role: updated.role });
}
