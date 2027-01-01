import { body, check, guard, json, limit } from "@/server/http";
import { db } from "@/server/db";
import { z } from "zod";
import { getPublic } from "@/server/content";
export const POST = guard(async (r) => {
  check(process.env.NEXT_PUBLIC_ANALYTICS === "true", 404, "Disabled");
  await limit(r, "view", 40);
  const { path } = z
    .object({ path: z.string().max(160) })
    .parse(await body(r, 512));
  const c = await getPublic();
  check(
    [
      "/",
      "/notes",
      ...c.posts.map((p) => "/notes/" + p.slug),
      ...c.projects.map((p) => "/projects/" + p.slug),
    ].includes(path),
    400,
    "Unknown page",
  );
  await db()`insert into traffic(path) values(${path}) on conflict(day,path) do update set views=traffic.views+1`;
  return json({ ok: true });
});
