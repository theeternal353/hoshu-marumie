import { renderToStaticMarkup } from "react-dom/server";
import HeaderSpMenu from "@/client/components/layout/header/HeaderSpMenu";

describe("HeaderSpMenu", () => {
  it("政治団体とデータについてだけを表示する", () => {
    const html = renderToStaticMarkup(
      <HeaderSpMenu
        id="menu"
        organizations={[
          {
            slug: "hoshu-honbu",
            name: "日本保守党（本部）",
            officialName: "政党",
            kind: "party",
            hasPhoto: false,
            isCurrent: false,
            href: "/o/hoshu-honbu/2025",
            years: [],
          },
        ]}
        politicians={[]}
        onNavigate={() => {}}
      />,
    );
    expect(html).toContain("日本保守党（本部）");
    expect(html).toContain("データについて");
    expect(html).toContain("hoshu-marumie");
    expect(html).not.toContain("調研費");
    expect(html).not.toContain("チームみらい");
    expect(html).not.toContain("よくあるご質問");
  });
});
