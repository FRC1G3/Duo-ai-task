import { NextResponse } from "next/server";

import { sendMessageRequestSchema } from "@/schemas/apiMessageSchema";
import type { SendMessageResponse } from "@/types/api";
import { ModerationError } from "@/errors/ModerationError";
import {
  getLanguageBlockedWords,
  isBlockedResult,
  moderateMessage,
} from "@/utils/moderation";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    const validationResult =
      sendMessageRequestSchema.safeParse(body);

    if (!validationResult.success) {
      const responseBody: SendMessageResponse = {
        success: false,
        error: "Please check the message data.",
      };

      return NextResponse.json(responseBody, {
        status: 400,
      });
    }

    const messageData = validationResult.data;

    const languageWords = getLanguageBlockedWords(
      messageData.languageCode,
    );

    const allBlockedWords = [
      ...new Set(
        [...messageData.blockedWords, ...languageWords].map((word) =>
          word.toLowerCase(),
        ),
      ),
    ];

    const moderationResult = moderateMessage(
      messageData.message,
      allBlockedWords,
    );

    let blockedWord: string | undefined;
    let moderationReason: string | undefined;

    if (isBlockedResult(moderationResult)) {
      const moderationError = new ModerationError(
        "The message was filtered by classroom safety rules.",
        moderationResult.matchedWord,
      );

      blockedWord = moderationError.blockedWord;
      moderationReason = moderationError.message;
    }

    const responseBody: SendMessageResponse = {
      success: true,
      data: {
        state: moderationResult.state,
        blockedWord,
        moderationReason,
      },
    };

    return NextResponse.json(responseBody);
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Message route error:", error);
    }

    const responseBody: SendMessageResponse = {
      success: false,
      error: "Something went wrong on the server.",
    };

    return NextResponse.json(responseBody, {
      status: 500,
    });
  }
}
