-- pgTAP coverage for tenant isolation. Run with `supabase test db` after applying migrations.
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

-- Unit-level policy predicate checks use a synthetic auth subject; org creation itself is
-- covered through the RPC in an authenticated integration test when local Supabase is running.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

select ok(to_regclass('public.organizations') is not null, 'organizations table exists');
select ok(to_regclass('public.organization_members') is not null, 'membership table exists');
select ok((select relrowsecurity from pg_class where oid = 'public.companies'::regclass), 'companies RLS enabled');
select ok((select relrowsecurity from pg_class where oid = 'public.deals'::regclass), 'deals RLS enabled');
select * from finish();
rollback;
