import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { PublishedFiscalYears } from "@/server/contexts/public-finance/domain/models/published-fiscal-years";
import type { Transaction, TransactionType } from "@/shared/models/transaction";
import {
  TRANSACTION_CSV_HEADERS,
  toTransactionCsvRow,
} from "@/server/contexts/public-finance/domain/models/transaction-csv-row";

const outputRoot = join(process.cwd(), "public", "csv");
const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
const prisma = new PrismaClient();

function toTransaction(record: Awaited<ReturnType<typeof prisma.transaction.findMany>>[number]): Transaction {
  return {
    id: record.id.toString(),
    political_organization_id: record.politicalOrganizationId.toString(),
    transaction_no: record.transactionNo || "",
    transaction_date: record.transactionDate,
    financial_year: record.financialYear,
    transaction_type: record.transactionType as TransactionType,
    debit_account: record.debitAccount,
    debit_sub_account: record.debitSubAccount ?? undefined,
    debit_department: record.debitDepartment ?? undefined,
    debit_partner: record.debitPartner ?? undefined,
    debit_tax_category: record.debitTaxCategory ?? undefined,
    debit_amount: Number(record.debitAmount),
    credit_account: record.creditAccount,
    credit_sub_account: record.creditSubAccount ?? undefined,
    credit_department: record.creditDepartment ?? undefined,
    credit_partner: record.creditPartner ?? undefined,
    credit_tax_category: record.creditTaxCategory ?? undefined,
    credit_amount: Number(record.creditAmount),
    description: record.description ?? undefined,
    friendly_category: record.friendlyCategory ?? "",
    memo: record.memo ?? undefined,
    category_key: record.categoryKey,
    label: record.label,
    hash: record.hash || "",
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  };
}

async function main() {
  await rm(outputRoot, { recursive: true, force: true });
  const organizations = await prisma.politicalOrganization.findMany({
    where: { slug: { notIn: ["takegami-koenkai", "takegami-jimusho", "hoshu-higashimikawa"] } },
    select: { slug: true },
    orderBy: { slug: "asc" },
  });
  for (const organization of organizations) {
    for (const year of PublishedFiscalYears.all) {
      const records = await prisma.transaction.findMany({
        where: {
          financialYear: year,
          transactionType: { in: ["income", "expense"] },
          politicalOrganization: { slug: organization.slug },
        },
        orderBy: [{ transactionDate: "desc" }, { transactionNo: "desc" }],
        include: { politicalOrganization: { select: { displayName: true } } },
      });
      const transactions = records.map((record) => ({
        ...toTransaction(record),
        political_organization_name: record.politicalOrganization.displayName,
      }));
      const lines = [
        TRANSACTION_CSV_HEADERS.join(","),
        ...transactions.map((transaction) => {
          const row = toTransactionCsvRow(transaction);
          return [
            row.date,
            quote(row.politicalOrganizationName),
            row.typeLabel,
            row.amount.toString(),
            quote(row.account),
            quote(row.friendlyCategory),
            quote(row.label),
          ].join(",");
        }),
      ];
      const directory = join(outputRoot, organization.slug);
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, `${year}.csv`), `\uFEFF${lines.join("\n")}\n`, "utf8");
    }
  }
  console.log(`CSV を静的出力しました: ${organizations.length} 団体 × ${PublishedFiscalYears.all.length} 年`);
}

main()
  .catch((error) => {
    console.error("CSV 静的書き出しに失敗しました", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
