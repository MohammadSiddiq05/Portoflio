export function assistantConfig() {
  if (process.env.AI_ENABLED !== "true" || !process.env.DATABASE_URL) return;

  // Existing OpenAI installations predate AI_PROVIDER.
  switch (process.env.AI_PROVIDER ?? "openai") {
    case "gemini": {
      const key = process.env.GEMINI_API_KEY?.trim();
      if (!key) return;
      return {
        label: "Google Gemini",
        key,
        url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        options: {
          model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
          max_tokens: 32,
          reasoning_effort: "minimal",
        },
      };
    }
    case "openai": {
      const key = process.env.OPENAI_API_KEY?.trim();
      if (!key) return;
      return {
        label: "OpenAI",
        key,
        url: "https://api.openai.com/v1/chat/completions",
        options: {
          model: process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini",
          max_completion_tokens: 32,
          store: false,
        },
      };
    }
  }
}
