import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  CENT_DEV_API_KEY: z.string().min(1).optional(),
  CENT_DEV_API_BASE_URL: z.string().url().optional(),
  CENT_DEV_MODEL: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

export const env = envSchema.parse(process.env);
