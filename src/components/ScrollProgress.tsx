"use client";

import { useEffect, useRef } from "react";

export function ScrollProgress() {
  const fillRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      fill.style.transform = `scaleY(${window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, []);
  return <div className="scroll-progress" aria-hidden="true"><span ref={fillRef} /></div>;
}
