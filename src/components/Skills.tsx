"use client";
import { useState } from "react";
import type { Content } from "@/data/content";
export function Skills({
  skills,
  work,
  projects,
}: {
  skills: Content["skills"];
  work: string[];
  projects: { slug: string; title: string; stack: string[] }[];
}) {
  const [filter, set] = useState("All");
  const [node, select] = useState(0);
  const current = skills[node];
  const descriptions: Record<string, string> = {
    "Frontend engineering":
      "From the browser to native screens, these libraries shape how people interact with a product.",
    "Backend engineering":
      "Request handling, service logic and live connections.",
    Databases: "Persistent records and the tools used to query them.",
    "DevOps & Cloud":
      "Packaging, continuous delivery and runtime environments.",
    "Software architecture":
      "How services communicate and divide responsibility.",
    "AI & machine learning": "Learning how models and agents use information.",
    "Application & AI security":
      "Exploring permissions and boundaries for agents and tools.",
  };
  function matches(a: string, b: string) {
    return (
      a === b ||
      (a === "MongoDB" && b === "MongoDB Atlas") ||
      (a === "PostgreSQL" && b === "Neon PostgreSQL")
    );
  }
  return (
    <>
      {current && (
        <details className="universe">
          <summary>
            Explore technology connections <span>＋</span>
          </summary>
          <div className="skill-map">
            <div className="lab-tabs">
              {skills.map((s, i) => (
                <button
                  key={s.group}
                  aria-pressed={i === node}
                  onClick={() => select(i)}
                >
                  {s.group}
                </button>
              ))}
            </div>
            <div className="map-info" aria-live="polite">
              <h3>{current.group}</h3>
              <p>
                {descriptions[current.group] ||
                  "Tools in my development workflow."}
              </p>
              <div className="branches">
                {current.items.map((item) => {
                  const linked = projects.filter((p) =>
                    p.stack.some(
                      (t) =>
                        matches(item, t) ||
                        (item === "Real-time messaging" && t === "Socket.IO") ||
                        (item === "React.js" && t === "React"),
                    ),
                  );
                  return (
                    <div key={item}>
                      <b>{item}</b>
                      <small>
                        {work.includes(item) ? "Professional" : current.status}
                      </small>
                      {linked.map((p) => (
                        <a href={"/projects/" + p.slug} key={p.slug}>
                          {p.title} ↗
                        </a>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </details>
      )}
      <div className="filters">
        {["All", "Professional", "Practice", "Learning"].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="skill-grid">
        {skills.map((s) => {
          const items = s.items.filter(
            (i) =>
              filter === "All" ||
              filter === (work.includes(i) ? "Professional" : s.status),
          );
          if (!items.length) return null;
          return (
            <article className="skill-cluster" key={s.group}>
              <h3>{s.group}</h3>
              <div className="tags">
                {items.map((i) => (
                  <span className="skill-chip" key={i}>
                    {i}
                  </span>
                ))}
              </div>
              <div className="links">
                {s.status === "Learning"
                  ? "Learning"
                  : projects
                      .filter((p) =>
                        p.stack.some((t) => items.some((i) => matches(i, t))),
                      )
                      .map((p) => (
                        <a key={p.slug} href={"/projects/" + p.slug}>
                          {p.title} ↗
                        </a>
                      ))}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
