"use client";

import { useEffect, useState } from "react";

export function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const image = new window.Image();
    const finish = () => {
      if (cancelled) return;
      setProgress(100);
      window.setTimeout(() => {
        setLeaving(true);
        window.setTimeout(onComplete, 520);
      }, 180);
    };
    image.onload = finish;
    image.onerror = finish;
    image.src = "/images/siddiq-hero.webp";
    document.fonts?.ready.then(() => { if (image.complete) finish(); });
    return () => { cancelled = true; };
  }, [onComplete]);

  return <div className={`preloader ${leaving ? "preloader--leaving" : ""}`} aria-label="Loading portfolio" role="status"><div className="preloader__top"><span>MS / 2026</span><span>{String(progress).padStart(3, "0")}%</span></div><div className="preloader__mark">MS<span>.</span></div><div className="preloader__bottom"><span>Full Stack Developer</span><span>Karachi</span></div><div className="preloader__line"><span style={{ width: `${progress}%` }} /></div></div>;
}
