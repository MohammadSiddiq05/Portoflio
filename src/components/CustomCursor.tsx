"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    if (!cursor || !ring) return;
    let x = -100; let y = -100; let ringX = x; let ringY = y; let frame = 0; let running = false;
    const animate = () => {
      ringX += (x - ringX) * .18; ringY += (y - ringY) * .18;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`; ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      if (Math.abs(x - ringX) > .1 || Math.abs(y - ringY) > .1) frame = requestAnimationFrame(animate); else running = false;
    };
    const move = (event: PointerEvent) => { x = event.clientX; y = event.clientY; if (!running) { running = true; frame = requestAnimationFrame(animate); } };
    const over = (event: PointerEvent) => { const element = (event.target as HTMLElement).closest("a, button, .skill-chip, .tech-cloud span, .project-browser"); document.body.classList.toggle("cursor-active", Boolean(element)); document.body.classList.toggle("cursor-project", Boolean(element?.classList.contains("project-browser"))); };
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerover", over, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); window.removeEventListener("pointerover", over); document.body.classList.remove("cursor-active", "cursor-project"); };
  }, []);
  return <><span ref={cursorRef} className="custom-cursor" aria-hidden="true" /><span ref={ringRef} className="custom-cursor__ring" aria-hidden="true" /></>;
}
