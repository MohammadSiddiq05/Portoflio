import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
await mkdir("screenshots/before", { recursive: true });
for (const width of [1440, 1920, 390]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript(() => localStorage.setItem("theme", "dark"));
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  await page.screenshot({ path: `screenshots/before/${width}-dark.png`, fullPage: true });
  await context.close();
}
await browser.close();
console.log("before screenshots captured: 1440, 1920, 390 dark");
