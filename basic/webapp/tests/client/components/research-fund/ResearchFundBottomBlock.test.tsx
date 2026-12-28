import { renderToStaticMarkup } from "react-dom/server";
import ResearchFundBottomBlock from "@/client/components/research-fund/ResearchFundBottomBlock";

describe("ResearchFundBottomBlock", () => {
  it("年合計の一般案内だけを表示する", () => {
    const html = renderToStaticMarkup(
      <ResearchFundBottomBlock dataNote="表示しないメモ" notesVariant="member" />,
    );
    expect(html).toContain("項目別年間合計");
    expect(html).toContain('href="/about"');
    expect(html).not.toContain("調研費のデータについて");
    expect(html).not.toContain("表示しないメモ");
    expect(html).not.toContain("よくあるご質問");
  });
});
