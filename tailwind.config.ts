import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--color-bg) / <alpha-value>)",
        paper: "rgb(var(--color-surface) / <alpha-value>)",
        mint: "rgb(var(--color-accent) / <alpha-value>)",
        violet: "rgb(var(--color-accent-secondary) / <alpha-value>)",
        primary: "rgb(var(--color-primary) / <alpha-value>)",
        secondary: "rgb(var(--color-secondary) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        "surface-alt": "rgb(var(--color-surface-alt) / <alpha-value>)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255, 99, 71, .18), 0 20px 50px rgba(0, 0, 0, .18)",
      },
    },
  },
  plugins: [],
};

export default config;
