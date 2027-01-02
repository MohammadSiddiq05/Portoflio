import { getPublic } from "@/server/content";
import { SiteHeader } from "@/components/SiteHeader";
import { Shell } from "./Shell";
export const metadata = {
  title: "Developer terminal",
  alternates: { canonical: "/terminal" },
};
export const revalidate = 300;
export default async function Terminal() {
  const {
    intro: p,
    skills,
    experience,
    projects,
    education,
  } = await getPublic();
  return (
    <>
      <SiteHeader resume={p.resume} />
      <main className="wrap studio" id="main">
        <span className="label">Interactive / Browser only</span>
        <h1>
          Developer <em>terminal.</em>
        </h1>
        <Shell
          commands={{
            whoami: [
              [p.name + " · " + p.title + " · " + p.location, "/#about"],
              [p.summary, "/recruiter"],
            ],
            skills: skills.map((s) => [
              s.group + " · " + s.status + " — " + s.items.join(", "),
              "/#skills",
            ]),
            experience: experience.map((e) => [
              e.role + " · " + e.company + " · " + e.dates,
              "/#experience",
            ]),
            projects: projects.map((v) => [
              v.title + " · " + v.description,
              "/projects/" + v.slug,
            ]),
            education: education.map((e) => [
              e.title + " · " + e.school,
              "/#education",
            ]),
            resume: [["Download resume", p.resume]],
            contact: [
              [p.email, "mailto:" + p.email],
              ["Contact form", "/#contact"],
            ],
            github: [[p.github, p.github]],
            lab: [["Engineering Lab", "/lab"]],
          }}
        />
      </main>
    </>
  );
}
