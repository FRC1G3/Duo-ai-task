import Groq from "groq-sdk";

import type { AiProviderRequest } from "@/lib/ai/types";

export async function createGroqTutorStream(
  request: AiProviderRequest,
): Promise<AsyncIterable<string>> {
  const client = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  const stream = await client.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    stream: true,
    messages: [
      { role: "system", content: request.systemPrompt },
      ...request.conversationHistory.map((item) => ({
        role: item.role === "ai" ? ("assistant" as const) : ("user" as const),
        content:
          item.role === "teacher"
            ? `[Teacher] ${item.content}`
            : item.content,
      })),
      { role: "user", content: request.message },
    ],
  });

  return {
    async *[Symbol.asyncIterator]() {
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;

        if (content) {
          yield content;
        }
      }
    },
  };
}
