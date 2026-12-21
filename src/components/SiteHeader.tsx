"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation, profile } from "@/data/profile";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = navigation.map((item) => document.getElementById(item.toLowerCase())).filter((section): section is HTMLElement => Boolean(section));
    const links = Array.from(navRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    let frame = 0;
    const update = () => {
      frame = 0;
      if (window.scrollY < 100) { links.forEach((link) => { link.classList.remove("is-active"); link.removeAttribute("aria-current"); }); return; }
      const trigger = window.innerHeight * .33;
      let current = "";
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= trigger) current = section.id;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = "contact";
      links.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${current}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule, { passive: true }); return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, []);
  return <header className="creative-header"><a className="creative-header__brand" href="#top">MS<span>.</span></a><nav ref={navRef} className="creative-header__nav" aria-label="Primary navigation">{navigation.map((item) => <a href={`#${item.toLowerCase()}`} key={item}>{item}</a>)}</nav><div className="creative-header__tools"><ThemeToggle /><button className="menu-button" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button></div>{open && <div className="menu-panel"><p className="kicker">Navigation / {profile.title}</p>{navigation.map((item, index) => <a href={`#${item.toLowerCase()}`} onClick={() => setOpen(false)} key={item}><span>0{index + 1}</span>{item}</a>)}</div>}</header>;
}
