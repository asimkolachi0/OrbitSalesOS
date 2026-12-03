import { z } from "zod";
import { centChat, getAssistantJson } from "@/lib/ai/client";

export const salesAgentOutputSchema = z.object({
  summary: z.string(),
  objections: z.array(z.string()),
  nextActions: z.array(z.string()),
  draft: z.string().optional(),
  approvalRequired: z.literal(true).default(true),
});

export async function analyzeSalesContext(input: string) {
  const response = await centChat({
    messages: [
      { role: "system", content: "Act as a sales workflow assistant. Do not claim messages were sent. Draft external communications, but require human approval. Return JSON." },
      { role: "user", content: input },
    ],
    jsonObject: true,
  });
  return salesAgentOutputSchema.parse(getAssistantJson(response));
}
