import { z } from "zod";
import { revalidatePath } from "next/cache";
import { contentSchema } from "@/data/content";
import { db, readContent } from "@/server/db";
import { login, logout, session, configured } from "@/server/auth";
import { body, json, limit, guard, check } from "@/server/http";
export const POST = guard(async (r) => {
  check(configured(), 503, "Admin unavailable");
  await limit(r, "login", 5);
  const v = z
    .object({
      password: z.string().min(1).max(256),
      otp: z.string().regex(/^\d{6}$/),
    })
    .parse(await body(r, 1024));
  await login(v.password, v.otp);
  return json({ ok: true });
});
export const DELETE = guard(async () => {
  const id = await session();
  check(id, 401, "Please sign in");
  await logout(id);
  return json({ ok: true });
});
export const GET = guard(async (r) => {
  check(await session(), 401, "Please sign in");
  const params = new URL(r.url).searchParams;
  const page = z.coerce
    .number()
    .int()
    .min(0)
    .max(10000)
    .parse(params.get("page") || 0);
  const query = z
    .string()
    .max(150)
    .parse(params.get("q") || "");
  const messages =
    await db()`select * from messages where strpos(lower(name||email||message),lower(${query}))>0 order by created desc limit 20 offset ${page * 20}`;
  const audit =
    await db()`select action,created from audit order by id desc limit 20`;
  const views =
    await db()`select path,sum(views) as count from traffic where day>current_date-30 group by path order by count desc limit 30`;
  return json({ ...(await readContent()), messages, audit, views });
});
export const PUT = guard(async (r) => {
  check(await session(), 401, "Please sign in");
  const { version, content } = z
    .object({ version: z.int().nonnegative(), content: contentSchema })
    .parse(await body(r, 2000000));
  const media = [
    content.intro.resume,
    ...content.certifications.map((c) => c.file),
    ...content.projects.map((p) => p.image),
  ];
  for (const file of media.filter(Boolean)) {
    const asset = file.startsWith("/api/")
      ? (await db()`select mime from media where id=${file.slice(11)}`)[0]
      : null;
    if (file.startsWith("/api/")) check(asset, 400, "Missing upload");
    const pdf = file.endsWith(".pdf") || asset?.mime === "application/pdf";
    if (file === content.intro.resume) check(pdf, 400, "Resume must be a PDF");
    if (content.projects.some((p) => p.image === file))
      check(!pdf, 400, "Use a project image");
  }
  await db().begin(async (sql) => {
    const saved =
      await sql`update portfolio set body=${JSON.stringify(content)}::jsonb,version=version+1 where id=1 and version=${version} returning version`;
    check(saved.length, 409, "Newer revision exists. Reload before saving.");
    await sql`insert into audit(action) values(${"Published revision " + (version + 1)})`;
  });
  revalidatePath("/", "layout");
  return json({ version: version + 1 });
});
