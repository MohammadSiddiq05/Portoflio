import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const label = process.argv[2] ?? "run";
const baseURL = process.env.QA_BASE_URL ?? "http://127.0.0.1:3002";
const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
const page = await context.newPage();
const client = await context.newCDPSession(page);
await client.send("Performance.enable");
await page.goto(baseURL, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.locator(".hero-scene__portrait").waitFor();
await page.waitForTimeout(1400);
await page.evaluate(() => {
  window.__profileLongTasks = [];
  new PerformanceObserver((list) => window.__profileLongTasks.push(...list.getEntries().map((entry) => entry.duration))).observe({ type: "longtask", buffered: true });
});
await page.waitForTimeout(700);
await page.evaluate(() => { window.__profileLongTasks = []; });
const before = await client.send("Performance.getMetrics");
await mkdir("screenshots/performance", { recursive: true });
await context.tracing.start({ screenshots: false, snapshots: false, sources: false });
const samplePromise = page.evaluate(async () => {
  const samples = [];
  let previous = performance.now();
  const started = previous;
  while (performance.now() - started < 11500) {
    await new Promise(requestAnimationFrame);
    const now = performance.now();
    samples.push(now - previous);
    previous = now;
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const percentile = (ratio) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * ratio))] ?? 0;
  return {
    frames: samples.length,
    avgFrameMs: samples.reduce((sum, value) => sum + value, 0) / Math.max(1, samples.length),
    p95FrameMs: percentile(.95),
    droppedOver20ms: samples.filter((value) => value > 20).length,
    droppedOver33ms: samples.filter((value) => value > 33).length,
    longTasks: window.__profileLongTasks ?? [],
  };
});
const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let index = 0; index < 22; index += 1) {
  await page.mouse.wheel(0, 750);
  await page.waitForTimeout(90);
}
for (let index = 0; index < 22; index += 1) {
  await page.mouse.wheel(0, -750);
  await page.waitForTimeout(90);
}
await page.evaluate((value) => window.scrollTo(0, value), maxScroll);
await page.waitForTimeout(180);
const sample = await samplePromise;
const after = await client.send("Performance.getMetrics");
const metric = (response, name) => response.metrics.find((item) => item.name === name)?.value ?? 0;
await context.tracing.stop({ path: `screenshots/performance/${label}-trace.zip` });
console.log(JSON.stringify({
  label,
  viewport: "1440x900",
  sample,
  metrics: {
    taskSeconds: metric(after, "TaskDuration") - metric(before, "TaskDuration"),
    scriptSeconds: metric(after, "ScriptDuration") - metric(before, "ScriptDuration"),
    layoutSeconds: metric(after, "LayoutDuration") - metric(before, "LayoutDuration"),
    recalcStyleSeconds: metric(after, "RecalcStyleDuration") - metric(before, "RecalcStyleDuration"),
    jsHeapDeltaMb: (metric(after, "JSHeapUsedSize") - metric(before, "JSHeapUsedSize")) / 1024 / 1024,
  },
}, null, 2));
await context.close();
await browser.close();
