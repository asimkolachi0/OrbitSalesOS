import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/dashboard/actions";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: organizations } = await supabase.from("organizations").select("id,name,created_at").order("created_at");

  return <main className="mx-auto min-h-screen max-w-5xl px-6 py-10">
    <header className="flex items-center justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">OrbitSalesOS</p><h1 className="mt-2 text-3xl font-semibold">Workspace</h1></div>
      <form action={signOut}><button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm">Sign out</button></form>
    </header>
    <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-semibold">Signed in</h2><p className="mt-1 text-slate-600">{user.email}</p></section>
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="font-semibold">Organizations</h2>
      {organizations?.length ? <ul className="mt-3 space-y-2">{organizations.map((org) => <li key={org.id} className="rounded-lg bg-slate-50 p-3">{org.name}</li>)}</ul> : <p className="mt-2 text-sm text-slate-600">No organization yet. Organization creation is available through the secured `create_organization` database function; the onboarding form will be added with the organization-management phase.</p>}
    </section>
  </main>;
}
