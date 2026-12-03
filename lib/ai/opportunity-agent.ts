import { z } from "zod";
import { centChat, getAssistantJson } from "@/lib/ai/client";

export const opportunityAnalysisSchema = z.object({
  companyName: z.string().min(1),
  buyingSignal: z.string().min(1),
  evidence: z.array(z.object({ text: z.string(), sourceUrl: z.string().url().optional() })),
  opportunityScore: z.number().min(0).max(100),
  confidence: z.number().min(0).max(1),
  explanation: z.string(),
});

export async function analyzeOpportunity(input: string) {
  const response = await centChat({
    messages: [
      { role: "system", content: "Analyze only supplied business evidence. Never invent companies, facts, verification, or source URLs. Return a JSON object." },
      { role: "user", content: input },
    ],
    jsonObject: true,
  });
  return opportunityAnalysisSchema.parse(getAssistantJson(response));
}
