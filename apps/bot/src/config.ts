import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const config = {
  botToken: required("BOT_TOKEN"),
  databaseUrl: required("DATABASE_URL"),
  miniAppUrl: required("MINIAPP_URL"),
  miniAppShortName: process.env.MINIAPP_SHORT_NAME,
  offerUrl: required("OFFER_URL"),
  privacyUrl: required("PRIVACY_URL"),
  communityChatUrl: required("COMMUNITY_CHAT_URL"),
  supportUrl: required("SUPPORT_URL"),
  adminChatId: process.env.ADMIN_CHAT_ID,
  superAdminIds: (process.env.SUPERADMIN_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => BigInt(id)),
};
