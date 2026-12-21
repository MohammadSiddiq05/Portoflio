import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

await mkdir("screenshots/after/palette", { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
for (const theme of ["dark", "light"]) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.locator(".hero-scene").waitFor();
  await page.waitForTimeout(800);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  await page.locator(".hero-scene").screenshot({ path: `screenshots/after/palette/${theme}-hero.png` });
  await page.locator("#contact").screenshot({ path: `screenshots/after/palette/${theme}-contact.png` });
  const state = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, favicon: document.querySelector('link[rel="icon"]')?.getAttribute("href"), accent: getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim(), canvasPointerEvents: getComputedStyle(document.querySelector(".immersive-world")).pointerEvents }));
  if (state.theme !== theme || state.favicon !== "/favicon.svg" || state.canvasPointerEvents !== "none") throw new Error(`Palette validation failed: ${JSON.stringify(state)}`);
  await context.close();
}
console.log(JSON.stringify({ themes: ["dark", "light"], screenshots: 4, favicon: "/favicon.svg" }));
await browser.close();
