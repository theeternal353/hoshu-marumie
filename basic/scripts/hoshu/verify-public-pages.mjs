import { createRequire } from "node:module";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(resolve(repoRoot, "webapp/package.json"));
const { chromium } = require("@playwright/test");
const baseUrl = process.env.MARUMIE_BASE_URL || "http://127.0.0.1:3000";
const screenshotDir = resolve(repoRoot, "../reports/screenshots");
const expectedPath = resolve(repoRoot, "../data_copy/marumie_hoshu_v1/data/expected_totals_v1.csv");
const excludedNames = ["石濱哲信", "山下卓人", "松下幸治"];
const creatorLinks = [
  "https://x.com/0_zero_new",
  "https://www.instagram.com/0_zero_new/",
  "https://www.youtube.com/channel/UCucBdtRA4t-2tQH5o2_HATw",
  "https://hoshu-kokkai.pages.dev/",
  "https://github.com/team-mirai/marumie",
  "https://github.com/theeternal353/hoshu-marumie",
];
const shareSuffix = "日本保守党 まる見え政治資金（非公式）【公開情報限定Ver.】";

function parseCsv(csv) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i += 1) {
    const ch = csv[i];
    if (quoted && ch === '"' && csv[i + 1] === '"') { field += '"'; i += 1; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) { row.push(field); field = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && csv[i + 1] === "\n") i += 1;
      row.push(field); field = "";
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((cell) => cell !== "")) rows.push(row);
  const [headers, ...body] = rows;
  return body.map((cells) => Object.fromEntries(headers.map((header, i) => [header.replace(/^\uFEFF/, ""), cells[i] ?? ""])));
}

async function verifyPage(page, route) {
  const response = await page.goto(new URL(route, baseUrl).toString(), { waitUntil: "domcontentloaded", timeout: 120_000 });
  if (!response || response.status() !== 200) throw new Error(`${route}: HTTP ${response?.status() ?? "no response"}`);
  const body = await page.locator("body").innerText();
  if (!body.includes("非公式サイトです。日本保守党およびチームみらいとは関係ありません。")) throw new Error(`${route}: disclaimer missing`);
  for (const name of excludedNames) if (body.includes(name)) throw new Error(`${route}: excluded organization appears`);
  if (!(await page.getByRole("button", { name: "Xで共有（新しいタブで開く）" }).count())) throw new Error(`${route}: X share button missing`);
  for (const href of creatorLinks) if (!(await page.locator(`a[href="${href}"]`).count())) throw new Error(`${route}: footer link missing`);

  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  const ogUrl = await page.locator('meta[property="og:url"]').getAttribute("content");
  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  const twitterImage = await page.locator('meta[name="twitter:image"]').getAttribute("content");
  const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute("content");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
  const ogDescription = await page.locator('meta[property="og:description"]').getAttribute("content");
  const siteName = await page.locator('meta[property="og:site_name"]').getAttribute("content");
  if (!(await page.title()) || !description || !ogTitle || !ogDescription || !siteName) throw new Error(`${route}: SEO title/description/site name is missing`);
  if (!canonical || canonical !== ogUrl) throw new Error(`${route}: canonical and og:url differ`);
  for (const value of [canonical, ogImage, twitterImage]) {
    const parsed = value ? new URL(value) : null;
    if (!parsed || !["http:", "https:"].includes(parsed.protocol) || !parsed.host) throw new Error(`${route}: metadata URL is not absolute`);
  }
  const expectedImagePath = /^\/o\/[^/]+\/\d{4}$/.test(route) ? "/og-image.png" : "/social/og-hoshu.png";
  if (ogImage !== twitterImage || !ogImage.endsWith(expectedImagePath)) throw new Error(`${route}: unexpected social image`);
  if (twitterCard !== "summary_large_image") throw new Error(`${route}: Twitter card type is wrong`);

  await page.evaluate(() => {
    window.__shareIntent = null;
    window.open = (url) => { window.__shareIntent = url; return null; };
  });
  await page.getByRole("button", { name: "Xで共有（新しいタブで開く）" }).click();
  const intent = new URL(await page.evaluate(() => window.__shareIntent));
  const heading = (await page.locator("main h1").first().innerText()).trim();
  if (intent.origin !== "https://x.com" || intent.pathname !== "/intent/post") throw new Error(`${route}: invalid X intent`);
  if (intent.searchParams.get("text") !== `${heading}｜${shareSuffix}`) throw new Error(`${route}: share text is wrong`);
  if (intent.searchParams.get("url") !== new URL(canonical).href) throw new Error(`${route}: X URL is not canonical`);
  if (intent.searchParams.has("hashtags") || intent.searchParams.get("text").includes("#")) throw new Error(`${route}: hashtag is present`);
  return body;
}

