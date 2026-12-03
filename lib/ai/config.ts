import { getServerEnv } from "@/lib/env";

export function getCentAiConfig() {
  const env = getServerEnv();
  return {
    apiKeyConfigured: Boolean(env.CENT_DEV_API_KEY),
    baseUrl: env.CENT_DEV_API_BASE_URL,
    model: env.CENT_DEV_MODEL,
  };
}
