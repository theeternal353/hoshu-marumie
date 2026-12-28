import {
  buildComingSoonPoliticianMenuItems,
  buildOrganizationMenuItems,
  buildPoliticianMenuItems,
  getCurrentNavKey,
  getHeaderNavItems,
  parseHeaderPath,
} from "@/client/lib/header-navigation";

const PREVIEW_TOKEN = "0123456789abcdef0123456789abcdef";

describe("getHeaderNavItems", () => {
  it("政治団体とデータについてだけ表示する", () => {
    expect(getHeaderNavItems(true).map((item) => item.label)).toEqual([
      "政党・政治団体",
      "データについて",
    ]);
  });

  it("調研費を公開している議員の有無に関係なく同じ項目を出す", () => {
    expect(getHeaderNavItems(false).map((item) => item.key)).toEqual(["pf", "data"]);
  });
});

describe("parseHeaderPath / getCurrentNavKey", () => {
  it("政治団体ページ（全件ページを含む）は「政党・政治団体」に下線を付ける", () => {
    const current = parseHeaderPath("/o/hoshu-honbu/2025/transactions");
    expect(current).toEqual({ kind: "organization", slug: "hoshu-honbu", year: 2025 });
    expect(getCurrentNavKey(current)).toBe("pf");
  });

  it("議員ページはナビの選択状態を持たず、プレビュー URL は議員の slug で読む", () => {
    const current = parseHeaderPath(`/p/sample-taro~${PREVIEW_TOKEN}/2026`);
    expect(current).toEqual({ kind: "politician", slug: "sample-taro", year: 2026 });
    expect(getCurrentNavKey(current)).toBeNull();
  });

  it("/about はデータについてに下線を付ける", () => {
    expect(getCurrentNavKey(parseHeaderPath("/about"))).toBe("data");
  });

  it("それ以外のページはどれにも下線を付けない", () => {
    expect(getCurrentNavKey(parseHeaderPath("/"))).toBeNull();
    expect(getCurrentNavKey(parseHeaderPath("/privacy"))).toBeNull();
  });

  it("年度の無い URL は年度を null にする", () => {
    expect(parseHeaderPath("/o/hoshu-honbu")).toEqual({
      kind: "organization",
      slug: "hoshu-honbu",
      year: null,
    });
  });
});

describe("buildOrganizationMenuItems", () => {
  const ORGANIZATIONS = [
    { slug: "hoshu-honbu", displayName: "日本保守党（本部）", orgName: "政党", kind: "party", hasPhoto: false },
    { slug: "digimin", displayName: "安野貴博の政治団体", orgName: null, kind: "group", hasPhoto: true },
  ] as const;

  it("表示中の団体に「表示中」を付け、その年を選ぶ", () => {
    const items = buildOrganizationMenuItems(
      ORGANIZATIONS,
      parseHeaderPath("/o/hoshu-honbu/2025"),
    );

    expect(items[0]).toEqual({
      slug: "hoshu-honbu",
      name: "日本保守党（本部）",
      officialName: "政党",
      kind: "party",
      hasPhoto: false,
      isCurrent: true,
      href: "/o/hoshu-honbu/2025",
      years: [
        { year: 2023, href: "/o/hoshu-honbu/2023", isSelected: false },
        { year: 2024, href: "/o/hoshu-honbu/2024", isSelected: false },
        { year: 2025, href: "/o/hoshu-honbu/2025", isSelected: true },
        { year: 2026, href: "/o/hoshu-honbu/2026", isSelected: false },
      ],
    });
    expect(items[1].isCurrent).toBe(false);
    expect(items[1].kind).toBe("group");
    expect(items[1].hasPhoto).toBe(true);
    expect(items[1].href).toBe("/o/digimin/2025");
    expect(items[1].years.some((year) => year.isSelected)).toBe(false);
  });
});

