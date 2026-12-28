import type { Metadata } from "next";
import sources from "@/data/sources.json";
import missingData from "@/data/missing-data.json";
import { SITE_LINKS } from "@/app/site-links";
import { shareMetadata } from "@/app/site-metadata";

export const metadata: Metadata = {
  title: "データについて",
  description: "日本保守党の政治団体を対象とした年ごとの収支報告書、未取得情報、出典と集計方法を説明します。",
  ...shareMetadata(undefined, "/about", "データについて｜日本保守党 まる見え政治資金（非公式）", "対象団体・対象年・出典資料・年間合計の集計方法と未取得情報を説明します。"),
};

const organizations = [
  "日本保守党（本部）", "日本保守党名古屋支部", "日本保守党群馬支部", "日本保守党群馬県第二区支部",
  "日本保守党東京江東支部", "日本保守党東京都第8区支部", "日本保守党東京都第29区支部", "北村晴男後援会",
  "日本保守党北海道支部", "日本保守党福岡支部",
];

export default function AboutPage() {
  return (
    <main className="mx-auto my-8 w-[min(1000px,calc(100%-32px))] rounded-2xl bg-white p-6 shadow-sm md:p-10">
      <h1 className="mb-6 text-2xl font-bold text-[#004FB8]">データについて</h1>
      <div className="space-y-4 leading-7">
        <p>このサイトは、日本保守党の本部・支部・所属議員の政治団体について、総務省・都道府県選挙管理委員会が公表した収支報告書を年ごとの項目別合計で整理する非公式サイトです。</p>
        <p>公開されている収支報告書を見やすくまとめることを目的にしています。原本をAIが読み取り、人が検算しています。</p>
        <p>金額は円です。取引一覧の1行は収支報告書の項目別年間合計であり、個々の取引ではありません。数字・注記は収支報告書等の記載を転記しています。原本の画像と公表情報をご確認ください。</p>
        <p>同名の別団体は掲載していません。寄附者の個人名・住所は掲載していません。</p>
      </div>
      <section className="mt-8 rounded-xl bg-[#edf4fc] p-5">
        <h2 className="text-xl font-bold text-[#004FB8]">作成者・元のシステム</h2>
        <p className="mt-3 font-semibold">{SITE_LINKS.creator.label}</p>
        <nav aria-label="作成者のリンク" className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          {SITE_LINKS.creator.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="text-[#004FB8] underline">{link.label}</a>)}
        </nav>
        <p className="mt-4">元のシステム：<a className="text-[#004FB8] underline" href={SITE_LINKS.original.href} target="_blank" rel="noreferrer">{SITE_LINKS.original.label}</a>を改変しています。</p>
        <a className="mt-2 inline-block text-[#004FB8] underline" href={SITE_LINKS.modifiedSource.href} target="_blank" rel="noreferrer">{SITE_LINKS.modifiedSource.label}</a>
      </section>
      <h2 className="mt-8 mb-3 text-xl font-bold">対象団体（10団体）</h2>
      <ul className="grid gap-2 sm:grid-cols-2">{organizations.map((name) => <li key={name} className="rounded border border-slate-200 px-3 py-2">{name}</li>)}</ul>
      <h2 className="mt-8 mb-3 text-xl font-bold">対象年と公表資料</h2>
      <p className="mb-3">対象年は2023〜2026年です。2026年分は未公表として表示します。以下は確認した団体・年ごとの公表資料です。</p>
      <ul className="space-y-2">{sources.map((item) => <li key={`${item.slug}-${item.year}`} className="rounded border border-slate-200 p-3 text-sm"><span className="font-semibold">{item.name}・{item.year}年分</span>（公表日: {item.published}） — <a className="text-[#004FB8] underline" href={item.pdf_url} target="_blank" rel="noreferrer">原本PDF</a>{item.notes && <p className="mt-1 leading-6">{item.notes}</p>}</li>)}</ul>
      <h2 className="mt-8 mb-3 text-xl font-bold">未取得・未公表など</h2>
      <ul className="space-y-3">{missingData.filter((item) => item.slug !== "*").map((item, index) => <li key={`${item.slug}-${item.year}-${item.document}-${index}`} className="rounded-lg border border-slate-200 p-4"><strong>{item.name}{item.year ? `・${item.year}年分` : ""}：{item.status_label}{item.document ? `（${item.document}）` : ""}</strong><p className="mt-1 text-sm leading-6">{item.detail}</p>{item.source_hint && <p className="mt-2 text-xs">{/^https?:\/\//.test(item.source_hint) ? <a className="text-[#004FB8] underline" href={item.source_hint} target="_blank" rel="noreferrer">出典・公表一覧</a> : item.source_hint}</p>}</li>)}</ul>
      <p className="mt-3 rounded-lg bg-[#edf4fc] p-4 text-sm leading-6">全団体の2026年分：未公表（総務省・各選管とも2027年秋の公表見込み）</p>
    </main>
  );
}
