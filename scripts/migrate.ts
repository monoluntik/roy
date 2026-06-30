import "dotenv/config";
import { createDb } from "@ora/db";
import { migrate } from "drizzle-orm/node-postgres/migrator";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const db = createDb(databaseUrl);

await migrate(db, { migrationsFolder: "./drizzle" });

console.log("Migrations applied.");
process.exit(0);
