import Link from "next/link";
import { SITE_LINKS } from "@/app/site-links";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-[#d7e1ee] bg-white text-[#17324f]">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8 text-sm">
        <p className="font-bold">非公式サイト｜AIが収集・整理</p>
        <p>出典：総務省 政治資金収支報告書、各都道府県選挙管理委員会</p>
        <section aria-label="作成者と関連リンク" className="space-y-2">
          <p className="font-semibold">{SITE_LINKS.creator.label}</p>
          <nav aria-label="作成者のリンク" className="flex flex-wrap gap-x-4 gap-y-2">
            {SITE_LINKS.creator.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="underline">{link.label}</a>)}
          </nav>
        </section>
        <p>
          元のシステム：<a className="underline" href={SITE_LINKS.original.href} target="_blank" rel="noreferrer">チームみらい marumie（AGPL-3.0）を改変</a>
          <span className="mx-2" aria-hidden="true">｜</span>
          <a className="underline" href={SITE_LINKS.modifiedSource.href} target="_blank" rel="noreferrer">{SITE_LINKS.modifiedSource.label}</a>
        </p>
        <p>本サイトの数字の誤りは原本が優先します。</p>
        <nav aria-label="規約" className="flex gap-5"><Link href="/terms">利用規約</Link><Link href="/privacy">プライバシーポリシー</Link></nav>
      </div>
    </footer>
  );
}
