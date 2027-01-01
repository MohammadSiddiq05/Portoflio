import { z } from "zod";
import { db } from "@/server/db";
import { body, json, limit, guard, check } from "@/server/http";
export const POST = guard(async (r) => {
  const key = process.env.TURNSTILE_SECRET;
  check(
    key && process.env.NEXT_PUBLIC_CONTACT === "true",
    503,
    "Contact form offline",
  );
  await limit(r, "contact", 4);
  const data = z
    .object({
      id: z.uuid(),
      email: z.email().max(254),
      name: z.string().trim().min(1).max(80),
      message: z.string().trim().min(8).max(4000),
      "cf-turnstile-response": z.string().min(1).max(2048),
    })
    .parse(await body(r));
  const { id, email, name, message } = data;
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: key,
        response: data["cf-turnstile-response"],
      }),
      signal: AbortSignal.timeout(5000),
    },
  );
  const verified = await response.json();
  check(
    response.ok &&
      verified.success &&
      verified.action === "contact" &&
      verified.hostname === new URL(r.headers.get("origin")!).hostname,
    403,
    "Verification failed",
  );
  const rows =
    await db()`insert into messages(id,email,name,message) values(${id},${email},${name},${message}) on conflict do nothing returning id`;
  if (
    rows.length &&
    process.env.RESEND_API_KEY &&
    process.env.MAIL_FROM &&
    process.env.MAIL_TO
  ) {
    for (let i = 0; i < 2; i++) {
      try {
        const sent = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + process.env.RESEND_API_KEY,
            "Content-Type": "application/json",
            "Idempotency-Key": id,
          },
          body: JSON.stringify({
            from: process.env.MAIL_FROM,
            to: process.env.MAIL_TO,
            reply_to: email,
            subject: "Portfolio inquiry",
            text: [name, email, message].join("\n"),
          }),
          signal: AbortSignal.timeout(4000),
        });
        if (sent.ok) {
          await db()`update messages set delivered=true where id=${id}`;
          break;
        }
        if (sent.status < 500) {
          console.warn(
            JSON.stringify({ event: "mail_rejected", status: sent.status }),
          );
          break;
        }
      } catch {
        console.warn(JSON.stringify({ event: "mail_unavailable" }));
      }
      if (i === 0)
        await new Promise((resolve) => setTimeout(resolve, 300 * 2 ** i));
    }
  }
  return json({ saved: true }, rows.length ? 201 : 200);
});
