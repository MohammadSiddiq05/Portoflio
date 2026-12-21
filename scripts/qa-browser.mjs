import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
const errors = [];
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

await page.goto(baseURL, { waitUntil: "domcontentloaded" });
await page.getByAltText("Portrait of Muhammad Siddiq Shah").waitFor();
await page.evaluate(() => localStorage.setItem("theme", "dark"));
await page.reload({ waitUntil: "domcontentloaded" });
await page.getByAltText("Portrait of Muhammad Siddiq Shah").waitFor();
const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
await page.getByRole("button", { name: "Switch to light theme" }).click();
await page.waitForTimeout(250);
const light = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, background: getComputedStyle(document.body).backgroundColor }));
if (light.theme !== "light" || light.background === before) throw new Error(`theme toggle failed: ${JSON.stringify({ before, light })}`);
await page.reload({ waitUntil: "domcontentloaded" });
await page.getByAltText("Portrait of Muhammad Siddiq Shah").waitFor();
if (await page.evaluate(() => document.documentElement.dataset.theme) !== "light") throw new Error("theme persistence failed");
await page.getByRole("button", { name: "Switch to dark theme" }).click();
await page.waitForTimeout(250);
const dark = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, background: getComputedStyle(document.body).backgroundColor }));
if (dark.theme !== "dark" || dark.background === light.background) throw new Error(`dark theme toggle failed: ${JSON.stringify({ light, dark })}`);

const activeLink = () => page.locator('a[aria-current="location"]').textContent();
await page.evaluate(() => window.scrollTo(0, 0));
if (await page.locator('a[aria-current="location"]').count() !== 0) throw new Error("a nav link is active at scrollY=0");
for (const id of ["about", "skills", "experience", "projects", "education", "contact"]) {
  await page.locator(`#${id}`).evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 120));
  await page.waitForTimeout(120);
  const active = await activeLink();
  if (active?.toLowerCase() !== id) throw new Error(`scroll-spy expected ${id}, got ${active}`);
}
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(120);
if ((await activeLink())?.toLowerCase() !== "contact") throw new Error("Contact is not active at the bottom");

const expectedLinks = [
  "https://www.flynget.com/",
  "https://flynget-mobile-application.vercel.app",
  "https://web-tracker-smoky.vercel.app/",
  "https://github.com/MohammadSiddiq05/real-state-app",
];
for (const url of expectedLinks) {
  if (await page.locator(`a[href="${url}"]`).count() !== 1) throw new Error(`missing project link: ${url}`);
}

async function revealPage(targetPage) {
  await targetPage.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(300, innerHeight * .8)) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 120));
  });
}

await mkdir("screenshots/after", { recursive: true });
for (const theme of ["dark", "light"]) {
  for (const width of [390, 768, 1440, 1920]) {
    const screenshotContext = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await screenshotContext.addInitScript((value) => localStorage.setItem("theme", value), theme);
    const screenshotPage = await screenshotContext.newPage();
    await screenshotPage.goto(baseURL, { waitUntil: "domcontentloaded" });
    await screenshotPage.getByAltText("Portrait of Muhammad Siddiq Shah").waitFor();
    await screenshotPage.waitForTimeout(500);
    await revealPage(screenshotPage);
    const checks = await screenshotPage.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    }));
    if (checks.theme !== theme || checks.overflow) throw new Error(`viewport check failed at ${width}/${theme}: ${JSON.stringify(checks)}`);
    await screenshotPage.getByAltText("Portrait of Muhammad Siddiq Shah").waitFor();
    await screenshotPage.screenshot({ path: `screenshots/after/${width}-${theme}.png`, fullPage: true });
    await screenshotContext.close();
  }
}

if (errors.length) throw new Error(`browser errors: ${errors.join(" | ")}`);
console.log(JSON.stringify({ themeToggle: "passed", persistence: "passed", scrollSpy: "passed", projectLinks: "passed", overflow: "passed", screenshots: 8, backgrounds: { before, light: light.background, dark: dark.background } }, null, 2));
await context.close();
await browser.close();
