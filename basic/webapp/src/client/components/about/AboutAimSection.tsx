import "server-only";
import {
  AboutCard,
  AboutCtaLink,
  AboutSectionHeading,
} from "@/client/components/about/AboutParts";

interface AboutAimSectionProps {
  /** 対象政党の収支ページ。データが無ければ null（ボタンを出さない） */
  partyHref: string | null;
}

/** 年ごとの収支報告書データの説明と対象政党ページへの入口を出す。 */
export default function AboutAimSection({ partyHref }: AboutAimSectionProps) {
  return (
    <AboutCard labelledBy="about-aim" className="gap-10">
      <AboutSectionHeading
        id="about-aim"
        eyebrow="目指していること"
        title={
          <>
            公表資料をもとに、
            <wbr />
            年ごとの収支を整理します。
          </>
        }
      >
        公表された政治資金収支報告書の項目別金額を年ごとにまとめています。掲載する数値は個々の取引ではなく、原本の内容と異なる場合は原本が優先します。
      </AboutSectionHeading>
      <div className="flex flex-col gap-5 rounded-[20px] bg-[#EDF4FC] p-[clamp(20px,3vw,36px)]">
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-bold tracking-[0.04em] text-[#004FB8]">
            日本保守党
          </span>
          <h3
            id="about-new-t"
            className="m-0 -mt-1.5 text-[18px] font-extrabold leading-[1.4] text-black min-[641px]:text-[20px]"
          >
            政治資金の収支
          </h3>
        </div>
        {partyHref && <AboutCtaLink href={partyHref}>収支データを見る</AboutCtaLink>}
      </div>
    </AboutCard>
  );
}
