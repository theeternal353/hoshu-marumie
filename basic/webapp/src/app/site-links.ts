export const SITE_NAME = "日本保守党 まる見え政治資金（非公式）【公開情報限定Ver.】｜日本保守党 国政活動アーカイブ（非公式）β版";
export const SHORT_SITE_NAME = "日本保守党 まる見え政治資金（非公式）";
export const SHARE_SUFFIX = "日本保守党 国政活動アーカイブ（非公式）β版";

export const SITE_LINKS = {
  creator: {
    label: "作成者：0_zero",
    links: [
      { label: "X（@0_zero_new）", href: "https://x.com/0_zero_new" },
      { label: "Instagram（@0_zero_new）", href: "https://www.instagram.com/0_zero_new/" },
      {
        label: "YouTube（0_zero | Everyday Kindness in Japan）",
        href: "https://www.youtube.com/channel/UCucBdtRA4t-2tQH5o2_HATw",
      },
      {
        label: "日本保守党 国政活動アーカイブ（非公式）",
        href: "https://hoshu-kokkai.pages.dev/",
      },
    ],
  },
  original: {
    label: "チームみらい marumie（AGPL-3.0）",
    href: "https://github.com/team-mirai/marumie",
  },
  modifiedSource: {
    label: "改変版のソースコード",
    href: "https://github.com/theeternal353/hoshu-marumie",
  },
} as const;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
