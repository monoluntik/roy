import { topups } from "@ora/db";
import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

async function getAdvertiserProfileId(userId: number): Promise<number | null> {
  const profile = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.userId, userId),
  });
  return profile?.id ?? null;
}

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const advertiserId = await getAdvertiserProfileId(user.id);
  if (!advertiserId) return NextResponse.json([]);

  const rows = await db
    .select()
    .from(topups)
    .where(eq(topups.advertiserId, advertiserId))
    .orderBy(desc(topups.createdAt));

  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      amount: r.amount,
      currency: r.currency,
      proofFileUrl: r.proofFileUrl,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  );
}

interface CreatePayload {
  amount: number;
}

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const advertiserId = await getAdvertiserProfileId(user.id);
  if (!advertiserId) return NextResponse.json({ error: "Advertiser profile not found" }, { status: 404 });

  const body = (await request.json()) as CreatePayload;
  if (!body.amount || body.amount <= 0) {
    return NextResponse.json({ error: "amount must be positive" }, { status: 400 });
  }

  const advertiser = await db.query.advertiserProfiles.findFirst({
    where: (fields, { eq }) => eq(fields.id, advertiserId),
  });

  const [created] = await db
    .insert(topups)
    .values({ advertiserId, amount: body.amount, currency: advertiser!.currency, status: "awaiting_proof" })
    .returning();

  return NextResponse.json({ id: created.id, status: created.status });
}
