import { z } from "zod";

import { messageTextSchema } from "@/schemas/messageSchema";

export const sendMessageRequestSchema = z.object({
  message: messageTextSchema,

  role: z.enum(["student", "teacher"]),

  languageCode: z.enum([
    "es",
    "fr",
    "de",
    "ja",
    "ko",
    "it",
    "zh",
    "pt",
    "tr",
    "ar",
  ]),

  blockedWords: z
    .array(z.string().trim().min(1))
    .max(50, "Too many blocked words."),
});

export type SendMessageRequest = z.infer<
  typeof sendMessageRequestSchema
>;

export const sendMessageResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    data: z.object({
      state: z.enum(["safe", "blocked"]),
      blockedWord: z.string().optional(),
      moderationReason: z.string().optional(),
    }),
  }),
  z.object({
    success: z.literal(false),
    error: z.string(),
  }),
]);
