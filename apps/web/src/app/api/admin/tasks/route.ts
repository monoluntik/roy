import { advertiserProfiles, tasks } from "@ora/db";
import { desc, eq, inArray } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { hasAnyRole } from "../../../../lib/roles";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasAnyRole(user.role, ["admin", "superadmin", "moderator"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await db
    .select()
    .from(tasks)
    .where(inArray(tasks.status, ["pending_review"]))
    .orderBy(desc(tasks.createdAt));

  const advertiserIds = [...new Set(rows.map((t) => t.advertiserId).filter((id): id is number => id !== null))];
  const advertisers = advertiserIds.length
    ? await db.select().from(advertiserProfiles).where(inArray(advertiserProfiles.id, advertiserIds))
    : [];
  const advertiserById = new Map(advertisers.map((a) => [a.id, a]));

  return NextResponse.json(
    rows.map((t) => {
      const advertiser = t.advertiserId ? advertiserById.get(t.advertiserId) : undefined;
      return {
        id: t.id,
        title: t.title,
        description: t.description,
        requirements: t.requirements,
        platform: t.platform,
        priceAmount: t.priceAmount,
        currency: t.currency,
        slotsTotal: t.slotsTotal,
        slotsBooked: t.slotsBooked,
        audience: t.audience,
        status: t.status,
        moderatorComment: t.moderatorComment,
        expiresAt: t.expiresAt?.toISOString() ?? null,
        createdAt: t.createdAt.toISOString(),
        advertiser: { companyName: advertiser?.companyName ?? null, contactName: advertiser?.contactName ?? null },
      };
    }),
  );
}