describe("buildPoliticianMenuItems", () => {
  const TARO = { slug: "sample-taro", name: "サンプル太郎", hasPhoto: false };
  const HANAKO = { slug: "sample-hanako", name: "サンプル花子", hasPhoto: false };

  it("議員ごとに公開している年度を古い順に並べ、名前は最新の年度へ移る", () => {
    const items = buildPoliticianMenuItems(
      { 2025: [HANAKO], 2026: [TARO, HANAKO] },
      parseHeaderPath("/o/team-mirai/2026"),
    );

    expect(items.map((item) => item.slug)).toEqual(["sample-taro", "sample-hanako"]);
    expect(items[1]).toEqual({
      slug: "sample-hanako",
      name: "サンプル花子",
      photoUrl: null,
      isCurrent: false,
      href: "/p/sample-hanako/2026",
      years: [
        { year: 2025, href: "/p/sample-hanako/2025", isSelected: false },
        { year: 2026, href: "/p/sample-hanako/2026", isSelected: false },
      ],
    });
  });

  it("表示中の議員はその年度を選び、名前もその年度へ移る", () => {
    const items = buildPoliticianMenuItems(
      { 2025: [HANAKO], 2026: [HANAKO] },
      parseHeaderPath("/p/sample-hanako/2025"),
    );

    expect(items[0].isCurrent).toBe(true);
    expect(items[0].href).toBe("/p/sample-hanako/2025");
    expect(items[0].years.find((year) => year.isSelected)?.year).toBe(2025);
  });

  it("一覧に無い議員（調研費が非公開）は、プレビュー URL で見ていても出さない", () => {
    const items = buildPoliticianMenuItems(
      { 2025: [], 2026: [TARO] },
      parseHeaderPath(`/p/secret-jiro~${PREVIEW_TOKEN}/2026`),
    );

    expect(items.map((item) => item.slug)).toEqual(["sample-taro"]);
    expect(items[0].isCurrent).toBe(false);
  });

  it("slug はエンコードして URL にする", () => {
    const items = buildPoliticianMenuItems(
      { 2026: [{ slug: "a/b", name: "テスト", hasPhoto: false }] },
      parseHeaderPath("/"),
    );

    expect(items[0].href).toBe("/p/a%2Fb/2026");
  });

  it("顔写真を登録した議員は写真の URL を、未登録の議員は null を持つ", () => {
    const items = buildPoliticianMenuItems(
      { 2026: [{ ...TARO, hasPhoto: true }, HANAKO] },
      parseHeaderPath("/"),
    );

    expect(items[0].photoUrl).toBe("/api/research-fund/politicians/sample-taro/photo");
    expect(items[1].photoUrl).toBeNull();
  });
});

describe("buildComingSoonPoliticianMenuItems", () => {
  const USAMI = { slug: "sample-usami", name: "サンプル準備", hasPhoto: true };
  const TARO = { slug: "sample-taro", name: "サンプル太郎", hasPhoto: false };

  it("準備中の議員を、最新の年度のページ（準備中の表示）へのリンクにする", () => {
    expect(buildComingSoonPoliticianMenuItems([USAMI], [])).toEqual([
      {
        slug: "sample-usami",
        name: "サンプル準備",
        photoUrl: "/api/research-fund/politicians/sample-usami/photo",
        isCurrent: false,
        href: "/p/sample-usami/2026",
      },
    ]);
  });

  it("公開中の行にもいる議員は重ねて出さない", () => {
    expect(buildComingSoonPoliticianMenuItems([USAMI, TARO], [{ slug: "sample-taro" }])).toEqual([
      expect.objectContaining({ slug: "sample-usami" }),
    ]);
  });

  it("表示中の議員のページなら isCurrent にする", () => {
    const [item] = buildComingSoonPoliticianMenuItems(
      [USAMI],
      [],
      parseHeaderPath("/p/sample-usami/2026"),
    );
    expect(item.isCurrent).toBe(true);
  });
});
