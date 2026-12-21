"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/data/profile";

gsap.registerPlugin(ScrollTrigger);

const projectScreenshots = ["/projects/flynget.png", "/projects/webtracker.png", "/projects/real-estate.png"] as const;

export function PinnedProjectCarousel({ projects }: { projects: readonly Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const section = sectionRef.current; const track = trackRef.current;
    if (!section || !track) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top+=76",
          end: () => `+=${distance()}`,
          scrub: .45,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      return () => tween.kill();
    });
    return () => media.revert();
  }, []);
  return <>
    <section id="projects" className="project-intro"><div className="project-intro__inner"><div><p className="kicker">04 / Selected work</p><h2 className="display-heading">Products with<br /><em>presence.</em></h2></div><p className="section-copy section-copy--short">A horizontal passage through three products across marketplaces, analytics, and mobile delivery.</p></div></section>
    <section className="project-cinema" ref={sectionRef} aria-label="Selected projects carousel">
      <div className="project-track" ref={trackRef}>{projects.map((project, index) => <article className={`project-slide project-slide--${index + 1}`} key={project.title}>
      <div className="project-slide__visual"><div className="project-browser"><div className="project-browser__bar"><span /><span /><span /><small>{project.title}</small></div><div className="project-browser__screen"><Image src={projectScreenshots[index]} alt={`${project.title} website screenshot`} fill loading={index === 0 ? "eager" : "lazy"} unoptimized sizes="(max-width: 900px) 92vw, 46vw" /></div></div><span className="visual-index">0{index + 1} / 0{projects.length}</span><span className="visual-label">Authentic project view</span></div>
      <div className="project-slide__copy"><p className="project-slide__counter">Project 0{index + 1} / 0{projects.length}</p><h3>{project.title}</h3><p>{project.description}</p>{project.bullets.length > 0 && <ul>{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}<div className="tech-cloud">{project.stack.map((item) => <span key={item}>{item}</span>)}</div><div className="project-slide__links">{project.links.map((link, linkIndex) => <a className={linkIndex === 0 ? "magnetic-link magnetic-link--primary" : "magnetic-link"} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} ${link.label.toLowerCase()} (opens in a new tab)`} key={link.url}>{link.label === "Code" && <Github size={15} />}{link.label}<ArrowUpRight size={15} /></a>)}</div></div>
      </article>)}</div><div className="project-cinema__hint"><span>Scroll to move through the work</span><span className="project-cinema__progress" style={{ width: `${100 / projects.length}%` }} /></div>
    </section>
  </>;
}
