import "server-only";
import Link from "next/link";
import HomeOrganizationCard from "@/client/components/home/HomeOrganizationCard";
import OrganizationAvatar from "@/client/components/home/OrganizationAvatar";
import MainColumn from "@/client/components/layout/MainColumn";
import { formatUpdatedAt } from "@/client/lib/format-date";
import { loadHomePageData } from "@/server/contexts/public-finance/presentation/loaders/load-home-page-data";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";
import { MissingDataCards } from "@/client/components/common/SourceNotes";
import { shareMetadata } from "@/app/site-metadata";
import { SITE_NAME, SITE_URL } from "@/app/site-links";

export const metadata = { ...shareMetadata(undefined, "/", SITE_NAME) };

const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "日本保守党 まる見え政治資金（非公式）",
  alternateName: SITE_NAME,
  url: new URL("/", `${SITE_URL}/`).toString(),
  inLanguage: "ja-JP",
};

export default async function HomePage() {
  const data = await loadHomePageData(PublishedFiscalYears.all).catch(() => null);
  const updatedAt = formatUpdatedAt(data?.lastUpdatedAt ?? null);
  return (
    <MainColumn spacing="home" width="wide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd).replace(/</g, "\\u003c") }} />
      <h1 className="sr-only">{SITE_NAME}</h1>
      {data?.parties.map((party) => <HomeOrganizationCard key={party.slug} tone="party" slug={party.slug} name={party.displayName} title={`${party.displayName}の収支`} avatar={<OrganizationAvatar slug={party.slug} alt={`${party.displayName}の代表者`} hasPhoto={party.hasPhoto} />} updatedAt={updatedAt} years={party.years} defaultYear={PublishedFiscalYears.defaultYear} />)}
      {data?.groups && data.groups.length > 0 && <section className="rounded-xl bg-white p-5"><h2 className="mb-4 text-xl font-bold text-[#004FB8]">政治団体の収支</h2><div className="grid gap-4 md:grid-cols-2">{data.groups.map((group) => <HomeOrganizationCard key={group.slug} tone="group" slug={group.slug} name={group.displayName} subtitle={group.orgName ?? undefined} avatar={<OrganizationAvatar slug={group.slug} alt={`${group.displayName}の代表者`} hasPhoto={group.hasPhoto} />} updatedAt={updatedAt} years={group.years} defaultYear={PublishedFiscalYears.defaultYear} />)}</div></section>}
      <section className="rounded-xl bg-white p-5"><h2 className="mb-4 text-xl font-bold text-[#004FB8]">未取得・未公表など</h2><MissingDataCards /></section>
      <section className="rounded-xl bg-[#edf4fc] p-5"><h2 className="font-bold text-[#004FB8]">2026年分</h2><p className="mt-2 text-sm leading-6">未公表（総務省・各選挙管理委員会の公表は2027年秋の見込み）</p></section>
      <section id="explanation" className="rounded-xl bg-white p-5"><h2 className="text-lg font-bold text-[#004FB8]">データについて</h2><p className="mt-2 text-sm leading-6">各行は収支報告書の項目別年間合計です。個々の取引ではありません。詳細は<Link className="underline" href="/about">データについて</Link>をご覧ください。</p></section>
    </MainColumn>
  );
}
