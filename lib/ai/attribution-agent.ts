import { z } from "zod";
import { centChat, getAssistantJson } from "@/lib/ai/client";

export const attributionSchema = z.object({
  campaignInsights: z.array(z.string()),
  risks: z.array(z.string()),
  recommendation: z.string(),
  actualRevenueOnly: z.literal(true).default(true),
});

export async function analyzeAttribution(input: string) {
  const response = await centChat({
    messages: [
      { role: "system", content: "Analyze only recorded verified revenue and supplied campaign data. Clearly distinguish estimates; do not invent conversions or revenue. Return JSON." },
      { role: "user", content: input },
    ],
    jsonObject: true,
  });
  return attributionSchema.parse(getAssistantJson(response));
}
