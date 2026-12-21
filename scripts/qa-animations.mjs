import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
const baseURL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3000";
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
const page = await context.newPage();
await mkdir("screenshots/after/animations", { recursive: true });
await page.goto(baseURL, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.locator(".hero-scene__portrait").waitFor();
await page.waitForTimeout(1600);
await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });

const scrollToSection = async (id, offset = 220) => {
  await page.locator(id).evaluate((element, value) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY + value), offset);
  await page.waitForTimeout(900);
};
const transform = (selector) => page.locator(selector).first().evaluate((element) => getComputedStyle(element).transform);
const changed = (before, after) => before !== after && after !== "none";
const results = {};

const heroBefore = await transform(".hero-scene__content");
await scrollToSection(".hero-scene", 260);
const heroAfter = await transform(".hero-scene__content");
results.heroExit = changed(heroBefore, heroAfter);
await page.screenshot({ path: "screenshots/after/animations/01-hero-exit.png" });

await scrollToSection("#about", 160);
results.aboutDirectional = { heading: await transform("#about .display-heading .word"), left: await transform("#about .about-grid > :first-child"), right: await transform("#about .about-grid > :last-child") };
await page.screenshot({ path: "screenshots/after/animations/02-about.png" });

await scrollToSection("#skills", 180);
results.skillsMarquee = { rowOne: await transform("#skills .skill-marquee__row--1 .skill-marquee__track"), rowTwo: await transform("#skills .skill-marquee__row--2 .skill-marquee__track"), chips: await page.locator("#skills .skill-chip").count() };
await page.screenshot({ path: "screenshots/after/animations/03-skills.png" });

await scrollToSection("#experience", 180);
results.experience = { timelineProgress: await page.locator("#experience .timeline-list").evaluate((element) => getComputedStyle(element).getPropertyValue("--timeline-progress")), first: await transform("#experience .timeline-item:first-child"), second: await transform("#experience .timeline-item:nth-child(2)") };
await page.screenshot({ path: "screenshots/after/animations/04-experience.png" });

await scrollToSection("#education", 180);
results.education = { first: await transform("#education .education-block:first-child"), second: await transform("#education .education-block:nth-child(2)"), certifications: await transform("#education .education-block--certs") };
await page.screenshot({ path: "screenshots/after/animations/05-education.png" });

await scrollToSection("#contact", 180);
results.contact = { heading: await transform("#contact .contact-heading .word"), button: await transform("#contact .contact-cta"), social: await transform("#contact .social-row a:first-child") };
await page.screenshot({ path: "screenshots/after/animations/06-contact.png" });

await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(900);
const reverseY = await page.evaluate(() => window.scrollY);
await page.evaluate((y) => window.scrollTo(0, y - 500), reverseY);
await page.waitForTimeout(900);
results.reverseScroll = (await page.evaluate((y) => window.scrollY, reverseY)) < reverseY;
if (!results.heroExit || !results.aboutDirectional.heading || !results.skillsMarquee.rowOne || !results.experience.timelineProgress || !results.education.first || !results.contact.heading || !results.reverseScroll) throw new Error(`Animation audit failed: ${JSON.stringify(results)}`);
console.log(JSON.stringify({ results, screenshots: 6 }, null, 2));
await context.close();
await browser.close();
