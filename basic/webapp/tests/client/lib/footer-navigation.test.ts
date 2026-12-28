import {
  FOOTER_SOCIAL_LINKS,
  socialLinkLabel,
  sortFooterPoliticiansByKana,
} from "@/client/lib/footer-navigation";
import { buildPoliticianMenuItems, parseHeaderPath } from "@/client/lib/header-navigation";

describe("FOOTER_SOCIAL_LINKS", () => {
  it("保守党と関係のない SNS リンクを表示しない", () => {
    expect(FOOTER_SOCIAL_LINKS).toEqual([]);
  });

  it("未設定の SNS リンクが無い", () => {
    expect(FOOTER_SOCIAL_LINKS.map((link) => link.icon)).toEqual([]);
  });
});

describe("socialLinkLabel", () => {
  it("団体名と、別タブで開くことを読み上げる", () => {
    expect(socialLinkLabel({ name: "公式サイト", href: "https://example.org", icon: "link.svg" }))
      .toBe("公式サイト（別タブで開きます）");
  });
});

describe("sortFooterPoliticiansByKana", () => {
  const YAMADA = { slug: "yamada", name: "山田太郎", nameKana: "やまだたろう", hasPhoto: false };
  const ABE = { slug: "abe", name: "阿部花子", nameKana: "あべはなこ", hasPhoto: false };
  const KATO = { slug: "kato", name: "加藤次郎", nameKana: "カトウジロウ", hasPhoto: false };
  const NO_KANA = { slug: "no-kana", name: "安藤", nameKana: null, hasPhoto: false };

  it("前の年度にしかいない議員も含めて、年度をまたいでふりがなの五十音順に並べる", () => {
    const politiciansByYear = { 2025: [ABE, KATO], 2026: [KATO, YAMADA] };
    const items = buildPoliticianMenuItems(politiciansByYear, parseHeaderPath("/"));

    expect(items.map((item) => item.slug)).toEqual(["kato", "yamada", "abe"]);
    expect(
      sortFooterPoliticiansByKana(items, politiciansByYear).map((item) => item.slug),
    ).toEqual(["abe", "kato", "yamada"]);
  });

  it("ふりがなが未登録の議員は後ろに回す", () => {
    const politiciansByYear = { 2026: [NO_KANA, YAMADA, ABE] };
    const items = buildPoliticianMenuItems(politiciansByYear, parseHeaderPath("/"));

    expect(
      sortFooterPoliticiansByKana(items, politiciansByYear).map((item) => item.slug),
    ).toEqual(["abe", "yamada", "no-kana"]);
  });
});
