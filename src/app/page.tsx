"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Cloud, Code2, Database, Download, Github, GitBranch, Linkedin, Mail, MoveUpRight, Smartphone, Sparkles } from "lucide-react";
import { CopyEmail } from "@/components/CopyEmail";
import { CinematicSections } from "@/components/CinematicSections";
import { CustomCursor } from "@/components/CustomCursor";
import { ImmersiveWorld } from "@/components/ImmersiveWorld";
import { MagneticLink } from "@/components/MagneticLink";
import { MotionInteractions } from "@/components/MotionInteractions";
import { PinnedProjectCarousel } from "@/components/PinnedProjectCarousel";
import { Preloader } from "@/components/Preloader";
import { Reveal } from "@/components/Reveal";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SiteHeader } from "@/components/SiteHeader";
import { SmoothScroll } from "@/components/SmoothScroll";
import { navigation, profile } from "@/data/profile";

const words = (text: string) => text.split(" ").map((word, index) => <span className="word" style={{ animationDelay: `${index * 35}ms` }} key={`${word}-${index}`}>{word}&nbsp;</span>);
const skillIcons = [Code2, Smartphone, Database, Cloud, GitBranch, Sparkles];

function ProjectLink({ title, label, url, primary = false }: { title: string; label: string; url: string; primary?: boolean }) {
  return <a className={`magnetic-link ${primary ? "magnetic-link--primary" : ""}`} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${title} ${label.toLowerCase()} (opens in a new tab)`}>{label}<ArrowUpRight size={15} /></a>;
}

export default function Home() {
  const [ready, setReady] = useState(false);
  const year = new Date().getFullYear();
  const jsonLd = { "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: profile.title, email: `mailto:${profile.email}`, address: { "@type": "PostalAddress", addressLocality: profile.location }, sameAs: [profile.github, profile.linkedin] };
  return <>
    {!ready && <Preloader onComplete={() => setReady(true)} />}
    <div className="creative-site" id="top">
      <SiteHeader />
      <SmoothScroll />
      <CustomCursor />
      <MotionInteractions />
      <CinematicSections />
      <ScrollProgress />
      <main>
        <section className="hero-scene" aria-labelledby="hero-title"><ImmersiveWorld /><div className="hero-scene__noise" /><div className="hero-scene__portrait"><Image src="/images/siddiq-hero.webp" alt="Portrait of Muhammad Siddiq Shah" width={315} height={365} priority sizes="(max-width: 900px) 240px, 315px" /></div><div className="hero-scene__content"><p className="kicker">{profile.location} / {profile.title}</p><h1 id="hero-title">Muhammad<br /><em>Siddiq Shah</em></h1><p className="hero-scene__lede">{profile.valueStatement}</p><div className="hero-scene__actions"><MagneticLink className="magnetic-link magnetic-link--primary" href="#projects">View Projects <ArrowDownRight size={16} /></MagneticLink><MagneticLink className="magnetic-link" href="/Muhammad_Siddiq_Shah_Resume.pdf">Download Resume <Download size={15} /></MagneticLink></div></div><div className="hero-scene__aside"><span className="status-dot" />{profile.AVAILABLE_FOR_WORK && <span>Available for full-stack work</span>}<span className="hero-scene__index">01 — 06</span></div><div className="scroll-cue"><span>Scroll to explore</span><span className="scroll-cue__line" /></div></section>

        <section id="about" className="story-section story-section--about"><div className="section-shell"><Reveal><p className="kicker">01 / About</p><h2 className="display-heading">{words("Building web and mobile products with clarity.")}</h2></Reveal><div className="about-grid"><Reveal delay={.1}><p className="section-copy">{profile.about[0]}</p></Reveal><Reveal delay={.16}><p className="section-copy section-copy--muted">{profile.about[1]}</p><div className="micro-line">React / Next.js / React Native / Node.js / PostgreSQL</div></Reveal></div></div></section>

        <section id="skills" className="skill-field"><div className="section-shell"><Reveal><div className="split-heading"><div><p className="kicker">02 / Skills</p><h2 className="display-heading display-heading--small">A working<br /><em>vocabulary.</em></h2></div><p className="section-copy section-copy--short">Every tool remains visible, readable, and grouped by where it belongs in the build.</p></div></Reveal><div className="skill-marquee" aria-label="Technology highlights">{[0, 1].map((row) => { const Icon = skillIcons[row * 3]; const items = profile.skills.slice(row * 3, row * 3 + 3).flatMap((skill) => skill.items); return <div className={`skill-marquee__row skill-marquee__row--${row + 1}`} key={row}><div className="skill-marquee__track">{[...items, ...items].map((item, index) => <span className="skill-marquee__item" key={`${item}-${index}`}><Icon size={15} />{item}</span>)}</div></div>; })}</div><div className="skill-orbit">{profile.skills.map((skill, index) => <Reveal delay={index * .04} className="skill-cluster" key={skill.group}><span className="skill-cluster__number">0{index + 1}</span><h3>{skill.group}</h3><div>{skill.items.map((item) => <span className="skill-chip" key={item}>{item}</span>)}</div></Reveal>)}</div></div></section>

        <section id="experience" className="timeline-section"><div className="section-shell"><Reveal><p className="kicker">03 / Experience</p><h2 className="display-heading">Work in <em>motion.</em></h2></Reveal><div className="timeline-list">{profile.experience.map((experience, index) => <Reveal delay={index * .1} className="timeline-item" key={experience.company}><div className="timeline-item__rail"><span>{String(index + 1).padStart(2, "0")}</span><i /></div><div className="timeline-item__body"><div className="timeline-item__meta"><span>{experience.dates}</span><span>{experience.company}</span></div><h3>{experience.role}</h3><ul>{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></div></Reveal>)}</div></div></section>

        <PinnedProjectCarousel projects={profile.projects} />

        <section id="education" className="education-section"><div className="section-shell"><Reveal><p className="kicker">05 / Education</p><h2 className="display-heading display-heading--small">Keep learning.<br /><em>Keep shipping.</em></h2></Reveal><div className="education-grid">{profile.education.map((item) => <Reveal className="education-block" key={item.title}><span className="kicker">Education</span><h3>{item.title}</h3><p>{item.school}</p><small>{item.detail}</small></Reveal>)}<Reveal className="education-block education-block--certs"><span className="kicker">Certifications</span><div>{profile.certifications.map((certificate) => <p key={certificate}><CheckCircle2 size={16} /> {certificate}</p>)}</div></Reveal></div></div></section>

        <section id="contact" className="contact-section"><div className="section-shell"><Reveal><p className="kicker">06 / Contact</p><h2 className="contact-heading"><span className="contact-heading__line">{words("Let's make")}</span><span className="contact-heading__line"><em>{words("something useful.")}</em></span></h2><p className="section-copy section-copy--short">For opportunities, collaborations, or a conversation about full-stack work, reach out by email.</p><MagneticLink className="magnetic-link magnetic-link--primary contact-cta" href={`mailto:${profile.email}`}><Mail size={17} /> Let&apos;s Work Together <ArrowUpRight size={16} /></MagneticLink><div className="contact-actions"><a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a><CopyEmail email={profile.email} /></div><div className="social-row"><a href={profile.github} target="_blank" rel="noopener noreferrer"><Github size={17} /> GitHub <MoveUpRight size={14} /></a><a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={17} /> LinkedIn <MoveUpRight size={14} /></a></div></Reveal></div></section>
      </main>
      <footer className="creative-footer"><span>© {year} {profile.name}</span><span>{profile.title} / {profile.location}</span><a href="#top">Back to top <ArrowUpRight size={14} /></a></footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  </>;
}
