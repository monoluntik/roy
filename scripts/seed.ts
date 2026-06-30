import "dotenv/config";
import { createDb, tasks } from "@ora/db";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const db = createDb(databaseUrl);

const existing = await db.query.tasks.findFirst();
if (existing) {
  console.log("Tasks already seeded, skipping.");
  process.exit(0);
}

await db.insert(tasks).values({
  title: "Демо-задание — как это работает",
  description: "Снимите короткий Reels (15-30 секунд) с продуктом.\n\nВ кадре:\n- Упаковка продукта\n- Как вы используете продукт\n- Ваши впечатления",
  requirements:
    "В описании поста:\n- Хештег `#ORAdemo`\n- Упоминание `@oraoff_kz`\n\nДобавьте интересный хук в первые 3 секунды — это повысит охват. Готово — загружайте ссылку на пост.",
  platform: "instagram",
  priceAmount: 798,
  currency: "RUB",
  slotsTotal: 100,
  slotsBooked: 1,
  audience: "all",
  status: "active",
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
});

console.log("Seeded demo task.");
process.exit(0);
