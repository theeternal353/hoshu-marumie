import { renderToStaticMarkup } from "react-dom/server";
import TransparencySection from "@/client/components/common/TransparencySection";

describe("TransparencySection", () => {
  it("年単位の項目別合計であることを説明する", () => {
    const html = renderToStaticMarkup(<TransparencySection variant="party" />);
    expect(html).toContain("政治資金収支報告書の項目別合計");
    expect(html).toContain("年ごとの合計です。個々の取引を示すものではありません。");
  });

  it("取引一覧でも出典確認を案内する", () => {
    const html = renderToStaticMarkup(<TransparencySection variant="transactions" />);
    expect(html).toContain("出典の原本をご確認ください");
    expect(html).toContain("個々の取引を示すものではありません。");
  });
});
