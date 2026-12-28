import "server-only";

interface ResearchFundSurveyCardProps {
  headingId: string;
  headingLevel?: "h2" | "h3";
  className?: string;
  layout?: "default" | "home";
}

/** 調研費ページを公開しないため、アンケート案内も表示しない。 */
export default function ResearchFundSurveyCard(_props: ResearchFundSurveyCardProps) {
  return null;
}
