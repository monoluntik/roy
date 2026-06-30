import { tasks } from "@ora/db";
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
  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, Number(id)) });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const advertiser = task.advertiserId
    ? await db.query.advertiserProfiles.findFirst({ where: (fields, { eq }) => eq(fields.id, task.advertiserId!) })
    : null;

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
    audience: task.audience,
    status: task.status,
    moderatorComment: task.moderatorComment,
    expiresAt: task.expiresAt?.toISOString() ?? null,
    createdAt: task.createdAt.toISOString(),
    advertiser: { companyName: advertiser?.companyName ?? null, contactName: advertiser?.contactName ?? null },
  });
}
