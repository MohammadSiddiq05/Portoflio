import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({ src: "./fonts/Arial.ttf", variable: "--font-geist" });
const mono = localFont({ src: "./fonts/Consolas.ttf", variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Muhammad Siddiq Shah | Full Stack Developer",
  description: "Portfolio of Muhammad Siddiq Shah, a Full Stack Developer from Karachi.",
  openGraph: { title: "Muhammad Siddiq Shah | Full Stack Developer", description: "Full Stack Developer from Karachi.", type: "website" },
  twitter: { card: "summary", title: "Muhammad Siddiq Shah | Full Stack Developer", description: "Full Stack Developer from Karachi." },
  icons: { icon: "/favicon.svg" },
};

const themeScript = `(() => { try { const saved = localStorage.getItem("theme"); const theme = saved === "light" || saved === "dark" ? saved : (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; } catch (_) {} })()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body className={`${geist.variable} ${mono.variable}`}>{children}</body></html>;
}
