const notFoundError = new Error("NEXT_HTTP_ERROR_FALLBACK;404");
jest.mock("next/navigation", () => ({ notFound: () => { throw notFoundError; } }));

import DisabledPoliticianPages from "@/app/p/layout";

describe("議員の調研費ページ", () => {
  it("ルート全体を無効にして404にする", () => {
    expect(() => DisabledPoliticianPages()).toThrow(notFoundError);
  });
});
