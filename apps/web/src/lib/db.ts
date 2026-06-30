import { createDb } from "@ora/db";

const globalForDb = globalThis as unknown as { ora_db?: ReturnType<typeof createDb> };

export const db = globalForDb.ora_db ?? createDb(process.env.DATABASE_URL!);

if (process.env.NODE_ENV !== "production") {
  globalForDb.ora_db = db;
}
