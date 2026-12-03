# OrbitSalesOS

A tenant-isolated AI sales operations platform. The repository was empty when implementation began; Phase 1 establishes the Next.js/Supabase foundation and database security baseline.

## Development plan

1. **Foundation (implemented):** App Router + TypeScript, Supabase SSR authentication, protected route, organization bootstrap, initial relational schema, RLS, tests/tooling.
2. **Opportunity Radar:** ICP, company/signal ingestion, evidence provenance, deduplication, scoring and freshness.
3. **Deal Closer:** Deal pipeline, human-approved actions, structured AI service adapter after verifying Cent Dev's official API contract.
4. **Customer Memory:** Tenant-isolated profiles, interactions, summaries, retention and deletion controls.
5. **Attribution:** Recorded vs projected revenue, campaign links, attribution and audit trail.
6. **Verified Results:** Criteria, deduplication, dispute workflow, immutable billing ledger; no charge without explicit payment authorization.
7. **Hardening/deploy:** Integration and RLS tests, rate limits, monitoring, accessibility, performance and Vercel deployment.

## Initial database architecture

- `profiles` is keyed to `auth.users`; organization membership is many-to-many through `organization_members`.
- Every business/domain record carries a non-null `organization_id`. Foreign keys cascade on tenant deletion and indexes begin with the tenant key.
- `is_org_member` / `can_write_org` are narrowly scoped `SECURITY DEFINER` predicates to avoid recursive membership-table RLS. Roles are `owner`, `admin`, `member`, and `viewer`; viewer is read-only.
- Tenant tables have RLS enabled and tenant membership policies. Organization creation is performed atomically by `create_organization()` so users cannot create an orphaned tenant or self-assign arbitrary memberships.
- Billing and audit records are append-only in this initial policy baseline. Service-role credentials are server-only and are not used in browser code.
- AI, outbound messaging, billing integrations, and data discovery are intentionally not represented as working integrations in Phase 1.

## Getting started

Requirements: Node.js 20+, npm, and a Supabase project.

1. `cp .env.example .env.local` and set the Supabase project URL and anon/publishable key.
2. Apply `supabase/migrations/202612030001_initial_schema.sql` to the Supabase project using the SQL editor or Supabase CLI.
3. Install and run: `npm install && npm run dev`.
4. Visit `/login`, sign in or create an account, then use the protected `/dashboard`.
5. Configure Supabase Auth email redirect URLs to include `{NEXT_PUBLIC_APP_URL}/auth/callback`.

Do not put `SUPABASE_SERVICE_ROLE_KEY` in any `NEXT_PUBLIC_*` variable or client module. It is included as a placeholder only for future trusted server-side administrative jobs; Phase 1 does not need it.

## Tests and checks

- `npm run typecheck`
- `npm test`
- `npm run build`
- The database policy test at `supabase/tests/rls.sql` uses Supabase's pgTAP extension and should be run against a local Supabase test database (`supabase test db`).

Tests have been added but could not be executed in this GitHub-only environment (no local runtime or configured Supabase project is available). Apply migrations and run checks before deployment.

## Vercel deployment

Import the repository into Vercel, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` in the project environment, deploy, then add the deployed callback URL to Supabase Auth redirect allow-lists. Add secrets only when an actual server-side integration is implemented. No Cent Dev endpoint, model, or auth scheme is assumed by this Phase 1 foundation.
