import { Suspense } from "react";
import { GithubFeed } from "@/components/GithubFeed";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDown,
  Download,
  Github,
  Linkedin,
  MapPin,
  Plus,
  GraduationCap,
  Award,
} from "lucide-react";
import {
  siReact,
  siTypescript,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siDocker,
  siMongodb,
  siTailwindcss,
} from "simple-icons";
import { SiteHeader } from "@/components/SiteHeader";
import { Orbital } from "@/components/Orbital";
import { CustomCursor } from "@/components/CustomCursor";
import { MotionInteractions } from "@/components/MotionInteractions";
import { DesktopMotion } from "@/components/DesktopMotion";
import { PinnedProjectCarousel } from "@/components/PinnedProjectCarousel";
import { Skills } from "@/components/Skills";
import { CopyEmail } from "@/components/CopyEmail";
import { Contact } from "@/components/Contact";
import { getPublic } from "@/server/content";
import { JsonLd } from "@/components/JsonLd";
export const revalidate = 300;
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const {
    intro: p,
    skills,
    projects,
    experience,
    education,
    certifications,
    posts,
  } = await getPublic();
  const [first, ...last] = p.name.split(" ");
  const icons = [
    siReact,
    siTypescript,
    siNextdotjs,
    siNodedotjs,
    siPostgresql,
    siDocker,
    siMongodb,
    siTailwindcss,
  ].filter((icon) =>
    skills.some((s) => s.items.some((i) => i.startsWith(icon.title))),
  );
  return (
    <div id="top">
      <JsonLd
        value={{
          "@type": "Person",
          name: p.name,
          jobTitle: p.title,
          sameAs: [p.github, p.linkedin],
        }}
      />
      <SiteHeader home resume={p.resume} />
      <CustomCursor />
      <MotionInteractions />
      <DesktopMotion />
      <main id="main">
        <section className="hero-scene">
          <div className="wrap hero-inner">
            <div className="hero-scene__content">
              <div className="eyebrow">
                <i />
                Software Engineer
              </div>
              <h1>
                {[first, last.join(" ")].filter(Boolean).map((s, i) => (
                  <span key={i}>
                    <b>
                      {s}
                      {i === 1 && <em>.</em>}
                    </b>
                  </span>
                ))}
              </h1>
              <p className="hero-scene__lede">
                {p.summary} {p.interest}
              </p>
              <div className="actions">
                <a className="btn magnetic-link" href="#projects">
                  View projects <ArrowUpRight size={19} />
                </a>
                <a
                  download
                  className="btn secondary magnetic-link"
                  href={p.resume}
                >
                  Download resume <Download size={17} />
                </a>
              </div>
            </div>
            <div
              className="visual"
              role="img"
              aria-label={"Portrait of " + p.name}
            >
              <Orbital />
            </div>
            <div className="hero-foot between">
              <a href="#about">
                <ArrowDown size={17} />
                Scroll to explore
              </a>
              <div className="location">
                <MapPin size={15} />
                {p.location}, Pakistan
              </div>
              {p.available && (
                <span>
                  <i className="dot" />
                  Available for work
                </span>
              )}
              <div>
                <a aria-label="GitHub" href={p.github}>
                  <Github size={20} />
                </a>
                <a aria-label="LinkedIn" href={p.linkedin}>
                  <Linkedin size={20} />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section id="about" className="band">
          <div className="wrap pad">
            <p className="label">01 / About</p>
            <h2>
              From product planning
              <br /> to <em>production.</em>
            </h2>
            <div className="about-grid">
              {p.about.map((v, i) => (
                <article key={i}>
                  <span className="label">
                    {i ? "Product & process" : p.title}
                  </span>
                  <p>{v}</p>
                </article>
              ))}
              <article>
                <span className="label">Now exploring</span>
                <p>{p.interest}</p>
                <Link href="/notes">Engineering notes ↗</Link>
              </article>
            </div>
          </div>
        </section>
        <section id="skills" className="pad">
          <div className="wrap">
            <p className="label">02 / Skills</p>
            <h2>
              Engineering <em>toolkit.</em>
            </h2>
            <div className="skill-marquee" aria-hidden>
              {[0, 1].map((k) => (
                <div key={k}>
                  {icons.map((icon) => (
                    <span key={icon.slug}>
                      <svg viewBox="0 0 24 24" width="28" fill="currentColor">
                        <path d={icon.path} />
                      </svg>
                      {icon.title}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <Skills
              skills={skills}
              work={experience.flatMap((e) => e.stack)}
              projects={projects.map(({ slug, title, stack }) => ({
                slug,
                title,
                stack,
              }))}
            />
          </div>
        </section>
        <section id="experience" className="band">
          <div className="wrap pad">
            <p className="label">03 / Experience</p>
            <h2>
              Work <em>history.</em>
            </h2>
            <div className="timeline-list">
              {experience.map((e, i) => (
                <details className="timeline-item" open={i === 0} key={i}>
                  <summary>
                    <small>{e.dates}</small>
                    <span>
                      {e.role}
                      <b>{e.company}</b>
                    </span>
                    <Plus />
                  </summary>
                  <ul>
                    {e.bullets.map((v) => (
                      <li key={v}>{v}</li>
                    ))}
                  </ul>
                  <div className="tags">
                    {e.stack.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
        <PinnedProjectCarousel projects={projects} />
        <section id="education" className="band">
          <div className="wrap pad">
            <p className="label">05 / Education</p>
            <h2>
              Study & <em>training.</em>
            </h2>
            <div className="education-grid">
              {education.map((e) => (
                <details open key={e.title} className="education-block">
                  <summary>
                    <GraduationCap />
                    {e.title}
                    <Plus />
                  </summary>
                  <p>{e.school}</p>
                  <small>{e.detail}</small>
                </details>
              ))}
            </div>
            <div className="certs">
              {certifications.map((c) => (
                <div key={c.title}>
                  <Award />
                  {c.file ? (
                    <a href={c.file} target="_blank" rel="noreferrer">
                      {c.title} ↗
                    </a>
                  ) : (
                    c.title
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="lab" className="wrap pad lab-feature">
          <div>
            <span className="label">Interactive / 06 experiments</span>
            <h2>
              Engineering <em>Lab.</em>
            </h2>
            <p>
              Take a server offline, follow a request or inspect a vector
              search. Each experiment runs in your browser with simulated data.
            </p>
            <div className="links">
              <Link prefetch={false} href="/lab" className="btn">
                Open lab ↗
              </Link>
              <Link href="/recruiter">Recruiter view ↗</Link>
            </div>
          </div>
          <div className="trace-art">
            {[
              "Load balancing",
              "Redis cache",
              "Rate limiting",
              "API lifecycle",
              "Database index",
              "AI retrieval",
            ].map((name, i) => (
              <a href={"/lab#demo-" + (i + 1)} key={name}>
                <span>0{i + 1}</span>
                {name} ↗
              </a>
            ))}
          </div>
        </section>
        <Suspense
          fallback={
            <a className="wrap block" href={p.github}>
              GitHub ↗
            </a>
          }
        >
          <GithubFeed />
        </Suspense>
        {posts.length > 0 && (
          <section className="wrap pad">
            <h2>
              <Link href="/notes">Latest notes ↗</Link>
            </h2>
            {posts.slice(0, 3).map((n) => (
              <p key={n.slug}>
                <a href={"/notes/" + n.slug}>{n.title}</a>
              </p>
            ))}
          </section>
        )}
        <section id="contact" className="wrap pad split">
          <div>
            <p className="label">06 / Contact</p>
            <h2>
              Let’s work <br />
              <em>together.</em>
            </h2>
            <a href={"mailto:" + p.email}>{p.email}</a>{" "}
            <CopyEmail email={p.email} />
            <div className="links">
              <a href={p.github}>GitHub ↗</a>
              <a href={p.linkedin}>LinkedIn ↗</a>
              <a download href={p.resume}>
                Resume ↓
              </a>
            </div>
          </div>
          <Contact email={p.email} />
        </section>
      </main>
      <footer className="wrap between">
        © {new Date().getFullYear()} {p.name}
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
