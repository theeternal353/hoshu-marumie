import type { Metadata } from "next";
import { SITE_LINKS } from "@/app/site-links";
import { shareMetadata } from "@/app/site-metadata";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: "アクセス解析とCookieの利用、個人の寄附者名の掲載について説明します。",
  ...shareMetadata(undefined, "/privacy", "プライバシーポリシー｜日本保守党 まる見え政治資金（非公式）", "アクセス解析・Cookieと個人の寄附者名の掲載について説明します。"),
};

export default function PrivacyPage() {
  return <main className="mx-auto my-8 w-[min(960px,calc(100%-32px))] rounded-2xl bg-white p-8"><h1 className="text-2xl font-bold">プライバシーポリシー</h1><p className="mt-5">このサイトではアクセス解析・Cookieを使っていません。</p><p className="mt-3">個人の寄附者名は掲載していません。</p><p className="mt-6 font-semibold">{SITE_LINKS.creator.label}</p><nav aria-label="作成者のリンク" className="mt-2 flex flex-wrap gap-x-4 gap-y-2">{SITE_LINKS.creator.links.map((link) => <a key={link.href} className="underline" href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}</nav></main>;
}
