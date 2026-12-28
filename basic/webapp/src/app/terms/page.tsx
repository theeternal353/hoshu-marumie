import type { Metadata } from "next";
import { SITE_LINKS } from "@/app/site-links";
import { shareMetadata } from "@/app/site-metadata";

export const metadata: Metadata = {
  title: "利用規約",
  description: "非公式サイトであること、原本優先、出典明記による利用について説明します。",
  ...shareMetadata(undefined, "/terms", "利用規約｜日本保守党 まる見え政治資金（非公式）", "非公式サイトの利用と原本の優先、出典を明記した利用について定めています。"),
};

export default function TermsPage() {
  return <main className="mx-auto my-8 w-[min(960px,calc(100%-32px))] rounded-2xl bg-white p-8"><h1 className="text-2xl font-bold">利用規約</h1><ul className="mt-5 list-disc space-y-3 pl-6"><li>このサイトは非公式です。</li><li>掲載した数字に誤りがある場合は原本が優先します。</li><li>内容は出典を明記すれば自由に利用できます。</li></ul><p className="mt-6 font-semibold">{SITE_LINKS.creator.label}</p><nav aria-label="作成者のリンク" className="mt-2 flex flex-wrap gap-x-4 gap-y-2">{SITE_LINKS.creator.links.map((link) => <a key={link.href} className="underline" href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}</nav></main>;
}
