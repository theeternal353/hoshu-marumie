import "server-only";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";

interface TransactionsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const { organizations } = await loadOrganizations();
  return organizations.map(({ slug }) => ({ slug }));
}


export default async function TransactionsPage({ params }: TransactionsPageProps) {
  const { slug } = await params;

  // slugの妥当性をチェック
  const { organizations } = await loadOrganizations();
  const isValidSlug = organizations.some((org) => org.slug === slug);

  if (!isValidSlug) {
    notFound();
    return;
  }

  return <main className="mx-auto max-w-3xl p-6"><h1 className="text-2xl font-bold">年度を選択してください</h1><Link className="mt-4 inline-block text-[#004FB8] underline" href={`/o/${slug}/${PublishedFiscalYears.defaultYear}/transactions`}>{PublishedFiscalYears.defaultYear}年分の項目一覧を見る</Link></main>;
}
