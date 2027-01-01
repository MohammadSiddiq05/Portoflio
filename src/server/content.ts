import { cache } from "react";
import { initial, publicContent } from "@/data/content";
import { readContent } from "./db";
export const getPublic = cache(async () => {
  if (process.env.DATABASE_URL)
    try {
      return publicContent((await readContent()).content);
    } catch {
      console.error(JSON.stringify({ event: "content_fallback" }));
    }
  return publicContent(initial);
});
