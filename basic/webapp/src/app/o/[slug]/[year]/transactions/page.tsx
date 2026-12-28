import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteBottomBlock from "@/client/components/common/SiteBottomBlock";
import TransparencySection from "@/client/components/common/TransparencySection";
import Breadcrumbs from "@/client/components/layout/Breadcrumbs";
import MainColumn from "@/client/components/layout/MainColumn";
import RevealOnScroll from "@/client/components/layout/RevealOnScroll";
import SectionCard from "@/client/components/layout/SectionCard";
import InteractiveTransactionTable from "@/client/components/top-page/features/transactions-table/InteractiveTransactionTable";
import { loadTransactionsPageData } from "@/server/contexts/public-finance/presentation/loaders/load-transactions-page-data";
import { loadOrganizations } from "@/server/contexts/public-finance/presentation/loaders/load-organizations";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";
import { formatUpdatedAt } from "@/client/lib/format-date";
import type { TransactionSort } from "@/client/lib/transaction-sort";
import type { TransactionListSortBy } from "@/server/contexts/public-finance/domain/repositories/transaction-list-repository.interface";
import { shareMetadata } from "@/app/site-metadata";

/** 並び順をサーバーでの並べ方にする。支出・収入が多い順は、収入をプラス・支出をマイナスとした金額で並べる */
const SERVER_SORT: Record<
  TransactionSort,
  { sortBy: TransactionListSortBy; order: "asc" | "desc" }
> = {
  new: { sortBy: "date", order: "desc" },
  old: { sortBy: "date", order: "asc" },
  amountDesc: { sortBy: "amount", order: "desc" },
  amountAsc: { sortBy: "amount", order: "asc" },
  expDesc: { sortBy: "signedAmount", order: "asc" },
  incDesc: { sortBy: "signedAmount", order: "desc" },
};

interface TransactionsPageProps {
  params: Promise<{
    slug: string;
    year: string;
  }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const { organizations } = await loadOrganizations();
  return organizations.flatMap(({ slug }) =>
    PublishedFiscalYears.all.map((year) => ({ slug, year: String(year) })),
  );
}


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; year: string }>;
}): Promise<Metadata> {
  const { slug, year } = await params;
  const { organizations } = await loadOrganizations();
  const organization = organizations.find((org) => org.slug === slug);

  const title = organization?.displayName ? `${organization.displayName}の年間項目一覧` : "政治資金の年間項目一覧";
  const pageTitle = `${title} ${year}年分｜日本保守党 まる見え政治資金（非公式）`;
  const description = `${organization?.displayName ?? "政治団体"}の${year}年分収支報告書の項目別年間合計一覧です。個々の取引ではありません。`;
  return {
    title,
    description,
    ...shareMetadata(undefined, `/o/${slug}/${year}/transactions`, pageTitle, description),
  };
}

export default async function TransactionsPage({ params }: TransactionsPageProps) {
  const { slug, year: yearParam } = await params;

  // 年度の妥当性をチェック（4桁の数字でない・公開していない年度は 404）
  const financialYear = Number(yearParam);
  if (!/^\d{4}$/.test(yearParam) || !PublishedFiscalYears.includes(financialYear)) {
    notFound();
  }

  // slugの妥当性をチェック
  const { organizations } = await loadOrganizations();
  if (!organizations.some((org) => org.slug === slug)) {
    notFound();
    return;
  }

  const slugs = [slug];
  const page = 1;
  const perPage = 1000;
  const sort: TransactionSort = "new";

  try {
    const data = await loadTransactionsPageData({
      slugs,
      page,
      perPage,
      financialYear,
      ...SERVER_SORT[sort],
    });

    const organization = data.politicalOrganizations.find((org) => org.slug === slug);
    const organizationName = organization?.displayName || "未登録の政治団体";
    const updatedAt = formatUpdatedAt(data.lastUpdatedAt ?? null);
    const parent = {
      label: `${organizationName}の収支・${financialYear}年`,
      href: `/o/${slug}/${financialYear}`,
    };

    return (
      <MainColumn spacing="compact">
        <div className="flex flex-col gap-5">
          <Breadcrumbs parent={parent} current="すべての出入金" />
          <SectionCard
            id="transactions"
            iconSrc="/icons/icon-cashback.svg"
            iconLabel="Cash move icon"
            eyebrow={`${organizationName}・${financialYear}年`}
            title="すべての出入金"
            updatedAt={updatedAt}
            headingLevel="h1"
          >
            <p className="mb-3 text-sm leading-6 text-slate-700">この一覧は収支報告書の項目ごとの年間合計です。個々の取引ではありません。</p>
            <InteractiveTransactionTable
              slug={slug}
              year={financialYear}
              transactions={data.transactions}
            />
          </SectionCard>
        </div>
        <SiteBottomBlock band={<TransparencySection variant="transactions" />} />
        <Breadcrumbs parent={parent} current="すべての出入金" position="bottom" />
        <RevealOnScroll />
      </MainColumn>
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes("not found")) {
      notFound();
    }

    throw error;
  }
}
