"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function CinematicSections() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let marqueeObserver: IntersectionObserver | null = null;
    const context = gsap.context(() => {
      const hero = document.querySelector(".hero-scene");
      if (hero) {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1, invalidateOnRefresh: true } });
        timeline.to(".hero-scene__content", { xPercent: -11, scale: .84, transformOrigin: "left center", ease: "none" }, 0).to(".hero-scene__portrait", { x: 90, y: -100, scale: .86, ease: "none" }, 0).to(".hero-scene__lede", { x: -35, opacity: .1, ease: "none" }, .12).to(".hero-scene__actions", { x: -55, opacity: .05, ease: "none" }, .2).to(".hero-scene__aside", { x: 40, opacity: .15, ease: "none" }, .1);
      }

      const about = document.querySelector(".story-section--about");
      if (about) {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: about, start: "top 78%", end: "bottom 24%", scrub: .8 } });
        timeline.fromTo(about.querySelectorAll(".display-heading .word"), { yPercent: 115, opacity: 0, clipPath: "inset(0 0 100% 0)" }, { yPercent: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", stagger: .08, ease: "power3.out" }, 0).fromTo(about.querySelectorAll(".about-grid > :first-child"), { x: -100, opacity: 0 }, { x: 0, opacity: 1, ease: "power3.out" }, .14).fromTo(about.querySelectorAll(".about-grid > :last-child"), { x: 100, opacity: 0 }, { x: 0, opacity: 1, ease: "power3.out" }, .22);
      }

      const skills = document.querySelector("#skills");
      if (skills) {
        const marquee = skills.querySelector<HTMLElement>(".skill-marquee");
        marqueeObserver = marquee ? new IntersectionObserver(([entry]) => marquee.classList.toggle("is-offscreen", !entry.isIntersecting), { rootMargin: "120px 0px" }) : null;
        if (marquee && marqueeObserver) marqueeObserver.observe(marquee);
        gsap.utils.toArray<HTMLElement>(skills.querySelectorAll(".skill-cluster")).forEach((cluster, index) => gsap.fromTo(cluster, { x: index % 2 ? 70 : -70, opacity: 0 }, { x: 0, opacity: 1, duration: .8, ease: "power3.out", scrollTrigger: { trigger: cluster, start: "top 88%", end: "top 55%", scrub: .7 } }));
        gsap.utils.toArray<HTMLElement>(skills.querySelectorAll(".skill-marquee__track")).forEach((track, index) => gsap.to(track, { xPercent: index % 2 ? 10 : -10, ease: "none", scrollTrigger: { trigger: skills, start: "top bottom", end: "bottom top", scrub: 1.2 } }));
      }

      const experience = document.querySelector("#experience");
      if (experience) {
        gsap.fromTo(experience.querySelector(".timeline-list"), { "--timeline-progress": 0 }, { "--timeline-progress": 1, ease: "none", scrollTrigger: { trigger: experience, start: "top 72%", end: "bottom 35%", scrub: .8 } });
        gsap.utils.toArray<HTMLElement>(experience.querySelectorAll(".timeline-item")).forEach((item, index) => { gsap.fromTo(item, { x: index % 2 ? 100 : -100, opacity: 0 }, { x: 0, opacity: 1, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 82%", end: "top 48%", scrub: .8 } }); gsap.fromTo(item.querySelectorAll("li"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, ease: "power2.out", scrollTrigger: { trigger: item, start: "top 72%", end: "top 42%", scrub: .7 } }); gsap.fromTo(item.querySelector(".timeline-item__rail span"), { scale: .5, opacity: .3 }, { scale: 1, opacity: 1, ease: "back.out(2)", scrollTrigger: { trigger: item, start: "top 78%", end: "top 58%", scrub: .6 } }); });
      }

      gsap.utils.toArray<HTMLElement>(document.querySelectorAll(".education-block")).forEach((card, index) => gsap.fromTo(card, { x: index === 0 ? -90 : index === 1 ? 90 : 0, y: index > 1 ? 60 : 0, rotateY: index === 0 ? -5 : index === 1 ? 5 : 0, opacity: 0 }, { x: 0, y: 0, rotateY: 0, opacity: 1, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 84%", end: "top 52%", scrub: .8 } }));

      const contact = document.querySelector("#contact");
      if (contact) {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: contact, start: "top 78%", end: "bottom 55%", scrub: .8 } });
        timeline.fromTo(contact.querySelectorAll(".contact-heading .word"), { yPercent: 100, opacity: 0, clipPath: "inset(0 0 100% 0)" }, { yPercent: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", stagger: .07, ease: "power3.out" }, 0).fromTo(contact.querySelector(".contact-cta"), { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: "power3.out" }, .3).fromTo(contact.querySelectorAll(".social-row a"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, ease: "power3.out" }, .4);
        gsap.fromTo(contact, { "--contact-glow": 0 }, { "--contact-glow": 1, ease: "none", scrollTrigger: { trigger: contact, start: "top bottom", end: "center center", scrub: 1 } });
      }
    });
    return () => { marqueeObserver?.disconnect(); context.revert(); };
  }, []);
  return null;
}
