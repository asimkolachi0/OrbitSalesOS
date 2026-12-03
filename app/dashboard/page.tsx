import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold">Sales OS Dashboard</h1>
      <p className="mt-2 text-slate-600">Signed in as {user.email}</p>
      <section className="mt-8 rounded border bg-white p-6">
        <h2 className="font-semibold">Workspace setup</h2>
        <p className="mt-2 text-sm text-slate-600">Organization provisioning and feature modules are next.</p>
      </section>
    </main>
  );
}
