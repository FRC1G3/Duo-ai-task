import { ApiError } from "@/errors/ApiError";
import {
  sendMessageResponseSchema,
  type SendMessageRequest,
} from "@/schemas/apiMessageSchema";
import type { SendMessageResponse } from "@/types/api";

export async function sendMessageToApi(
  data: SendMessageRequest,
): Promise<SendMessageResponse> {
  try {
    const response = await fetch("/api/messages", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    });

    const responseData: unknown = await response.json();
    const parsedResponse = sendMessageResponseSchema.safeParse(responseData);

    if (!parsedResponse.success) {
      throw new ApiError(
        "The server returned an invalid response.",
        response.status,
      );
    }

    const result: SendMessageResponse = parsedResponse.data;

    if (!response.ok) {
      if (!result.success) {
        throw new ApiError(
          result.error,
          response.status,
        );
      }

      throw new ApiError(
        "Message request failed.",
        response.status,
      );
    }

    return result;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Message API error:", error);
    }

    if (error instanceof ApiError) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: "Could not connect to the server.",
    };
  }
}
