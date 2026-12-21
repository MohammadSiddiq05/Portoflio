"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    window.localStorage.setItem("theme", next);
    setTheme(next);
  }

  const light = theme === "light";
  return <button className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-line/60 text-secondary transition-colors duration-200 hover:border-mint hover:text-mint" onClick={toggleTheme} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} aria-pressed={light}>{light ? <Moon size={17} /> : <Sun size={17} />}</button>;
}
