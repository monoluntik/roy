import { bloggerAccounts, socialAccounts } from "@ora/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../lib/auth";
import { db } from "../../../lib/db";

export async function GET(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [social, blogger] = await Promise.all([
    db.select().from(socialAccounts).where(eq(socialAccounts.userId, user.id)),
    db.select().from(bloggerAccounts).where(eq(bloggerAccounts.userId, user.id)),
  ]);

  return NextResponse.json({
    social: social.map((a) => ({ id: a.id, platform: a.platform, handle: a.handle, connected: a.connected })),
    blogger: blogger.map((a) => ({ id: a.id, platform: a.platform, handle: a.handle })),
  });
}

interface ConnectPayload {
  kind: "social" | "blogger";
  platform: string;
  handle: string;
}

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as ConnectPayload;
  if (!body.platform || !body.handle) {
    return NextResponse.json({ error: "platform and handle are required" }, { status: 400 });
  }

  if (body.kind === "blogger") {
    const [row] = await db
      .insert(bloggerAccounts)
      .values({ userId: user.id, platform: body.platform, handle: body.handle })
      .onConflictDoUpdate({
        target: [bloggerAccounts.userId, bloggerAccounts.platform],
        set: { handle: body.handle },
      })
      .returning();

    return NextResponse.json({ id: row.id, platform: row.platform, handle: row.handle });
  }

  const [row] = await db
    .insert(socialAccounts)
    .values({ userId: user.id, platform: body.platform, handle: body.handle, connected: true, connectedAt: new Date() })
    .onConflictDoUpdate({
      target: [socialAccounts.userId, socialAccounts.platform],
      set: { handle: body.handle, connected: true, connectedAt: new Date() },
    })
    .returning();

  return NextResponse.json({ id: row.id, platform: row.platform, handle: row.handle, connected: row.connected });
}
