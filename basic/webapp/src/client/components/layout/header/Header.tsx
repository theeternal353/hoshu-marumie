import Link from "next/link";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";

export default async function Header() {
  const { organizations } = await loadOrganizations().catch(() => ({ organizations: [] }));
  return (
    <header className="sticky top-0 z-40 border-b border-[#d7e1ee] bg-white/95 backdrop-blur">
      <nav aria-label="メインメニュー" className="mx-auto flex min-h-16 max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2">
        <Link className="mr-auto text-base font-bold text-[#004FB8]" href="/">日本保守党 まる見え政治資金（非公式） <span className="text-xs text-[#8A5A00]">公開情報限定Ver.</span></Link>
        <span className="basis-full -mt-1 text-xs text-slate-700 lg:basis-auto">チームみらいとは関係ありません</span>
        <Link className="text-sm font-semibold hover:underline" href="/">政党・政治団体</Link>
        <Link className="text-sm font-semibold hover:underline" href="/about">データについて</Link>
        {organizations.slice(0, 5).map((organization) => (
          <Link key={organization.slug} className="hidden text-xs text-slate-700 hover:underline lg:inline" href={`/o/${encodeURIComponent(organization.slug)}/${PublishedFiscalYears.defaultYear}`}>
            {organization.displayName}
          </Link>
        ))}
      </nav>
    </header>
  );
}
