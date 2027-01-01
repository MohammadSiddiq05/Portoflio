"use client";
import { lazy, Suspense, useState, useEffect } from "react";
const Scenes = lazy(() =>
  import("./CinematicSections").then((m) => ({ default: m.CinematicSections })),
);
const Scroll = lazy(() =>
  import("./SmoothScroll").then((m) => ({ default: m.SmoothScroll })),
);
export function DesktopMotion() {
  const [enabled, set] = useState(false);
  useEffect(() => {
    const query = matchMedia(
      "(min-width:760px) and (prefers-reduced-motion:no-preference)",
    );
    const update = () => set(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return enabled ? (
    <Suspense fallback={null}>
      <Scroll />
      <Scenes />
    </Suspense>
  ) : null;
}
