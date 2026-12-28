import { renderToStaticMarkup } from "react-dom/server";
import OpenSourceAdoptionSection from "@/client/components/common/OpenSourceAdoptionSection";

describe("OpenSourceAdoptionSection", () => {
  const html = renderToStaticMarkup(<OpenSourceAdoptionSection />);

  it("改変版のライセンスとソースコードを案内する", () => {
    expect(html).toContain("改変版のソースコード");
    expect(html).toContain("このサイトは AGPL-3.0 の marumie を改変して使用しています。");
  });

  it("登録フォームなど外部導線を出さない", () => {
    expect(html).not.toContain("forms.gle");
    expect(html).not.toContain("導入を希望する");
  });

  it("ソースコード（GitHub）へのリンクを出す", () => {
    expect(html).toContain('aria-label="ソースコードを見る（GitHubが別タブで開きます）"');
    expect(html).toContain('href="https://github.com/theeternal353/hoshu-marumie"');
  });
});
