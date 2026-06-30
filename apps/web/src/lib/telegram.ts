const BOT_API = "https://api.telegram.org/bot";

export interface InlineButton {
  text: string;
  url?: string;
  callback_data?: string;
}

export async function sendAdminMessage(text: string, buttons?: InlineButton[][]): Promise<void> {
  const botToken = process.env.BOT_TOKEN;
  const chatId = process.env.ADMIN_CHAT_ID;
  if (!botToken || !chatId) {
    console.warn("BOT_TOKEN or ADMIN_CHAT_ID not configured — skipping admin notification");
    return;
  }

  const res = await fetch(`${BOT_API}${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: buttons ? { inline_keyboard: buttons } : undefined,
    }),
  });

  if (!res.ok) {
    console.error("Failed to send admin chat notification:", await res.text());
  }
}

export function miniAppDeepLink(startParam: string): string {
  const botUsername = process.env.NEXT_PUBLIC_BOT_USERNAME;
  const appShortName = process.env.MINIAPP_SHORT_NAME;
  if (!botUsername || !appShortName) {
    return process.env.MINIAPP_URL ?? "";
  }
  return `https://t.me/${botUsername}/${appShortName}?startapp=${startParam}`;
}
