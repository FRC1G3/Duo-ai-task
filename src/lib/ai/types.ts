import type { LanguageCode } from "@/types/chat";

export type AiConversationRole = "student" | "teacher" | "ai";

export interface AiConversationMessage {
  role: AiConversationRole;
  content: string;
}

export interface AiTutorRequest {
  message: string;
  languageCode: LanguageCode;
  languageName: string;
  languageNativeName: string;
  level: "A2";
  conversationHistory: AiConversationMessage[];
}

export interface AiProviderRequest {
  message: string;
  systemPrompt: string;
  conversationHistory: AiConversationMessage[];
}
