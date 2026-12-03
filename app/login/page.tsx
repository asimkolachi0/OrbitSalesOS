"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setError("");
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (authError) setError(authError.message);
    else setSent(true);
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-20">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {sent ? <p className="mt-4">Check your email for a secure sign-in link.</p> : (
        <form className="mt-6 space-y-4" onSubmit={(event) => { event.prevent.preventDefault(); void signIn(); }}>
          <label className="block text-sm font-medium">Email
            <input className="mt-1 w-full rounded border px-3 py-2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="w-full rounded bg-slate-900 px-4 py-2 text-white" type="submit">Send magic link</button>
        </form>
      )}
    </main>
  );
}
