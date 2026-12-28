import { GET } from "@/app/o/[slug]/[year]/og-image.png/route";

describe("政治団体ページのOG画像ルート", () => {
  it("個別画像を生成せず共通画像へ移す", async () => {
    const response = await GET(new Request("http://localhost/o/hoshu-honbu/2025/og-image"), {
      params: Promise.resolve({ slug: "hoshu-honbu", year: "2025" }),
    });
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("http://localhost/hoshu-og.svg");
  });
});
