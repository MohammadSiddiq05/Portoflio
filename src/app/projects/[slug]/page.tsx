import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublic } from "@/server/content";
import { SiteHeader } from "@/components/SiteHeader";
import { JsonLd } from "@/components/JsonLd";
import { Preview } from "@/components/PinnedProjectCarousel";
import { Diagram } from "@/components/Diagram";
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getPublic()).projects.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function read({ params }: Props) {
  const { slug } = await params;
  const c = await getPublic();
  const p = c.projects.find((v) => v.slug === slug);
  if (!p) notFound();
  return { c, p };
}
export async function generateMetadata(props: Props) {
  const { p } = await read(props);
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: "/projects/" + p.slug },
  };
}
export default async function Page(props: Props) {
  const { c, p } = await read(props);
  const s = p.study;
  return (
    <>
      <SiteHeader resume={c.intro.resume} />
      <main className="article" id="main">
        <JsonLd
          value={{
            "@type": "SoftwareSourceCode",
            name: p.title,
            description: p.description,
            image: p.image,
          }}
        />
        <Link href="/#projects">← Selected work</Link>
        <h1>{p.title}</h1>
        <p>{p.description}</p>
        <div className="links">
          {p.links.map((l) => (
            <a key={l.url} href={l.url}>
              {l.label} ↗
            </a>
          ))}
        </div>
        <Preview project={p} />
        <h2>The problem</h2>
        <p>{s.problem}</p>
        <h2>Product approach</h2>
        <p>{s.solution}</p>
        <h2>My work</h2>
        <ul>
          {(p.bullets.length ? p.bullets : [p.description]).map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <div className="tags">
          {p.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <h2>System architecture</h2>
        <Diagram
          slug={p.slug}
          layers={[s.client, s.api, s.data, s.access, s.deployment]}
        />
        {[
          ["Engineering tradeoffs", s.decision],
          ["Security considerations", s.access],
          ["Deployment context", s.deployment],
          ["Limitations", s.limits],
          ["Proposed next steps", s.next],
        ].map(([h, v]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{v}</p>
          </section>
        ))}
        <Link className="btn" href="/#projects">
          All projects
        </Link>
      </main>
    </>
  );
}
