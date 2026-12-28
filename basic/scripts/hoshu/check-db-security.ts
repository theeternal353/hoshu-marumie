import { PrismaClient } from "@prisma/client";

const tables = [
  "users", "user_invitations", "user_invitation_politicians", "user_politician_assignments",
  "political_organizations", "transactions", "counterparts", "transaction_counterparts",
  "balance_snapshots", "donors", "transaction_donors", "organization_report_profiles",
  "politicians", "politician_org_memberships", "research_fund_books", "research_fund_payees",
  "research_fund_payee_aliases", "research_fund_accounts", "research_fund_legal_category_overrides",
  "research_fund_journal_entries", "research_fund_journal_lines", "research_fund_documents",
  "research_fund_scan_batches", "research_fund_scan_jobs", "research_fund_prompts",
  "research_fund_address_search_prompts", "research_fund_expenditure_groups",
  "research_fund_group_items", "research_fund_group_outcomes", "_prisma_migrations",
];
const quotedTables = tables.map((table) => `'${table}'`).join(",");

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function main() {
  const readonlyUrl = process.env.WEBAPP_READONLY_DATABASE_URL;
  assert(readonlyUrl, "WEBAPP_READONLY_DATABASE_URL is required");
  const prisma = new PrismaClient({ datasources: { db: { url: readonlyUrl } } });
  try {
    const rls = await prisma.$queryRawUnsafe<Array<{ table_name: string; rls_enabled: boolean }>>(
      `SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' AND c.relname IN (${quotedTables})`,
    );
    assert(rls.length === tables.length, `Expected ${tables.length} public tables, found ${rls.length}`);
    assert(rls.every((row) => row.rls_enabled), "RLS is not enabled on every marumie table");

    const policies = await prisma.$queryRawUnsafe<Array<{ tablename: string; policyname: string; roles: string[]; cmd: string }>>(
      `SELECT tablename, policyname, roles, cmd FROM pg_policies
       WHERE schemaname = 'public' AND tablename IN (${quotedTables})`,
    );
    const unsafePolicies = policies.filter((policy) =>
      policy.roles.some((role) => ["anon", "authenticated", "public"].includes(role.toLowerCase())),
    );
    assert(unsafePolicies.length === 0, "A public/anon/authenticated policy exists on a marumie table");
    assert(
      policies.some((policy) => policy.policyname === "marumie_webapp_ro_select" && policy.cmd === "SELECT"),
      "The read-only webapp SELECT policy is missing",
    );

    await prisma.$queryRaw`SELECT id FROM public.transactions LIMIT 1`;
    let insertDenied = false;
    try {
      await prisma.$executeRawUnsafe("INSERT INTO public.transactions DEFAULT VALUES");
    } catch (error) {
      insertDenied = String(error).toLowerCase().includes("permission denied") || String(error).includes("42501");
    }
    assert(insertDenied, "A write through WEBAPP_READONLY_DATABASE_URL did not fail for lack of permission");
    console.log(`OK: RLS on ${rls.length} tables, no public API policies, read works, write denied.`);
  } finally {
    await prisma.$disconnect();
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  assert(supabaseUrl && anonKey, "Local SUPABASE_URL and SUPABASE_ANON_KEY are required for the PostgREST check");
  const results = await Promise.all(tables.map(async (table) => {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}?select=*&limit=1`, {
      headers: { apikey: anonKey, authorization: `Bearer ${anonKey}` },
    });
    if (response.status === 401 || response.status === 403) return;
    assert(response.ok, `PostgREST request for ${table} returned HTTP ${response.status}`);
    const rows: unknown = await response.json();
    assert(Array.isArray(rows) && rows.length === 0, `PostgREST exposed rows from ${table}`);
  }));
  console.log(`OK: local PostgREST anon requests returned denied/empty for ${results.length} tables.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "DB security check failed");
  process.exitCode = 1;
});
