jest.mock("@/server/contexts/public-finance/presentation/loaders/load-organizations", () => ({
  loadOrganizations: jest.fn(),
}));
jest.mock(
  "@/server/contexts/research-fund/presentation/loaders/load-published-research-fund-pages",
  () => ({ loadPublishedResearchFundPages: jest.fn() }),
);

import sitemap from "@/app/sitemap";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";
import { loadPublishedResearchFundPages } from "@/server/contexts/research-fund/presentation/loaders/load-published-research-fund-pages";

const loadOrganizationsMock = loadOrganizations as jest.Mock;
const loadPublishedResearchFundPagesMock = loadPublishedResearchFundPages as jest.Mock;

const BASE_URL = process.env.WEBAPP_URL || "http://localhost:3000";

describe("sitemap", () => {
  beforeEach(() => {
    loadOrganizationsMock.mockResolvedValue({
      default: "hoshu-honbu",
      organizations: [{ slug: "hoshu-honbu", orgName: null, displayName: "日本保守党（本部）" }],
    });
    loadPublishedResearchFundPagesMock.mockResolvedValue([]);
  });

  it("調研費データがあっても議員ページを列挙しない", async () => {
    loadPublishedResearchFundPagesMock.mockResolvedValue([
      { slug: "sample-taro", financialYear: 2025 },
      { slug: "sample-taro", financialYear: 2026 },
    ]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls.filter((url) => url.includes("/p/"))).toEqual([]);
  });

  it("政治団体は年度ごとのトップページと全件ページを列挙し、リダイレクトするだけの URL は出さない", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls.filter((url) => url.includes("/o/"))).toEqual([
      `${BASE_URL}/o/hoshu-honbu/2023`,
      `${BASE_URL}/o/hoshu-honbu/2023/transactions`,
      `${BASE_URL}/o/hoshu-honbu/2024`,
      `${BASE_URL}/o/hoshu-honbu/2024/transactions`,
      `${BASE_URL}/o/hoshu-honbu/2025`,
      `${BASE_URL}/o/hoshu-honbu/2025/transactions`,
      `${BASE_URL}/o/hoshu-honbu/2026`,
      `${BASE_URL}/o/hoshu-honbu/2026/transactions`,
    ]);
  });

  it("トップページ（/）を載せる", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toContain(`${BASE_URL}/`);
  });

  it("「まる見え政治資金とは」ページ（/about）を載せる", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toContain(`${BASE_URL}/about`);
  });

  it("データがあっても /p/ の議員ページをサイトマップに出さない", async () => {
    loadPublishedResearchFundPagesMock.mockResolvedValue([
      { slug: "sample-taro", financialYear: 2025 },
    ]);
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls.filter((url) => url.includes("/p/"))).toEqual([]);
  });

});
