import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prisma } from "@/server/contexts/shared/infrastructure/prisma";
import { PrismaTransactionRepository } from "@/server/contexts/shared/infrastructure/repositories/prisma-transaction.repository";
import { MfCsvJournalSource } from "@/server/contexts/data-import/infrastructure/mf/mf-csv-journal-source";
import { PreviewMfCsvUsecase } from "@/server/contexts/data-import/application/usecases/preview-mf-csv-usecase";
import { SavePreviewTransactionsUsecase } from "@/server/contexts/data-import/application/usecases/save-preview-transactions-usecase";
import { parseCsv } from "@/server/contexts/shared/infrastructure/csv/parse-csv";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const dataRoot = path.resolve(repoRoot, "../data_copy/marumie_hoshu_v1/data");
const transactionRepository = new PrismaTransactionRepository(prisma);
const previewUsecase = new PreviewMfCsvUsecase(transactionRepository, new MfCsvJournalSource());
const saveUsecase = new SavePreviewTransactionsUsecase(transactionRepository, {
  async invalidateWebappCache() {},
});

function records(csv: string): Record<string, string>[] {
  const [headers, ...rows] = parseCsv(csv.trim());
  if (!headers) return [];
  return rows.map((values) => Object.fromEntries(headers.map((header, i) => [header, values[i] ?? ""])));
}

async function main() {
  if (process.argv.includes("--reset-local")) {
    const databaseUrl = process.env.DATABASE_URL;
    const host = databaseUrl ? new URL(databaseUrl).hostname : "";
    if (!["localhost", "127.0.0.1", "::1"].includes(host)) {
      throw new Error("--reset-local is restricted to a local database URL");
    }
    await prisma.politicalOrganization.deleteMany();
  }
  const organizations = records(await fs.readFile(path.join(dataRoot, "organizations_v1.csv"), "utf8"));
  const balances = records(await fs.readFile(path.join(dataRoot, "balance_snapshots_v1.csv"), "utf8"));
  const imported = new Map<string, bigint>();
  let savedTransactionCount = 0;

  for (const organization of organizations) {
    const saved = await prisma.politicalOrganization.upsert({
      where: { slug: organization.slug },
      create: { slug: organization.slug, displayName: organization.name, orgName: organization.name, websiteUrl: null, snsUrls: [], photoPath: null },
      update: { displayName: organization.name, orgName: organization.name, websiteUrl: null, snsUrls: [], photoPath: null },
    });
    imported.set(organization.slug, saved.id);

    const csvContent = await fs.readFile(path.join(dataRoot, "mf_csv", `${organization.slug}.csv`), "utf8");
    const preview = await previewUsecase.execute({ csvContent, politicalOrganizationId: saved.id.toString() });
    const invalidRows = preview.transactions.filter((transaction) => transaction.status === "invalid");
    if (invalidRows.length > 0) {
      throw new Error(`${organization.slug}: invalid rows ${invalidRows.length}; import stopped before saving this organization`);
    }
    const result = await saveUsecase.execute({ validTransactions: preview.transactions, politicalOrganizationId: saved.id.toString() });
    if (result.errors.length > 0) throw new Error(`${organization.slug}: ${result.errors.join("; ")}`);
    savedTransactionCount += result.savedCount;

    const typeByYear = new Map<string, string>();
    for (const [entry, code] of Object.entries({ 政党: "01", "政党の支部": "02" })) {
      for (const item of (organization.dantai_kbn_by_year ?? "").split(";")) {
        const [year, kind] = item.split(":");
        if (kind === entry) typeByYear.set(year, code);
      }
    }
    for (const item of (organization.dantai_kbn_by_year ?? "").split(";")) {
      const [yearText, kind] = item.split(":");
      if (!yearText || !kind || !typeByYear.has(yearText)) continue;
      await prisma.organizationReportProfile.upsert({
        where: { politicalOrganizationId_financialYear: { politicalOrganizationId: saved.id, financialYear: Number(yearText) } },
        create: { politicalOrganizationId: saved.id, financialYear: Number(yearText), details: { organizationType: typeByYear.get(yearText) } },
        update: { details: { organizationType: typeByYear.get(yearText) } },
      });
    }
  }

  for (const organization of [
    { slug: "hoshu-hokkaido", name: "日本保守党北海道支部" },
    { slug: "hoshu-fukuoka", name: "日本保守党福岡支部" },
  ]) {
    const saved = await prisma.politicalOrganization.upsert({
      where: { slug: organization.slug },
      create: { slug: organization.slug, displayName: organization.name, orgName: organization.name, websiteUrl: null, snsUrls: [], photoPath: null },
      update: { displayName: organization.name, orgName: organization.name, websiteUrl: null, snsUrls: [], photoPath: null },
    });
    imported.set(organization.slug, saved.id);
  }

  for (const balance of balances) {
    const organizationId = imported.get(balance.slug);
    if (!organizationId) throw new Error(`Unknown balance snapshot slug: ${balance.slug}`);
    const snapshotDate = new Date(`${balance.snapshot_date}T00:00:00.000Z`);
    const existing = await prisma.balanceSnapshot.findFirst({ where: { politicalOrganizationId: organizationId, snapshotDate } });
    if (existing) {
      await prisma.balanceSnapshot.update({ where: { id: existing.id }, data: { balance: Number(balance.balance) } });
    } else {
      await prisma.balanceSnapshot.create({ data: { politicalOrganizationId: organizationId, snapshotDate, balance: Number(balance.balance) } });
    }
  }

  const [organizationCount, transactionCount, balanceCount] = await Promise.all([
    prisma.politicalOrganization.count(),
    prisma.transaction.count(),
    prisma.balanceSnapshot.count(),
  ]);
  console.log(JSON.stringify({ organizations: organizationCount, transactions: transactionCount, balances: balanceCount, transactionsSavedThisRun: savedTransactionCount, invalidRows: 0 }));
}

main().finally(async () => prisma.$disconnect());
