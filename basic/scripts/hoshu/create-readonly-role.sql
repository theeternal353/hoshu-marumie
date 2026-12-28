\set ON_ERROR_STOP on
\getenv ro_password MARUMIE_WEBAPP_RO_PASSWORD

-- Supply MARUMIE_WEBAPP_RO_PASSWORD in the invoking shell. It is never stored here.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'marumie_webapp_ro') THEN
    RAISE EXCEPTION 'Role marumie_webapp_ro already exists; have its owner rotate it before rerunning this creation script';
  END IF;
END
$$;

SELECT format(
  'CREATE ROLE marumie_webapp_ro LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS',
  :'ro_password'
)
\gexec

GRANT USAGE ON SCHEMA public TO marumie_webapp_ro;

DO $$
DECLARE
  table_name text;
  target_tables text[] := ARRAY[
    'users', 'user_invitations', 'user_invitation_politicians', 'user_politician_assignments',
    'political_organizations', 'transactions', 'counterparts', 'transaction_counterparts',
    'balance_snapshots', 'donors', 'transaction_donors', 'organization_report_profiles',
    'politicians', 'politician_org_memberships', 'research_fund_books', 'research_fund_payees',
    'research_fund_payee_aliases', 'research_fund_accounts', 'research_fund_legal_category_overrides',
    'research_fund_journal_entries', 'research_fund_journal_lines', 'research_fund_documents',
    'research_fund_scan_batches', 'research_fund_scan_jobs', 'research_fund_prompts',
    'research_fund_address_search_prompts', 'research_fund_expenditure_groups',
    'research_fund_group_items', 'research_fund_group_outcomes', '_prisma_migrations'
  ];
BEGIN
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO marumie_webapp_ro', current_database());
  FOREACH table_name IN ARRAY target_tables LOOP
    IF to_regclass(format('public.%I', table_name)) IS NULL THEN
      RAISE EXCEPTION 'Required marumie table public.% is missing; apply local migrations first', table_name;
    END IF;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM marumie_webapp_ro', table_name);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO marumie_webapp_ro', table_name);
    EXECUTE format('DROP POLICY IF EXISTS marumie_webapp_ro_select ON public.%I', table_name);
    EXECUTE format(
      'CREATE POLICY marumie_webapp_ro_select ON public.%I FOR SELECT TO marumie_webapp_ro USING (true)',
      table_name
    );
  END LOOP;
END
$$;

\unset ro_password
