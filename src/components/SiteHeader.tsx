import { getPublic } from "@/server/content";
import { assistantConfig } from "@/server/assistant";
import { Navigation } from "./Navigation";
export async function SiteHeader(props: { resume: string; home?: boolean }) {
  const { projects } = await getPublic();
  return (
    <Navigation
      {...props}
      projects={projects.map(({ title, slug }) => ({ title, slug }))}
      assistant={!!assistantConfig()}
    />
  );
}
