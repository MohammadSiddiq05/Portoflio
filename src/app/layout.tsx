import { Extras } from "@/components/Extras";
import { assistantConfig } from "@/server/assistant";
import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import "./studio.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL || "https://siddiq-portfolio-gamma.vercel.app",
  ),
  title: {
    default: "Muhammad Siddiq Shah | Software Engineer",
    template: "%s · Muhammad Siddiq Shah",
  },
  description:
    "Full-stack web and mobile software engineering from Karachi. Explore projects, architecture and experience.",
  icons: { icon: "/favicon.svg" },
};
const themeScript = `(() => { try { const saved = localStorage.getItem("theme"); const theme = saved === "light" || saved === "dark" ? saved : (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; } catch (_) {} })()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <Extras assistant={assistantConfig()?.label} />
      </body>
    </html>
  );
}
