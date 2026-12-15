import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { config } from "../config.js";
import * as schema from "./schema.js";

const sql = postgres(config.DATABASE_URL, {
  max: config.NODE_ENV === "development" ? 5 : 10,
  prepare: false,
});

export const db = drizzle(sql, { schema });

export async function closeDatabase(): Promise<void> {
  await sql.end({ timeout: 5 });
}
