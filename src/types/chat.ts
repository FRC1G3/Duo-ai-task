export type UserRole = "student" | "teacher";
export type MessageRole = UserRole | "ai";
export type AiGenerationState = "generating" | "complete" | "stopped";

export type MessageState = "safe" | "blocked" | "pending";
export type LanguageCode =
  | "es"
  | "fr"
  | "de"
  | "ja"
  | "ko"
  | "it"
  | "zh"
  | "pt"
  | "tr"
  | "ar";
export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  flag: string;
}

export interface ClassroomMessage {
  id: string;
  author: string;
  initials: string;
  role: MessageRole;
  body: string;
  timestamp: string;
  state: MessageState;
  own?: boolean;
  blockedWord?: string;
  moderationReason?: string;
  aiGenerationState?: AiGenerationState;
}

export type NewMessage = Omit<
  ClassroomMessage,
  "id" | "timestamp" | "state"
>;

export type MessageStatusUpdate = Partial<
  Pick<
    ClassroomMessage,
    "state" | "blockedWord" | "moderationReason"
  >
>;

export type RoleMode<T extends UserRole> =
  T extends "teacher" ? "Teacher mode" : "Student mode";
