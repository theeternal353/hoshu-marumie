import { sortPoliticiansByKana } from "@/server/contexts/research-fund/domain/models/politician-order";

/** チームみらいの公式サイト */
export const OFFICIAL_SITE_URL = "";

interface FooterSocialLink {
  /** 読み上げ名に使うサービス名 */
  name: string;
  href: string;
  /** public/images/social-icons/ のファイル名 */
  icon: string;
}

/** フッターの SNS アイコン（デザイン v9 の並び） */
export const FOOTER_SOCIAL_LINKS: readonly FooterSocialLink[] = [];

/** SNS アイコンの読み上げ名。アイコンだけのリンクなので、だれの何かと別タブで開くことを伝える */
export function socialLinkLabel(link: FooterSocialLink): string {
  return `${link.name}（別タブで開きます）`;
}

/**
 * フッターの議員を、年度をまたいでふりがなの五十音順に並べる。
 * 年度ごとの一覧はそれぞれ五十音順だが、メガメニューと同じ組み立てでは前の年度にしかいない議員が後ろに回るため並べ直す。
 * 並べ方はドメインの sortPoliticiansByKana（ふりがな未登録の議員は後ろに回し、その中では名前で並べる）。
 */
export function sortFooterPoliticiansByKana<T extends { slug: string; name: string }>(
  items: readonly T[],
  politiciansByYear: Readonly<Record<number, readonly { slug: string; nameKana: string | null }[]>>,
): T[] {
  const kanaBySlug = new Map<string, string>();
  for (const politicians of Object.values(politiciansByYear)) {
    for (const politician of politicians) {
      const kana = politician.nameKana?.trim();
      if (kana && !kanaBySlug.has(politician.slug)) kanaBySlug.set(politician.slug, kana);
    }
  }

  return sortPoliticiansByKana(
    items.map((item) => ({ item, name: item.name, nameKana: kanaBySlug.get(item.slug) ?? null })),
  ).map(({ item }) => item);
}
