import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "../config.js";

const pool = new Pool({ connectionString: config.databaseUrl });
const db = drizzle(pool);

await migrate(db, { migrationsFolder: "../../drizzle" });
await pool.end();

console.log("Migrations applied.");
