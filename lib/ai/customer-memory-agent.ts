import { z } from "zod";
import { centChat, getAssistantJson } from "@/lib/ai/client";

export const customerMemorySchema = z.object({
  summary: z.string(),
  requirements: z.array(z.string()),
  objections: z.array(z.string()),
  preferences: z.array(z.string()),
  nextBestAction: z.string(),
});

export async function summarizeCustomerContext(input: string) {
  const response = await centChat({
    messages: [
      { role: "system", content: "Summarize only authorized customer context supplied by the tenant. Do not infer sensitive traits or invent history. Return JSON." },
      { role: "user", content: input },
    ],
    jsonObject: true,
  });
  return customerMemorySchema.parse(getAssistantJson(response));
}
