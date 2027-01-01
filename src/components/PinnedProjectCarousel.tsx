"use client";
import { useState, useRef, useLayoutEffect } from "react";
import Image from "next/image";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/data/content";

const screenshotSizes: Record<string, [number, number]> = {
  "/projects/flynget.png": [1890, 874],
  "/projects/webtracker.png": [1891, 868],
  "/projects/real-estate.png": [1357, 979],
};

export function Preview({ project: p }: { project: Project }) {
  const [width, height] = screenshotSizes[p.image] ?? [1600, 900];
  return (
    <div className="project-slide__visual">
      <div
        className="project-browser"
        style={{ "--shot-ratio": width / height } as React.CSSProperties}
      >
        <div className="bar" aria-hidden="true">● ● ●</div>
        <div className="project-browser__screen">
          <Image
            width={width}
            height={height}
            unoptimized={p.image.startsWith("/api/")}
            sizes="(max-width: 960px) 90vw, 880px"
            src={p.image}
            alt={p.title + " website screenshot"}
          />
        </div>
      </div>
    </div>
  );
}
export function PinnedProjectCarousel({ projects }: { projects: Project[] }) {
  const [filter, set] = useState("All"),
    [active, select] = useState(0);
  const list = projects.filter(
    (p) => filter === "All" || p.stack.includes(filter),
  );
  const section = useRef<HTMLElement>(null),
    trigger = useRef<ScrollTrigger | null>(null);
  useLayoutEffect(() => {
    const root = section.current!;
    const track = root.querySelector<HTMLElement>(".project-track")!;
    const query = matchMedia(
      "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)",
    );
    let stop: (() => void) | undefined;
    let revision = 0;
    const update = async () => {
      const current = ++revision;
      stop?.();
      if (!query.matches || list.length < 2) return;
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (current !== revision) return;
      gsap.registerPlugin(ScrollTrigger);
      const scope = gsap.context(() => {
        const distance = () => track.scrollWidth - root.clientWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            pin: true,
            start: "top 76px",
            end: () => "+=" + distance(),
            invalidateOnRefresh: true,
            scrub: true,
            onUpdate: (t) => select(Math.round(t.progress * (list.length - 1))),
          },
        });
        trigger.current = tween.scrollTrigger!;
      });
      stop = () => {
        scope.revert();
        trigger.current = null;
      };
      ScrollTrigger.refresh();
    };
    update();
    query.addEventListener("change", update);
    return () => {
      revision++;
      query.removeEventListener("change", update);
      stop?.();
    };
  }, [filter, list.length]);
  function go(i: number) {
    const t = trigger.current;
    if (t && i >= 0 && i < list.length)
      window.scrollTo({
        top: t.start + ((t.end - t.start) * i) / (list.length - 1),
        behavior: "smooth",
      });
  }
  return (
    <>
      <section id="projects" className="wrap pad">
        <p className="label">04 / Selected work</p>
        <h2>
          Project <em>index.</em>
        </h2>
        <div className="filters">
          {[
            "All",
            ...new Set(
              projects
                .flatMap((p) => p.stack)
                .filter((t) =>
                  [
                    "Next.js",
                    "React",
                    "Node.js",
                    "TypeScript",
                    "React Native/Expo",
                  ].includes(t),
                ),
            ),
          ].map((t) => (
            <button
              key={t}
              aria-pressed={t === filter}
              onClick={() => {
                select(0);
                set(t);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </section>
      <section
        className={"project-cinema " + (list.length > 1 ? "multi" : "")}
        aria-label="Project showcase"
        ref={section}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1);
          if (e.key === "ArrowLeft") go(active - 1);
        }}
      >
        <div className="project-track">
          {list.map((p, i) => (
            <article
              key={p.slug}
              className="project-slide"
              onFocus={() => {
                if (trigger.current && i !== active) {
                  section.current!.scrollLeft = 0;
                  go(i);
                }
              }}
            >
              <Preview project={p} />
              <div className="project-slide__copy">
                <small>
                  0{i + 1} / {p.category}
                </small>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <ul>
                  {p.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="tech-cloud tags">
                  {p.stack.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
                <div className="project-slide__links links">
                  <a className="btn magnetic-link" href={"/projects/" + p.slug}>
                    Case study <ArrowUpRight size={16} />
                  </a>
                  {p.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="project-cinema__hint">
          <button
            aria-label="Previous project"
            disabled={!active}
            onClick={() => go(active - 1)}
          >
            <ArrowLeft />
          </button>
          <progress
            max={Math.max(1, list.length)}
            value={active + 1}
            aria-label="Current project"
          />
          <button
            aria-label="Next project"
            disabled={active === list.length - 1}
            onClick={() => go(active + 1)}
          >
            <ArrowRight />
          </button>
        </div>
      </section>
    </>
  );
}
