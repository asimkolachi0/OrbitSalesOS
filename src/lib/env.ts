import { z } from "zod";

const supabaseEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
}).refine(
  (value) => Boolean(value.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || value.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  { message: "Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or the legacy NEXT_PUBLIC_SUPABASE_ANON_KEY." }
);

const serverEnvSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
  CENT_DEV_API_KEY: z.string().min(1).optional(),
  CENT_DEV_API_BASE_URL: z.string().url().default("https://cent-ai.dev/v1"),
  CENT_DEV_MODEL: z.string().min(1).optional(),
});

export function getSupabaseEnv() {
  const value = supabaseEnvSchema.parse(process.env);
  return {
    NEXT_PUBLIC_SUPABASE_URL: value.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      value.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? value.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  };
}

export function getServerEnv() {
  return serverEnvSchema.parse({
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    CENT_DEV_API_KEY: process.env.CENT_DEV_API_KEY,
    CENT_DEV_API_BASE_URL: process.env.CENT_DEV_API_BASE_URL,
    CENT_DEV_MODEL: process.env.CENT_DEV_MODEL,
  });
}
