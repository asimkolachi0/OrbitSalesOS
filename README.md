# Orbit Sales OS

Production-oriented AI Sales OS foundation for Next.js, Supabase, and a configurable Cent-compatible AI provider.

## Phase 1 status

The repository now includes:
- Next.js App Router and TypeScript setup
- Supabase browser/server client helpers
- Authentication callback and login screens
- A complete tenant-oriented PostgreSQL migration
- RLS policies and organization membership helpers
- Zod environment validation
- Initial Vitest setup

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Create a Supabase project.
3. Run `supabase/migrations/202612030001_phase1_schema.sql` in the Supabase SQL editor or via Supabase CLI.
4. Configure an auth redirect URL for `${NEXT_PUBLIC_APP_URL}/auth/callback`.
5. Run `npm install` and `npm run dev`.

## Supabase

The service-role key must only be used in trusted server code. Browser code uses the Supabase anon key and RLS-protected sessions.

## Cent AI

`CENT_DEV_API_KEY`, `CENT_DEV_API_BASE_URL`, and `CENT_DEV_MODEL` are required only for server-side AI calls. The client should be implemented against the provider's verified OpenAI-compatible contract. Do not assume an undocumented endpoint or model.

## Vercel

Set the environment variables listed in `.env.example`, and ensure Supabase's authentication redirect allow-list includes the deployed domain.
