import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/app/_og-image/og-fonts";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";
import { loadTopPageData } from "@/server/contexts/public-finance/presentation/loaders/load-top-page-data";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const { organizations } = await loadOrganizations();
  return organizations.flatMap(({ slug }) =>
    PublishedFiscalYears.all.map((year) => ({ slug, year: String(year) })),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; year: string }> },
) {
  const { slug, year } = await params;
  const financialYear = Number(year);
  const { organizations } = await loadOrganizations();
  const organization = organizations.find((item) => item.slug === slug);
  if (!organization || !PublishedFiscalYears.includes(financialYear)) {
    return new Response("Not found", { status: 404 });
  }

  const data = await loadTopPageData({
    slugs: [slug],
    page: 1,
    perPage: 1,
    financialYear,
  }).catch(() => null);
  const income = data?.summary.income ?? 0;
  const expense = data?.summary.expense ?? 0;
  const background = await readFile(join(process.cwd(), "assets", "og-background-owner.png"));
  const title = `${organization.displayName} ${financialYear}年分`;
  const totals = `収入総額 ${income.toLocaleString("ja-JP")}円　支出総額 ${expense.toLocaleString("ja-JP")}円`;
  const fonts = await loadOgFonts(`${title}${totals}百田尚樹北村晴男0123456789円収入総額支出総額`);
  const backgroundUrl = `data:image/png;base64,${background.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          position: "relative",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "center",
          backgroundImage: `url(${backgroundUrl})`,
          backgroundSize: "cover",
          color: "white",
          fontFamily: "Noto Sans JP",
          textShadow: "0 2px 5px #000, 2px 0 3px #000, -2px 0 3px #000, 0 -2px 3px #000",
          padding: "32px 48px",
        }}
      >
        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "22px 24px", background: "rgba(0, 30, 75, .76)", borderRadius: 18 }}>
          <div style={{ fontSize: 46, fontWeight: 900, textAlign: "center" }}>{title}</div>
          <div style={{ marginTop: 10, fontSize: 27, fontWeight: 700, textAlign: "center" }}>{totals}</div>
        </div>
        <div style={{ position: "absolute", left: 32, bottom: 18, fontSize: 32, fontWeight: 900 }}>百田尚樹</div>
        <div style={{ position: "absolute", right: 32, bottom: 18, fontSize: 32, fontWeight: 900 }}>北村晴男</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
