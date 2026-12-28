jest.mock("@/server/contexts/public-finance/presentation/loaders/load-organizations", () => ({
  loadOrganizations: jest.fn(),
}));

import { renderToStaticMarkup } from "react-dom/server";
import Header from "@/client/components/layout/header/Header";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";

const loadOrganizationsMock = loadOrganizations as jest.Mock;

describe("Header", () => {
  beforeEach(() => {
    loadOrganizationsMock.mockResolvedValue({
      organizations: [
        { slug: "hoshu-honbu", displayName: "日本保守党（本部）" },
        { slug: "hoshu-nagoya", displayName: "日本保守党名古屋支部" },
      ],
    });
  });

  it("保守党サイト名と非公式表示を出し、調研費のリンクを含めない", async () => {
    const html = renderToStaticMarkup(await Header());
    expect(html).toContain("日本保守党 まる見え政治資金（非公式）");
    expect(html).toContain("チームみらいとは関係ありません");
    expect(html).toContain("/about");
    expect(html).not.toContain("調研費");
    expect(html).not.toContain("team-mirai");
  });
});
