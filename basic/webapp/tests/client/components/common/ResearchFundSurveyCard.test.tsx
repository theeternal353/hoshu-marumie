import { renderToStaticMarkup } from "react-dom/server";
import ResearchFundSurveyCard from "@/client/components/common/ResearchFundSurveyCard";

describe("ResearchFundSurveyCard", () => {
  it("調研費ページを公開しないため何も出さない", () => {
    const html = renderToStaticMarkup(<ResearchFundSurveyCard headingId="unused" />);
    expect(html).toBe("");
    expect(html).not.toContain("Googleフォーム");
  });
});
