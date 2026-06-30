import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "../../../lib/auth";
import { uploadFile } from "../../../lib/blob";

const ALLOWED_PREFIXES = new Set(["topup-proof", "payout-receipt"]);

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("file");
  const prefix = formData.get("prefix");

  if (!(file instanceof File) || typeof prefix !== "string" || !ALLOWED_PREFIXES.has(prefix)) {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
  }

  const url = await uploadFile(file, `${prefix}/${user.id}`);

  return NextResponse.json({ url });
}
