import sharp from "sharp";
import { session } from "@/server/auth";
import { db } from "@/server/db";
import { bytes, json, limit, guard, check, Failure } from "@/server/http";
export const POST = guard(async (r) => {
  check(await session(), 401, "Please sign in");
  await limit(r, "upload", 12);
  let data: Buffer = await bytes(r, 4000000);
  const pdf = r.headers.get("content-type") === "application/pdf";
  if (pdf) {
    const source = data.toString("latin1");
    check(
      source.startsWith("%PDF-") &&
        source.trimEnd().endsWith("%%EOF") &&
        !/\/(JavaScript|JS|Launch|OpenAction|EmbeddedFile|RichMedia|AA)\b/i.test(
          source,
        ),
      400,
      "Invalid or active PDF",
    );
  } else {
    check(
      ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        r.headers.get("content-type") || "",
      ),
      415,
      "Unsupported upload type",
    );
    try {
      const image = sharp(data, {
        limitInputPixels: 18000000,
        failOn: "error",
      });
      check(
        ["jpeg", "png", "webp", "avif", "heif"].includes(
          (await image.metadata()).format || "",
        ),
        415,
        "Unsupported image",
      );
      data = await image
        .rotate()
        .resize({ width: 2000, withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer();
    } catch (e) {
      if (e instanceof Failure) throw e;
      throw new Failure(400, "Invalid or oversized image");
    }
    check(data.length <= 4000000, 413, "Encoded image too large");
  }
  const id = crypto.randomUUID();
  await db().begin(async (sql) => {
    await sql`insert into media values(${id},${pdf ? "application/pdf" : "image/webp"},${data})`;
    await sql`insert into audit(action) values(${"Uploaded " + id})`;
  });
  return json({ url: "/api/media/" + id }, 201);
});
