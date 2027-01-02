import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { writeFile, mkdir } from "node:fs/promises";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
const desktop = process.argv.includes("--desktop");
const chrome = await launch({
  chromeFlags: ["--headless=new", "--no-first-run"],
});
try {
  const result = await lighthouse(
    process.env.QA_BASE_URL || "http://127.0.0.1:3000",
    {
      port: chrome.port,
      output: "html",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    },
    desktop ? desktopConfig : undefined,
  );
  await mkdir("artifacts", { recursive: true });
  await writeFile(
    desktop ? "artifacts/desktop.html" : "artifacts/mobile.html",
    result.report,
  );
  const lhr = result.lhr;
  console.log(
    Object.fromEntries(
      Object.entries(lhr.categories).map(([k, v]) => [k, v.score]),
    ),
  );
  for (const key of [
    "largest-contentful-paint",
    "cumulative-layout-shift",
    "total-blocking-time",
  ])
    console.log(key, lhr.audits[key].numericValue);
  console.log(
    Object.values(lhr.audits)
      .filter((v) => v.score === 0)
      .map((v) => v.id)
      .slice(0, 20),
  );
} finally {
  await chrome.kill();
}
