import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-4xl font-bold">Orbit Sales OS</h1>
      <p className="mt-4 text-slate-600">AI-assisted sales intelligence and verified revenue operations.</p>
      <Link className="mt-8 inline-block rounded-md bg-slate-900 px-4 py-2 text-white" href="/login">Sign in</Link>
    </main>
  );
}
