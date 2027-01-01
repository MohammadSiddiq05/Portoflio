import postgres from "postgres";
import { readdir, readFile } from "node:fs/promises";
const url = process.env.MIGRATION_URL || process.env.DATABASE_URL;
if (!url) throw Error("Set MIGRATION_URL or DATABASE_URL");
const db = postgres(url, { max: 1, prepare: false });
try {
  await db.begin(async (sql) => {
    await sql`select pg_advisory_xact_lock(871001)`;
    await sql`create table if not exists portfolio_migrations(name text primary key, applied timestamptz default now())`;
    for (const file of (await readdir("migrations"))
      .filter((v) => v.endsWith(".sql"))
      .sort()) {
      if (
        (await sql`select name from portfolio_migrations where name=${file}`)
          .length
      )
        continue;
      await sql.unsafe(await readFile("migrations/" + file, "utf8"));
      await sql`insert into portfolio_migrations(name) values (${file})`;
      console.log("Applied", file);
    }
  });
} finally {
  await db.end();
}
