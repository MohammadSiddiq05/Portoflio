import { createHash } from "node:crypto";
import { ZodError } from "zod";
import { db } from "./db";
export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function check(
  ok: unknown,
  status: number,
  message: string,
): asserts ok {
  if (!ok) throw new Failure(status, message);
}
export function json(val: unknown, status = 200) {
  return Response.json(val, {
    status,
    headers: { "Cache-Control": "private,no-store" },
  });
}
export function guard(fn: (r: Request) => Promise<Response>) {
  return async (r: Request) => {
    try {
      if (r.method !== "GET") {
        const origin = process.env.SITE_URL || new URL(r.url).origin;
        check(r.headers.get("origin") === origin, 403, "Origin denied");
      }
      return await fn(r);
    } catch (e) {
      if (e instanceof Failure) return json({ error: e.message }, e.status);
      if (e instanceof ZodError || e instanceof SyntaxError)
        return json({ error: "Invalid input" }, 400);
      console.error(
        JSON.stringify({
          event: "request_failed",
          code: e instanceof Error && "code" in e ? e.code : "unknown",
          kind: e instanceof Error ? e.name : "error",
          path: new URL(r.url).pathname,
        }),
      );
      return json({ error: "Service temporarily unavailable" }, 503);
    }
  };
}
export async function bytes(r: Request, max: number) {
  check(Number(r.headers.get("content-length")) <= max, 413, "Too large");
  const reader = r.body?.getReader();
  check(reader, 400, "Missing data");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await reader.cancel();
      throw new Failure(413, "Too large");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
export async function body(r: Request, max = 24000) {
  check(
    r.headers.get("content-type")?.startsWith("application/json"),
    415,
    "Expected JSON",
  );
  return JSON.parse((await bytes(r, max)).toString());
}
export const hash = (text: string) =>
  createHash("sha256").update(text).digest("hex");
export async function limit(r: Request, action: string, max: number) {
  check(process.env.DATABASE_URL, 503, "Database unavailable");
  const addr = process.env.VERCEL
    ? r.headers.get("x-vercel-forwarded-for")
    : process.env.TRUST_PROXY === "true"
      ? r.headers.get("x-real-ip")
      : "local";
  const key = hash(action + ":" + addr + ":" + Math.floor(Date.now() / 60000));
  const [row] =
    await db()`insert into quota values (${key},1,now()+interval '2 minutes') on conflict(bucket) do update set hits=quota.hits+1 returning hits`;
  if (Math.random() < 0.03) await db()`delete from quota where expires<now()`;
  check(row.hits <= max, 429, "Please try again in a minute");
}
