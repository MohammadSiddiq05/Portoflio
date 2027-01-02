import { getPublic } from "@/server/content";
export const revalidate = 300;
export default async function sitemap() {
  const { projects, posts } = await getPublic();
  return [
    "",
    "/notes",
    "/lab",
    "/recruiter",
    "/terminal",
    ...projects.map((p) => "/projects/" + p.slug),
    ...posts.map((p) => "/notes/" + p.slug),
  ].map((path) => ({
    url:
      (process.env.SITE_URL || "https://siddiq-portfolio-gamma.vercel.app") +
      path,
  }));
}
