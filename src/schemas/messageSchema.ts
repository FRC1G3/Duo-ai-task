import { z } from "zod";

export const messageTextSchema = z
  .string()
  .trim()
  .min(1, "Message cannot be empty.")
  .max(500, "Message cannot be longer than 500 characters.");

export const messageSchema = z.object({
  message: messageTextSchema,
});

export type MessageFormData = z.infer<typeof messageSchema>;