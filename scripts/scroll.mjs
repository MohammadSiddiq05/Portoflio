import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "chrome" : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(process.env.QA_BASE_URL || "http://127.0.0.1:3000");
  await page.waitForSelector(".project-cinema.multi");
  await page.waitForTimeout(1600);
  await page.evaluate(() => {
    const stats = (window.measure = {
      frames: [],
      tasks: [],
      pin: false,
      peak: 0,
    });
    new PerformanceObserver((list) =>
      stats.tasks.push(...list.getEntries().map((e) => e.duration)),
    ).observe({ type: "longtask" });
    const section = document.querySelector(".project-cinema");
    const top = section.getBoundingClientRect().top + scrollY - 76;
    const height = document.documentElement.scrollHeight - innerHeight;
    let prev;
    const tick = (t) => {
      const y = scrollY;
      if (y > 0 && y < height && prev) stats.frames.push(t - prev);
      prev = t;
      stats.peak = Math.max(stats.peak, y / height);
      if (
        y > top + 1000 &&
        y < top + 1700 &&
        getComputedStyle(section).position === "fixed"
      )
        stats.pin = true;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  for (const dir of [1, -1]) {
    const delta = await page.evaluate(() =>
      Math.ceil((document.documentElement.scrollHeight - innerHeight) / 60),
    );
    for (let i = 0; i < 63; i++) {
      await page.mouse.wheel(0, dir * delta);
      await page.waitForTimeout(45);
    }
    await page.waitForTimeout(650);
  }
  const { frames, tasks, peak, pin, y } = await page.evaluate(() => ({
    ...window.measure,
    y: scrollY,
  }));
  frames.sort((a, b) => a - b);
  console.log({
    peak,
    pin,
    y,
    frames: frames.length,
    mean: frames.reduce((a, b) => a + b, 0) / frames.length,
    p95: frames[Math.floor(frames.length * 0.95)],
    over33: frames.filter((v) => v > 33).length,
    longTasks: tasks,
  });
  assert(peak > 0.98 && pin && y < 10);
} finally {
  await browser.close();
}
