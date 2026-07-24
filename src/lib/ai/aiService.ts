import { createGroqTutorStream } from "@/lib/ai/groqProvider";
import { createTutorSystemPrompt } from "@/lib/ai/prompts";
import type { AiTutorRequest } from "@/lib/ai/types";

export function streamTutorResponse(request: AiTutorRequest) {
  return createGroqTutorStream({
    message: request.message,
    conversationHistory: request.conversationHistory.slice(-6),
    systemPrompt: createTutorSystemPrompt(
      request.languageName,
      request.languageNativeName,
      request.level,
    ),
  });
}
