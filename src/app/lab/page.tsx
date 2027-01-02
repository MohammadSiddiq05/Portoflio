import { SiteHeader } from "@/components/SiteHeader";
import { getPublic } from "@/server/content";
import { Bench } from "./Bench";
export const metadata = {
  title: "Engineering Lab",
  alternates: { canonical: "/lab" },
};
export const revalidate = 300;
export default async function Lab() {
  const { intro } = await getPublic();
  return (
    <>
      <SiteHeader resume={intro.resume} />
      <main className="wrap studio" id="main">
        <span className="label">Systems / interactive</span>
        <h1>
          Engineering <em>Lab.</em>
        </h1>
        <Bench />
      </main>
    </>
  );
}
