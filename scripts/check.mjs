import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const baseURL = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "chrome" : undefined,
});
await mkdir("artifacts", { recursive: true });
const issues = [];
try {
  for (const [width, height, theme] of [
    [1440, 900, "dark"],
    [390, 844, "light"],
    [768, 1024, "dark"],
    [320, 740, "dark"],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      baseURL,
      reducedMotion: width < 1000 ? "reduce" : "no-preference",
      colorScheme: theme,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => issues.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text().slice(0, 250));
    });
    await page.goto("/");
    await page.waitForSelector(".hero-scene__content");
    await page.waitForTimeout(1800);
    await page.screenshot({ path: "artifacts/hero-" + width + ".png" });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    assert.equal(await page.locator(".project-slide").count(), 3);
    assert.equal(
      await page
        .locator("main .portrait img")
        .evaluate((img) => img.complete && img.naturalWidth > 0),
      true,
    );
    if (width < 1000) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.getByRole("dialog", { name: "Navigation" }).waitFor();
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("dialog[open]").count(), 0);
      assert.equal(await page.locator(".orbit.lit").count(), 0);
    }
    assert.equal(
      await page.locator("#contact form").evaluate((f) => f.checkValidity()),
      false,
    );
    if (width === 768) {
      await page.locator("#projects").scrollIntoViewIfNeeded();
      await page
        .locator(".project-slide")
        .first()
        .screenshot({ path: "artifacts/tablet-project.png" });
    }
    if (width === 1440 || width === 390) {
      const a11y = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      for (const v of a11y.violations)
        issues.push([v.id, v.nodes.slice(0, 3).map((n) => n.target)]);
      await page.keyboard.press("Control+k");
      await page.locator(".palette input").fill("experience");
      await page.keyboard.press("Enter");
      await page.waitForURL("**/#experience");
      await page.getByRole("button", { name: /Switch to/ }).click();
      assert.notEqual(
        await page.evaluate(() => document.documentElement.dataset.theme),
        theme,
      );
      await page.getByRole("button", { name: "Learning", exact: true }).click();
      assert.equal(await page.locator(".skill-cluster").count(), 2);
      await page
        .getByRole("button", { name: "TypeScript", exact: true })
        .click();
      assert.equal(await page.locator(".project-slide").count(), 1);
      assert.equal(await page.locator(".project-slide__visual button").count(), 0);
      assert.equal(await page.locator(".project-browser__screen img").count(), 1);
      await page.locator(".project-slide__links .btn").click();
      await page.waitForURL("**/projects/webtracker");
      assert.notEqual(
        await page.evaluate(() => document.documentElement.dataset.theme),
        theme,
      );
      await page.getByRole("button", { name: "Data", exact: true }).click();
      await page.getByText(/Drizzle ORM connects/).waitFor();
      await page.waitForTimeout(500);
      const studyAxe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      issues.push(...studyAxe.violations.map((v) => [v.id, v.nodes[0].target]));
      await page.screenshot({ path: "artifacts/study-" + width + ".png" });
    }
    console.log(width, issues);
    await context.close();
  }
  for (const [url, expected] of [
    ["/api/admin", 401],
    ["/api/health", 200],
    ["/notes", 200],
    ["/projects/flynget", 200],
    ["/projects/real-estate", 200],
    ["/Muhammad_Siddiq_Shah_Resume.pdf", 200],
    ["/opengraph-image", 200],
  ]) {
    const result = await fetch(baseURL + url);
    assert.equal(result.status, expected, url);
    if (url === "/api/admin")
      assert.match(result.headers.get("cache-control"), /no-store/);
    assert.match(
      result.headers.get("content-security-policy"),
      /frame-ancestors 'none'/,
    );
  }
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
