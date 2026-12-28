import "server-only";
import type { ReactNode } from "react";
import RevealHeadingText from "@/client/components/common/RevealHeadingText";

export interface DataNote {
  title: string;
  body: ReactNode;
}

/** 免責事項（全ページ共通） */
export const DISCLAIMER_NOTE: DataNote = {
  title: "免責事項",
  body: "本サイトの数値は、総務省および都道府県選挙管理委員会が公表した政治資金収支報告書をもとに整理しています。誤りがある場合は原本が優先します。",
};

const NOTES: DataNote[] = [
  {
    title: "データの出典",
    body: "対象は日本保守党に関係する政治団体です。収支報告書の項目別金額を年ごとに集計しており、個々の取引を示すものではありません。公表資料が確認できない団体・年度は、未取得または未公表として表示します。寄附者の個人名や住所は掲載していません。",
  },
  DISCLAIMER_NOTE,
];

interface DataNotesSectionProps {
  /** 項目を差し替えるページ（議員ページなど）だけ渡す。既定はデータの出典・免責事項 */
  notes?: DataNote[];
  /**
   * 見出しの付け方（v9）。
   * - "page": 下層ページ。項目の見出しと本文だけを縦に並べる
   * - "home" / "member": トップ・議員ページ。「データについて」の小見出しと「公開の範囲と出典」の見出しを付け、
   *   項目を 2 段組み（狭い画面では 1 段）にする。見出しの大きさはトップのほうが大きい
   */
  variant?: "page" | "home" | "member";
}

const TITLED_HEADING_CLASS = {
  home: "text-[clamp(26px,3.4vw,48px)] leading-[1.18]",
  member: "text-[clamp(24px,2.8vw,36px)] leading-[1.22]",
} as const;

/** 下部の共通ブロックの「データについて」。 */
export default function DataNotesSection({
  notes = NOTES,
  variant = "page",
}: DataNotesSectionProps) {
  if (variant === "page") {
    return (
      <section
        id="explanation"
        data-reveal
        aria-label="データについて"
        className="flex scroll-mt-[100px] flex-col gap-9 rounded-[32px] bg-white px-[18px] py-7 min-[641px]:p-[clamp(28px,4.4vw,64px)]"
      >
        {notes.map((note) => (
          <div key={note.title}>
            <h3 className="mb-3 text-lg font-extrabold text-[#1F2937]">{note.title}</h3>
            <p className="text-[15px] leading-[1.87] tracking-[0.01em] text-[#1F2937]">
              {note.body}
            </p>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section
      id="explanation"
      data-reveal
      aria-label="データについて"
      className="flex scroll-mt-[100px] flex-col gap-[clamp(32px,4vw,56px)] rounded-[24px] bg-white p-[clamp(24px,5vw,72px)] min-[641px]:rounded-[32px]"
    >
      <div className="flex min-w-0 flex-col gap-2">
        <span className="text-[13px] font-extrabold text-[#003E91]">データについて</span>
        <h2
          data-reveal="mask"
          className={`m-0 break-keep font-black tracking-[0.01em] text-black [font-feature-settings:'palt'] [overflow-wrap:anywhere] ${TITLED_HEADING_CLASS[variant]}`}
        >
          <RevealHeadingText>公開の範囲と出典</RevealHeadingText>
        </h2>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,480px),1fr))] gap-x-16 gap-y-10">
        {notes.map((note) => (
          <div key={note.title}>
            <h3 className="m-0 mb-3.5 text-[17px] font-extrabold text-[#0B0F0E]">{note.title}</h3>
            <p className="m-0 text-[14px] leading-[1.95] text-[#1F2937]">{note.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
