"use client";

import { useLayoutEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: .14,
      smoothWheel: true,
      wheelMultiplier: .92,
      syncTouch: false,
      autoRaf: false,
    });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    let frame = 0;
    const raf = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
    frame = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(frame); lenis.off("scroll", onScroll); lenis.destroy(); };
  }, []);
  return null;
}
