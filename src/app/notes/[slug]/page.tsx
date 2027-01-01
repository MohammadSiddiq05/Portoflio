import Link from "next/link";
import { getPublic } from "@/server/content";
import { notFound } from "next/navigation";
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getPublic()).posts.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function read({ params }: Props) {
  const { slug } = await params;
  const p = (await getPublic()).posts.find((v) => v.slug === slug);
  if (!p) notFound();
  return p;
}
export async function generateMetadata(props: Props) {
  const p = await read(props);
  return {
    title: p.title,
    description: p.body.slice(0, 155),
    alternates: { canonical: "/notes/" + p.slug },
  };
}
export default async function Note(props: Props) {
  const p = await read(props);
  return (
    <main className="article">
      <Link href="/notes">← Notes</Link>
      <h1>{p.title}</h1>
      <small>{p.topic}</small>
      <p className="whitespace-pre-wrap">{p.body}</p>
    </main>
  );
}
