import { z } from "zod";

const supabaseClientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  // Compatibility with older Supabase projects that still use the anon key.
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
}).refine(
  (values) => Boolean(values.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || values.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  { message: "Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (recommended) or NEXT_PUBLIC_SUPABASE_ANON_KEY." }
);

export function getSupabaseEnv() {
  const parsed = supabaseClientEnvSchema.parse(process.env);
  return {
    url: parsed.NEXT_PUBLIC_SUPABASE_URL,
    key: parsed.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  };
}
