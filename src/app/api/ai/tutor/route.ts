import { NextResponse } from "next/server";
import { z } from "zod";

import { streamTutorResponse } from "@/lib/ai/aiService";
import type { AiTutorRequest } from "@/lib/ai/types";

const languageCodeSchema = z.enum([
  "es", "fr", "de", "ja", "ko", "it", "zh", "pt", "tr", "ar",
]);

const tutorRequestSchema = z.object({
  message: z.string().trim().min(1).max(500),
  languageCode: languageCodeSchema,
  languageName: z.string().trim().min(1).max(50),
  languageNativeName: z.string().trim().min(1).max(50),
  level: z.literal("A2"),
  conversationHistory: z.array(
    z.object({
      role: z.enum(["student", "teacher", "ai"]),
      content: z.string().trim().min(1).max(500),
    }),
  ).max(6),
});

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const result = tutorRequestSchema.safeParse(body);

    if (!result.success) {
      return errorResponse("Please check the AI teacher request.", 400);
    }

    if (!process.env.GROQ_API_KEY) {
      return errorResponse("The AI teacher is not configured yet.", 503);
    }

    const tutorRequest: AiTutorRequest = result.data;
    const groqStream = await streamTutorResponse(tutorRequest);
    const encoder = new TextEncoder();

    const responseStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of groqStream) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          if (process.env.NODE_ENV === "development") {
            console.error("AI stream error:", error);
          }
          controller.error(error);
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("AI tutor route error:", error);
    }

    const status =
      error instanceof Error &&
      "status" in error &&
      error.status === 429
        ? 429
        : 500;

    return errorResponse(
      status === 429
        ? "The AI teacher is busy. Please try again shortly."
        : "The AI teacher could not respond.",
      status,
    );
  }
}
