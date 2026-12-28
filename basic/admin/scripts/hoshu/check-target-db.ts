import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const modelTables = Prisma.dmmf.datamodel.models.flatMap((model) => model.dbName ? [model.dbName] : []);
  const marumieTables = [...new Set([...modelTables, "_prisma_migrations"])].sort();
  const publicTables = await prisma.$queryRaw<{ table_name: string }[]>`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;
  const existing = new Set(publicTables.map((row) => row.table_name));
  const conflicts = marumieTables.filter((table) => existing.has(table));
  const rlsStatuses = await prisma.$queryRaw<{ table_name: string; rls_enabled: boolean; policy_count: number }[]>`
    SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled,
           count(p.policyname)::int AS policy_count
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_catalog.pg_policies p ON p.schemaname = n.nspname AND p.tablename = c.relname
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
    GROUP BY c.relname, c.relrowsecurity ORDER BY c.relname
  `;
  const existingCounts: Record<string, string | null> = {};

  for (const table of ["members", "meetings", "speeches"]) {
    if (!existing.has(table)) {
      existingCounts[table] = null;
      continue;
    }
    if (!/^[a-z_]+$/.test(table)) throw new Error("Unexpected table identifier");
    const rows = await prisma.$queryRawUnsafe<{ count: bigint }[]>(`SELECT count(*)::bigint AS count FROM public."${table}"`);
    existingCounts[table] = String(rows[0]?.count ?? 0);
  }

  console.log(JSON.stringify({ publicTableNames: publicTables.map((row) => row.table_name), marumieTableCount: marumieTables.length, conflictingTables: conflicts, existingCounts, rlsStatuses }, null, 2));
  if (conflicts.length > 0) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Database preflight failed");
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
