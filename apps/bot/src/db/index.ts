import { createDb } from "@ora/db";
import { config } from "../config.js";

export const db = createDb(config.databaseUrl);
