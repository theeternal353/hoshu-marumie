import { GET } from "@/app/p/[slug]/[year]/og-image/route.runtime";

describe("調研費ページのOG画像ルート", () => {
  it("共通の保守党OG画像へ移す", async () => {
    const response = await GET(new Request("http://localhost/p/sample/2025/og-image"), {
      params: Promise.resolve({ slug: "sample", year: "2025" }),
    });
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("http://localhost/hoshu-og.svg");
  });
});
