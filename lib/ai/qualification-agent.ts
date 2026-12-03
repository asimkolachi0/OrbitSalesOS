import { z } from "zod";
import { centChat, getAssistantJson } from "@/lib/ai/client";

export const qualificationSchema = z.object({
  qualified: z.boolean(),
  confidence: z.number().min(0).max(1),
  reasons: z.array(z.string()),
  missingEvidence: z.array(z.string()),
});

export async function qualifyResult(input: string) {
  const response = await centChat({
    messages: [
      { role: "system", content: "Qualify only against explicit supplied evidence and verification criteria. Never infer verification. Return JSON." },
      { role: "user", content: input },
    ],
    jsonObject: true,
  });
  return qualificationSchema.parse(getAssistantJson(response));
}
