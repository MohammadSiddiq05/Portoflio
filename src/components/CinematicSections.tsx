"use client";
import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function CinematicSections() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", () => {
      const hero = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero-scene",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      hero
        .to(
          ".hero-scene__content",
          { yPercent: -16, opacity: 0.05, scale: 0.94, ease: "none" },
          0,
        )
        .to(
          ".visual",
          { yPercent: 16, rotate: 5, scale: 0.86, ease: "none" },
          0,
        );
      hero
        .to(
          ".hero-scene h1 b",
          { yPercent: -12, stagger: 0.045, duration: 0.32, ease: "none" },
          0,
        )
        .to(".portrait img", { scale: 1.07, duration: 0.5, ease: "none" }, 0);
      gsap.utils
        .toArray<HTMLElement>(
          ".about-grid article,.timeline-item,.education-block,main h2,#contact form",
        )
        .forEach((el, i) =>
          gsap.from(el, {
            x: el.tagName === "H2" ? 0 : i % 2 ? 32 : -32,
            y: 22,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 99%",
              end: "top 75%",
              scrub: true,
            },
          }),
        );
      gsap.to(".timeline-list", {
        "--timeline-progress": 1,
        scrollTrigger: {
          trigger: "#experience",
          start: "top center",
          end: "bottom center",
          scrub: true,
        },
      });
      const marquee = document.querySelector(".skill-marquee")!;
      const observer = new IntersectionObserver(([e]) =>
        marquee.classList.toggle("paused", !e.isIntersecting),
      );
      observer.observe(marquee);
      const ro = new ResizeObserver(() => ScrollTrigger.refresh(true));
      ro.observe(document.querySelector("#experience")!);
      ro.observe(document.querySelector("#skills")!);
      return () => {
        observer.disconnect();
        ro.disconnect();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
