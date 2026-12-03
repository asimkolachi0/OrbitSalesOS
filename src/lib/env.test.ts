import { describe, expect, it, vi } from "vitest";
import { getSupabaseEnv } from "@/lib/env";

describe("Supabase environment validation", () => {
  it("accepts a Supabase publishable key", () => {
    const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const oldPublishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const oldAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://lnzgqtdncczbmmccpdet.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    expect(getSupabaseEnv().NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe("sb_publishable_test");
    if (oldUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = oldUrl;
    if (oldPublishable === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = oldPublishable;
    if (oldAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = oldAnon;
  });
});
