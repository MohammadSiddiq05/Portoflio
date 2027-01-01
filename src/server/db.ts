import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { integer, jsonb, pgTable } from "drizzle-orm/pg-core";
import { z } from "zod";
import { contentSchema, initial } from "@/data/content";
let pool: ReturnType<typeof postgres> | undefined;
export function db() {
  const url = z
    .url({ protocol: /^postgres(ql)?$/ })
    .parse(process.env.DATABASE_URL);
  return (pool ??= postgres(url, {
    max: 3,
    idle_timeout: 15,
    connect_timeout: 4,
    prepare: false,
    connection: { statement_timeout: 6000 },
  }));
}
const table = pgTable("portfolio", {
  id: integer().primaryKey(),
  version: integer().notNull(),
  body: jsonb(),
});
export async function readContent() {
  const [row] = await drizzle(db()).select().from(table).limit(1);
  return {
    version: row.version,
    content: row.body === null ? initial : contentSchema.parse(row.body),
  };
}
