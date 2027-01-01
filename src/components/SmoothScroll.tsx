"use client";

import { useLayoutEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const media = gsap.matchMedia();
    media.add(
      "(pointer:fine) and (prefers-reduced-motion:no-preference)",
      () => {
        const lenis = new Lenis({
          lerp: 0.18,
          anchors: true,
          autoRaf: false,
          prevent: () => !!document.querySelector("dialog[open]"),
        });
        const tick = (t: number) => lenis.raf(t * 1000);
        const update = () => ScrollTrigger.update();
        lenis.on("scroll", update);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      },
    );
    return () => media.revert();
  }, []);
  return null;
}
