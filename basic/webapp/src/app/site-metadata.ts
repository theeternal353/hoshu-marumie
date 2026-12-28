import type { Metadata } from "next";
import { SITE_NAME, SHORT_SITE_NAME, SITE_URL } from "@/app/site-links";

export const TOP_OG_IMAGE_PATH = "/social/og-hoshu.png";
export const SITE_TITLE = SITE_NAME;
export const SITE_DESCRIPTION =
  "日本保守党の本部・支部・所属議員の政治団体の収支報告書（総務省・都道府県選挙管理委員会が公表）を、年ごとの項目別合計でまとめた非公式サイトです。日本保守党 国政活動アーカイブ（非公式）β版";

export function shareMetadata(
  image: { url: string; alt: string } = {
    url: TOP_OG_IMAGE_PATH,
    alt: "日本保守党 まる見え政治資金（非公式）",
  },
  pagePath = "/",
  pageTitle = SITE_NAME,
  pageDescription = SITE_DESCRIPTION,
): Pick<Metadata, "openGraph" | "twitter" | "alternates"> {
  const absoluteUrl = new URL(pagePath, `${SITE_URL}/`).toString();
  const absoluteImage = new URL(image.url, `${SITE_URL}/`).toString();
  return {
    alternates: { canonical: absoluteUrl },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      siteName: SHORT_SITE_NAME,
      url: absoluteUrl,
      images: [{ url: absoluteImage, width: 1200, height: 630, alt: image.alt }],
      type: "website",
      locale: "ja_JP",
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [{ url: absoluteImage, alt: image.alt }],
    },
  };
}