async function main() {
  await mkdir(screenshotDir, { recursive: true });
  const csv = (await readFile(expectedPath, "utf8")).replace(/^\uFEFF/, "");
  const expected = parseCsv(csv);
  if (expected.length !== 20) throw new Error(`expected 20 total rows, got ${expected.length}`);

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    for (const item of expected) {
      const route = `/o/${item.slug}/${item.year}`;
      const body = await verifyPage(page, route);
      for (const [column, label] of [["income_total", "収入総額"], ["expenditure", "支出総額"], ["carried_out", "現金残高"]]) {
        const yen = `${Number(item[column]).toLocaleString("ja-JP")}円`;
        if (!body.includes(yen)) throw new Error(`${route}: ${label} ${yen} missing`);
      }
    }

    const screenshots = [
      ["top", "/"], ["honbu-2025", "/o/hoshu-honbu/2025"], ["nagoya-2024", "/o/hoshu-nagoya/2024"],
      ["tokyo8-2025", "/o/hoshu-tokyo8/2025"], ["hokkaido-2025", "/o/hoshu-hokkaido/2025"], ["data-about", "/about"],
    ];
    for (const [name, route] of screenshots) {
      const body = await verifyPage(page, route);
      if (name === "hokkaido-2025" && !body.includes("未取得（届出はあるが、公表分に報告書が見当たらない）")) throw new Error("Hokkaido missing-data notice missing");
      await page.screenshot({ path: resolve(screenshotDir, `${name}.png`), fullPage: true });
    }
    for (const route of ["/privacy", "/terms"]) await verifyPage(page, route);

    await page.goto(new URL("/robots.txt", baseUrl).toString());
    const robotsText = await page.locator("body").innerText();
    if (!robotsText.includes("Sitemap:") || !robotsText.includes("Disallow: /api/")) throw new Error("robots.txt is missing the sitemap or API exclusion");
    await page.goto(new URL("/sitemap.xml", baseUrl).toString());
    const sitemapText = await page.locator("body").innerText();
    if (!sitemapText.includes("/o/hoshu-honbu/2025") || sitemapText.includes("/p/")) throw new Error("sitemap.xml is missing public organization URLs or includes hidden politician URLs");
    await page.goto(new URL("/", baseUrl).toString());
    const websiteStructuredData = await page.locator('script[type="application/ld+json"]').first().textContent();
    const websiteSchema = JSON.parse(websiteStructuredData);
    const homepageCanonical = new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href;
    if (websiteSchema["@type"] !== "WebSite" || !websiteSchema.name || websiteSchema.url !== homepageCanonical) {
      throw new Error("Homepage WebSite structured data is invalid or does not match the canonical URL");
    }

    const unpublished = await verifyPage(page, "/o/hoshu-honbu/2026");
    if (!unpublished.includes("未公表（公表時期になっていない）") || !unpublished.includes("この年の収支報告書は未公表です。")) throw new Error("2026 unpublished status missing");
    if (unpublished.includes("収入総額") || unpublished.includes("支出総額")) throw new Error("2026 page shows totals before publication");
  } finally {
    await browser.close();
  }
  console.log(`OK: ${expected.length} totals and shared UI/metadata checks passed; 6 screenshots saved.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Public page verification failed");
  process.exitCode = 1;
});
