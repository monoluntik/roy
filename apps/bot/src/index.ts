import { createBot } from "./bot/index.js";

const bot = createBot();

bot.catch((err) => {
  console.error("Bot error:", err);
});

await bot.start();
