import "server-only";
import GradientMessageCard from "@/client/components/common/GradientMessageCard";

interface TransparencySectionProps {
  variant: "party" | "transactions";
}

export default function TransparencySection({ variant }: TransparencySectionProps) {
  const title = variant === "party" ? "政治資金収支報告書の項目別合計" : "出典の原本をご確認ください";
  return <GradientMessageCard title={title} emoji="📄">掲載している各行は年ごとの合計です。個々の取引を示すものではありません。</GradientMessageCard>;
}
