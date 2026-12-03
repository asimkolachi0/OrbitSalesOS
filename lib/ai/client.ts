import { getServerEnv } from "@/lib/env";
import { centChatResponseSchema, type CentChatResponse } from "@/lib/ai/types";

export class CentAiError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "CentAiError";
  }
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  jsonObject?: boolean;
  timeoutMs?: number;
  retries?: number;
}

export async function centChat(options: ChatOptions): Promise<CentChatResponse> {
  const env = getServerEnv();
  if (!env.CENT_DEV_API_KEY) throw new CentAiError("CENT_DEV_API_KEY is not configured.");
  if (!env.CENT_DEV_MODEL && !options.model) throw new CentAiError("CENT_DEV_MODEL or a model override is required.");

  const baseUrl = env.CENT_DEV_API_BASE_URL.replace(/\/$/, "");
  const url = `${baseUrl}/chat/completions`;
  const retries = Math.max(0, Math.min(options.retries ?? 2, 5));

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 30_000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.CENT_DEV_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: options.model ?? env.CENT_DEV_MODEL,
          messages: options.messages,
          temperature: options.temperature,
          max_tokens: options.maxTokens,
          ...(options.jsonObject ? { response_format: { type: "json_object" } } : {}),
        }),
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new CentAiError(`Cent AI request failed (${response.status}): ${detail.slice(0, 500)}`);
      }
      return centChatResponseSchema.parse(await response.json());
    } catch (error) {
      if (attempt === retries) {
        if (error instanceof CentAiError) throw error;
        throw new CentAiError("Cent AI request timed out or could not be completed.", error);
      }
      await new Promise((resolve) => setTimeout(resolve, 300 * 2 ** attempt));
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new CentAiError("Cent AI request exhausted retries.");
}

export function getAssistantJson(response: CentChatResponse): unknown {
  const content = response.choices[0]?.message.content;
  if (!content) throw new CentAiError("Cent AI returned an empty response.");
  try {
    return JSON.parse(content);
  } catch (error) {
    throw new CentAiError("Cent AI did not return valid JSON.", error);
  }
}
