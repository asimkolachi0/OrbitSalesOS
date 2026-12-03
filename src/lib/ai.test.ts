import { describe, expect, it, vi } from "vitest";
import { CentAiError, getAssistantJson } from "@/lib/ai/client";

vi.mock("@/lib/env", () => ({
  getServerEnv: () => ({
    CENT_DEV_API_KEY: "test-key",
    CENT_DEV_API_BASE_URL: "https://cent-ai.dev/v1",
    CENT_DEV_MODEL: "test-model",
  }),
}));

describe("Cent AI client", () => {
  it("extracts JSON from a valid chat response", () => {
    const value = getAssistantJson({
      choices: [{ message: { content: '{"qualified":true}' } }],
    });
    expect(value).toEqual({ qualified: true });
  });

  it("rejects empty AI responses", () => {
    expect(() => getAssistantJson({ choices: [{ message: { content: null } }] })).toThrow(CentAiError);
  });

  it("rejects malformed JSON", () => {
    expect(() => getAssistantJson({ choices: [{ message: { content: "not json" } }] })).toThrow(CentAiError);
  });
});
