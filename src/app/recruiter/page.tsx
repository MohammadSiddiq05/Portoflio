import { getPublic } from "@/server/content";
import { SiteHeader } from "@/components/SiteHeader";
export const metadata = {
  title: "Recruiter overview",
  alternates: { canonical: "/recruiter" },
};
export const revalidate = 300;
export default async function Recruiter() {
  const {
    intro: p,
    skills,
    experience,
    projects,
    education,
    certifications,
  } = await getPublic();
  return (
    <>
      <SiteHeader resume={p.resume} />
      <main id="main" className="wrap brief">
        <span className="label">
          {p.title} / {p.location}
        </span>
        <h1>{p.name}</h1>
        <p>
          {p.summary} {p.interest}
        </p>
        <div className="links">
          <a className="btn" href={p.resume} download>
            Resume ↓
          </a>
          <a href={"mailto:" + p.email}>{p.email}</a>
          <a href={p.github}>GitHub ↗</a>
          <a href={p.linkedin}>LinkedIn ↗</a>
        </div>
        <section>
          <h2>Experience</h2>
          {experience.map((e) => (
            <article key={e.company + e.role}>
              <small>{e.dates}</small>
              <h3>
                {e.role} · {e.company}
              </h3>
              <ul>
                {e.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p>{e.stack.join(" · ")}</p>
            </article>
          ))}
        </section>
        <section>
          <h2>Technical skills</h2>
          {skills.map((s) => (
            <div key={s.group}>
              <strong>
                {s.group}
                {s.status === "Learning" ? " · Learning" : ""}
              </strong>
              <p>{s.items.join(", ")}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>Selected projects</h2>
          {projects.map((v) => (
            <article key={v.slug}>
              <h3>
                <a href={"/projects/" + v.slug}>{v.title} ↗</a>
              </h3>
              <p>{v.description}</p>
              <small>{v.stack.join(" · ")}</small>
            </article>
          ))}
        </section>
        <section>
          <h2>Education & training</h2>
          {education.map((e) => (
            <article key={e.title}>
              <h3>{e.title}</h3>
              <p>
                {e.school} · {e.detail}
              </p>
            </article>
          ))}
          <ul>
            {certifications.map((c) => (
              <li key={c.title}>
                {c.file ? <a href={c.file}>{c.title} ↗</a> : c.title}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
