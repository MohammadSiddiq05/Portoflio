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
  function matches(a: string, b: string) {
    return (
      a === b ||
      (a === "MongoDB" && b === "MongoDB Atlas") ||
      (a === "PostgreSQL" && b === "Neon PostgreSQL")
    );
  }
  return (
    <>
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
