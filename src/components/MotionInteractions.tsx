"use client";

import { useEffect } from "react";

export function MotionInteractions() {
  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let activeTilt: HTMLElement | null = null;
    let activeMagnetic: HTMLElement | null = null;
    let latestEvent: PointerEvent | null = null;
    let frame = 0;
    const reset = (element: HTMLElement | null) => {
      if (!element) return;
      element.style.removeProperty("--tilt-x");
      element.style.removeProperty("--tilt-y");
      element.style.removeProperty("--magnetic-x");
      element.style.removeProperty("--magnetic-y");
      element.classList.remove("is-tilting", "is-magnetic");
    };
    const render = () => {
      frame = 0;
      const event = latestEvent;
      if (!event) return;
      const target = event.target as HTMLElement;
      const tilt = target.closest(
        "[data-tilt], .project-browser",
      ) as HTMLElement | null;
      const magnetic = target.closest(".magnetic-link") as HTMLElement | null;
      if (activeTilt !== tilt) {
        reset(activeTilt);
        activeTilt = tilt;
      }
      if (activeMagnetic !== magnetic) {
        reset(activeMagnetic);
        activeMagnetic = magnetic;
      }
      if (tilt) {
        const rect = tilt.getBoundingClientRect();
        tilt.style.setProperty(
          "--tilt-x",
          `${((event.clientY - rect.top) / rect.height - 0.5) * -4}deg`,
        );
        tilt.style.setProperty(
          "--tilt-y",
          `${((event.clientX - rect.left) / rect.width - 0.5) * 5}deg`,
        );
        tilt.classList.add("is-tilting");
      }
      if (magnetic) {
        const rect = magnetic.getBoundingClientRect();
        magnetic.style.setProperty(
          "--magnetic-x",
          `${(event.clientX - rect.left - rect.width / 2) * 0.1}px`,
        );
        magnetic.style.setProperty(
          "--magnetic-y",
          `${(event.clientY - rect.top - rect.height / 2) * 0.1}px`,
        );
        magnetic.classList.add("is-magnetic");
      }
    };
    const move = (event: PointerEvent) => {
      latestEvent = event;
      if (!frame) frame = requestAnimationFrame(render);
    };
    const leave = () => {
      latestEvent = null;
      reset(activeTilt);
      reset(activeMagnetic);
      activeTilt = null;
      activeMagnetic = null;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      reset(activeTilt);
      reset(activeMagnetic);
    };
  }, []);
  return null;
}
