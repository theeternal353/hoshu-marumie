import type { MetadataRoute } from "next";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";
import { SITE_URL } from "@/app/site-links";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  const { organizations } = await loadOrganizations();

  // リダイレクトなしで表示されるページだけを載せる。
  // `/o/[slug]`・`/o/[slug]/transactions` は年度つきの URL へ飛ばすだけなので載せない。
  const sitemap: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // 各組織の年度ごとのページを追加
  organizations.forEach((org) => {
    PublishedFiscalYears.all.forEach((year) => {
      // 組織のメインページ
      sitemap.push({
        url: `${baseUrl}/o/${org.slug}/${year}`,
        changeFrequency: "weekly",
        priority: 0.9,
      });

      // 組織のtransactionsページ
      sitemap.push({
        url: `${baseUrl}/o/${org.slug}/${year}/transactions`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    });
  });

  return sitemap;
}
