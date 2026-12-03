# Orbit Sales OS

Production-oriented AI Sales OS foundation for Next.js, Supabase, and a configurable AI provider.

## Phase 1 status

The repository includes Next.js App Router, Supabase SSR browser/server clients, email magic-link authentication, and a tenant-oriented schema/RLS migration (see `supabase/migrations/`). The current work configures Supabase using the public publishable key and fixes the login form submission flow.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Add your Supabase project URL and **publishable** key as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Never place a Supabase secret/service-role key in browser code or commit it to Git. Add it only to a trusted server environment if a future server-only feature specifically requires it.
4. Apply migrations in `supabase/migrations/` using Supabase CLI or the SQL editor.
5. Add `${NEXT_PUBLIC_APP_URL}/auth/callback` to the Supabase Auth redirect URL allow-list.
6. Run `npm install` and `npm run dev`.

## Vercel

Configure the public URL and publishable key as environment variables in the Vercel project. Keep secret keys in server-only Vercel environment variables and never use a `NEXT_PUBLIC_` prefix for them. Also allow-list the deployed auth callback URL in Supabase.

## Security note

If a secret key has been shared in chat, logs, or source control, revoke/rotate it in the Supabase dashboard immediately. RLS protects access made with the publishable key; server-only secret keys bypass RLS and must not be used for normal tenant-scoped requests.
