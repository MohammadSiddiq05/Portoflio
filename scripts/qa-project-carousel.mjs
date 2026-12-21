import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3000";
const viewports = [
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];
const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
await mkdir("screenshots/after/projects", { recursive: true });
const results = [];

for (const viewport of viewports) {
  const context = await browser.newContext({ viewport, reducedMotion: "no-preference" });
  const page = await context.newPage();
  await page.goto(baseURL, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.locator(".project-slide").first().waitFor();
  await page.waitForTimeout(1200);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });

  const geometry = await page.evaluate(() => {
    const carousel = document.querySelector(".project-cinema");
    const track = document.querySelector(".project-track");
    if (!carousel || !track) throw new Error("Carousel elements were not found");
    const top = carousel.getBoundingClientRect().top + window.scrollY;
    const start = top - 76;
    const distance = track.scrollWidth - carousel.clientWidth;
    const slides = [...document.querySelectorAll(".project-slide")];
    return { top, start, distance, slideWidth: slides[0].getBoundingClientRect().width, carouselHeight: carousel.getBoundingClientRect().height, slideCount: slides.length };
  });

  if (geometry.carouselHeight > viewport.height - 76 + 1) throw new Error(`${viewport.width}: carousel exceeds available viewport height`);
  const states = [];
  for (let index = 0; index < geometry.slideCount; index += 1) {
    await page.evaluate((y) => window.scrollTo(0, y), geometry.start + geometry.distance * index / (geometry.slideCount - 1));
    await page.waitForTimeout(1000);
    const state = await page.evaluate((index) => {
      const carousel = document.querySelector(".project-cinema");
      const slide = document.querySelectorAll(".project-slide")[index];
      const copy = slide.querySelector(".project-slide__copy");
      const progress = document.querySelector(".project-cinema__hint");
      const image = slide.querySelector(".project-browser__screen img");
      if (!carousel || !slide || !copy || !progress || !image) throw new Error("Project state elements were not found");
      const cr = carousel.getBoundingClientRect();
      const sr = slide.getBoundingClientRect();
      const copyRect = copy.getBoundingClientRect();
      const pr = progress.getBoundingClientRect();
      const content = [...slide.querySelectorAll("h3, p, ul, .tech-cloud, .project-slide__links")].map((element) => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; });
      const centered = Math.abs((sr.left + sr.right) / 2 - innerWidth / 2) < 3;
      const visible = sr.top >= 76 - 1 && sr.bottom <= innerHeight + 1;
      const contentVisible = content.every((r) => r.top >= sr.top && r.bottom <= sr.bottom && r.left >= sr.left && r.right <= sr.right);
      const noProgressOverlap = pr.top >= copyRect.bottom || pr.bottom <= copyRect.top;
      return { top: Math.round(sr.top), bottom: Math.round(sr.bottom), centered, visible, contentVisible, noProgressOverlap, copyOverflow: copy.scrollHeight > copy.clientHeight + 1, imageLoaded: image.complete && image.naturalWidth > 0, title: slide.querySelector("h3")?.textContent };
    }, index);
    if (!state.centered || !state.visible || !state.contentVisible || !state.noProgressOverlap || state.copyOverflow || !state.imageLoaded) throw new Error(`${viewport.width}: project ${index + 1} failed bounds ${JSON.stringify(state)}`);
    await page.screenshot({ path: `screenshots/after/projects/${viewport.width}-project-${index + 1}.png` });
    states.push(state);
  }

  await page.evaluate((y) => window.scrollTo(0, y), geometry.start + geometry.distance + 120);
  await page.waitForTimeout(500);
  const afterFinal = await page.evaluate(() => ({ carouselTop: Math.round(document.querySelector(".project-cinema").getBoundingClientRect().top), educationTop: Math.round(document.querySelector("#education").getBoundingClientRect().top), overflow: document.documentElement.scrollWidth > innerWidth, canvasPointerEvents: getComputedStyle(document.querySelector(".immersive-world")).pointerEvents }));
  if (afterFinal.carouselTop >= 76 || afterFinal.overflow || afterFinal.canvasPointerEvents !== "none") throw new Error(`${viewport.width}: final unpin or overflow check failed ${JSON.stringify(afterFinal)}`);

  await page.evaluate((y) => window.scrollTo(0, y), geometry.start + geometry.distance);
  await page.waitForTimeout(1000);
  const reverse = await page.evaluate(() => { const slide = document.querySelector(".project-slide:last-child").getBoundingClientRect(); return Math.abs((slide.left + slide.right) / 2 - innerWidth / 2) < 3; });
  if (!reverse) throw new Error(`${viewport.width}: reverse scroll did not restore the final centered project`);

  results.push({ viewport: `${viewport.width}x${viewport.height}`, geometry: { carouselHeight: Math.round(geometry.carouselHeight), distance: Math.round(geometry.distance), slideWidth: Math.round(geometry.slideWidth) }, projects: states.map((state) => state.title), afterFinal });
  await context.close();
}

console.log(JSON.stringify({ viewports: results, screenshots: viewports.length * 3 }, null, 2));
await browser.close();
