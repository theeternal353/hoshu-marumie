import { renderToStaticMarkup } from "react-dom/server";
import SiteBottomBlock from "@/client/components/common/SiteBottomBlock";

describe("SiteBottomBlock", () => {
  it("年間合計であることとデータ案内へのリンクを出す", () => {
    const html = renderToStaticMarkup(<SiteBottomBlock />);
    expect(html).toContain("収支報告書の項目別年間合計");
    expect(html).toContain("個々の取引ではありません。");
    expect(html).toContain('href="/about"');
    expect(html).toContain("データについて");
    expect(html).not.toContain("チームみらいのnote");
  });
});
