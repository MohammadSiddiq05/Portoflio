import Link from "next/link";
import { getPublic } from "@/server/content";
import { SiteHeader } from "@/components/SiteHeader";
export const metadata = {
  title: "Engineering notes",
  alternates: { canonical: "/notes" },
};
export const revalidate = 300;
export default async function Notes() {
  const { intro, posts } = await getPublic();
  return (
    <>
      <SiteHeader resume={intro.resume} />
      <main className="article" id="main">
        <span className="label">Notebook</span>
        <h1>
          Engineering notes<em>.</em>
        </h1>
        {posts.length ? (
          posts.map((p) => (
            <a key={p.slug} className="panel block" href={"/notes/" + p.slug}>
              <small>{p.topic}</small>
              <h2>{p.title} ↗</h2>
            </a>
          ))
        ) : (
          <>
            <p>
              No published notes yet. Explore the engineering decisions behind
              my projects in the meantime.
            </p>
            <Link className="btn" href="/#projects">
              View projects ↗
            </Link>
          </>
        )}
      </main>
    </>
  );
}
