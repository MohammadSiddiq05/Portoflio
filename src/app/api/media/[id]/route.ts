import { db } from "@/server/db";
import { guard, check } from "@/server/http";
import { z } from "zod";
export const GET = guard(async (r) => {
  const id = z.uuid().parse(new URL(r.url).pathname.split("/").pop());
  const [asset] = await db()`select mime,bytes from media where id=${id}`;
  check(asset, 404, "Media unavailable");
  return new Response(new Uint8Array(asset.bytes), {
    headers: {
      "Content-Type": asset.mime,
      "Content-Disposition":
        asset.mime === "application/pdf"
          ? "attachment; filename=document.pdf"
          : "inline",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
});
