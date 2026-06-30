import { advertiserProfiles } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { serializeAdvertiserProfile } from "../../../../lib/serialize";

async function getOrCreateAdvertiserProfile(userId: number) {
  const existing = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.userId, userId),
  });
  if (existing) return existing;

  const [created] = await db.insert(advertiserProfiles).values({ userId }).returning();
  return created;
}

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.userId, user.id),
  });

  return NextResponse.json(profile ? serializeAdvertiserProfile(profile) : null);
}

interface UpdatePayload {
  companyName?: string;
  contactName?: string;
  contactPhone?: string;
  currency?: "KZT" | "RUB" | "UZS";
  completeOnboarding?: boolean;
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await getOrCreateAdvertiserProfile(user.id);
  const body = (await request.json()) as UpdatePayload;

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (body.companyName !== undefined) update.companyName = body.companyName;
  if (body.contactName !== undefined) update.contactName = body.contactName;
  if (body.contactPhone !== undefined) update.contactPhone = body.contactPhone;
  if (body.currency !== undefined) update.currency = body.currency;
  if (body.completeOnboarding) update.onboardingCompletedAt = new Date();

  const [updated] = await db
    .update(advertiserProfiles)
    .set(update)
    .where(eq(advertiserProfiles.id, profile.id))
    .returning();

  return NextResponse.json(serializeAdvertiserProfile(updated));
}
