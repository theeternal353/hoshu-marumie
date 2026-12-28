import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(resolve(repoRoot, "webapp/package.json"));
const sharp = require("sharp");
const source = resolve(repoRoot, "../reports/og-source/archive-background.png");
const output = resolve(repoRoot, "webapp/public/social/og-hoshu.png");
const screenshot = resolve(repoRoot, "../reports/screenshots/og-hoshu.png");

const cardSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#071426" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#071426" stop-opacity="0.28"/>
    </linearGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#071426" stop-opacity="0.1"/>
      <stop offset="1" stop-color="#071426" stop-opacity="0.88"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur"/>
      <feOffset dy="2" result="offset"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.8"/></feComponentTransfer>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <style>
      text { font-family: Meiryo, 'Noto Sans JP', 'Yu Gothic', sans-serif; font-weight: 800; fill: #fff; paint-order: stroke fill; stroke: #111820; stroke-linejoin: round; }
    </style>
  </defs>
  <rect width="1200" height="82" fill="url(#top)"/>
  <rect y="430" width="1200" height="200" fill="url(#bottom)"/>
  <text x="24" y="603" text-anchor="start" font-size="32" stroke-width="5" filter="url(#shadow)">百田尚樹</text>
  <text x="1176" y="603" text-anchor="end" font-size="32" stroke-width="5" filter="url(#shadow)">北村晴男</text>
  <text x="600" y="500" text-anchor="middle" font-size="35" stroke-width="5" filter="url(#shadow)">日本保守党 まる見え政治資金（非公式）</text>
  <text x="600" y="540" text-anchor="middle" font-size="25" stroke-width="4" filter="url(#shadow)">【公開情報限定Ver.】</text>
  <text x="600" y="581" text-anchor="middle" font-size="17" stroke-width="3" filter="url(#shadow)">収支報告書（総務省・選管公表）を年ごとに整理</text>
</svg>`);

const image = await sharp(source)
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .modulate({ brightness: 0.86 })
  .composite([{ input: cardSvg }])
  .png()
  .toBuffer();

await mkdir(dirname(output), { recursive: true });
await mkdir(dirname(screenshot), { recursive: true });
await sharp(image).png().toFile(output);
await copyFile(output, screenshot);
console.log(`Created ${output} and ${screenshot} (${(await sharp(image).metadata()).width}x${(await sharp(image).metadata()).height})`);
