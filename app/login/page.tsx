"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) setError(authError.message);
      else setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in. Check your Supabase configuration.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-20">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {sent ? <p className="mt-4">Check your email for a secure sign-in link.</p> : (
        <form className="mt-6 space-y-4" onSubmit={signIn}>
          <label className="block text-sm font-medium">Email
            <input className="mt-1 w-full rounded border px-3 py-2" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button disabled={busy} className="w-full rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60" type="submit">{busy ? "Sending…" : "Send magic link"}</button>
        </form>
      )}
    </main>
  );
}
