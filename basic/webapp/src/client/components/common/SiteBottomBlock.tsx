import "server-only";
import Link from "next/link";
import type { ReactNode } from "react";
import type { DataNote } from "@/client/components/common/DataNotesSection";
export type { DataNote } from "@/client/components/common/DataNotesSection";

interface SiteBottomBlockProps {
  dataNotes?: DataNote[];
  notesVariant?: "page" | "home" | "member";
  band?: ReactNode | null;
  layout?: "default" | "home";
  currentHref?: string;
}

export default function SiteBottomBlock({ band }: SiteBottomBlockProps) {
  return (
    <section className="my-8 rounded-xl border border-[#d7e1ee] bg-white p-5 text-sm leading-6">
      {band}
      <p>各行は収支報告書の項目別年間合計です。個々の取引ではありません。原本を出典と照合してください。</p>
      <Link className="mt-2 inline-block font-semibold text-[#004FB8] underline" href="/about">データについて</Link>
    </section>
  );
}
