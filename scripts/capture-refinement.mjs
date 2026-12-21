import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

await mkdir("screenshots/after/refinement", { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
const page = await browser.newPage({ viewport: { width: 1440, height: 700 } });
await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle", timeout: 60000 });
await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
const geometry = await page.evaluate(() => {
  const section = document.querySelector("#projects");
  const track = document.querySelector(".project-track");
  if (!section || !track) throw new Error("Projects geometry not found");
  const start = section.getBoundingClientRect().top + window.scrollY - 76;
  const distance = Math.max(0, track.scrollWidth - section.clientWidth);
  return { start, travel: Math.max(distance, window.innerHeight * .85), count: document.querySelectorAll(".project-slide").length };
});

for (const id of ["hero", "about", "skills", "experience", "projects", "education", "contact"]) {
  const selector = id === "hero" ? ".hero-scene" : `#${id}`;
  await page.locator(selector).screenshot({ path: `screenshots/after/refinement/${id}.png` });
}

for (let index = 0; index < geometry.count; index += 1) {
  await page.evaluate((y) => window.scrollTo(0, y), geometry.start + geometry.travel * index / (geometry.count - 1));
  await page.waitForTimeout(250);
  await page.locator("#projects").screenshot({ path: `screenshots/after/refinement/project-${index + 1}.png` });
}

console.log(JSON.stringify({ screenshots: 10, viewport: "1440x700", ...geometry }));
await browser.close();
