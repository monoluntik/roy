import { Bot } from "grammy";
import { config } from "../config.js";
import { registerAdminHandlers } from "./handlers/admin.js";
import { registerNavigationHandlers } from "./handlers/navigation.js";
import { registerStartHandlers } from "./handlers/start.js";
import { registerTopupHandlers } from "./handlers/topups.js";

export function createBot(): Bot {
  const bot = new Bot(config.botToken);

  registerStartHandlers(bot);
  registerNavigationHandlers(bot);
  registerAdminHandlers(bot);
  registerTopupHandlers(bot);

  return bot;
}
