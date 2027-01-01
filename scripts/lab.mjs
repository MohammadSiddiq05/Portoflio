import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { writeFile, mkdir } from "node:fs/promises";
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
  );
  await mkdir("artifacts", { recursive: true });
  await writeFile("artifacts/lighthouse.html", result.report);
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
