import { users } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { serializeUser } from "../../../../lib/serialize";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json(serializeUser(user));
}

interface UpdatePayload {
  languageCode?: "ru" | "en" | "kk" | "uz";
  displayName?: string;
  phone?: string;
  gender?: "male" | "female";
  age?: number;
  city?: string;
  currency?: "KZT" | "RUB" | "UZS";
  accountType?: "user" | "blogger";
  themePreference?: "auto" | "light" | "dark";
  activeProfile?: "consumer" | "advertiser";
  acceptTerms?: boolean;
  completeOnboarding?: boolean;
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as UpdatePayload;

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (body.languageCode !== undefined) update.languageCode = body.languageCode;
  if (body.displayName !== undefined) update.displayName = body.displayName;
  if (body.phone !== undefined) update.phone = body.phone;
  if (body.gender !== undefined) update.gender = body.gender;
  if (body.age !== undefined) update.age = body.age;
  if (body.city !== undefined) update.city = body.city;
  if (body.currency !== undefined) update.currency = body.currency;
  if (body.accountType !== undefined) update.accountType = body.accountType;
  if (body.themePreference !== undefined) update.themePreference = body.themePreference;
  if (body.activeProfile !== undefined) update.activeProfile = body.activeProfile;
  if (body.acceptTerms) update.acceptedTermsAt = new Date();
  if (body.completeOnboarding) update.onboardingCompletedAt = new Date();

  const [updated] = await db.update(users).set(update).where(eq(users.id, user.id)).returning();

  return NextResponse.json(serializeUser(updated));
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await db.delete(users).where(eq(users.id, user.id));

  return new NextResponse(null, { status: 204 });
}
