import type { AiTutorRequest } from "@/lib/ai/types";

interface StreamTutorOptions {
  request: AiTutorRequest;
  signal: AbortSignal;
  onChunk: (chunk: string) => void;
}

interface ErrorBody {
  error?: unknown;
}

export class AiTutorApiError extends Error {}

export async function streamAiTutorResponse({
  request,
  signal,
  onChunk,
}: StreamTutorOptions): Promise<"complete" | "cancelled"> {
  try {
    const response = await fetch("/api/ai/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal,
    });

    if (!response.ok) {
      let message = "The AI teacher could not respond.";

      try {
        const body: ErrorBody = await response.json();
        if (typeof body.error === "string") {
          message = body.error;
        }
      } catch {
        // The fallback message is safe for non-JSON server responses.
      }

      throw new AiTutorApiError(message);
    }

    if (!response.body) {
      throw new AiTutorApiError("The AI teacher returned no response.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const result = await reader.read();
      if (result.done) {
        break;
      }
      onChunk(decoder.decode(result.value, { stream: true }));
    }

    const finalChunk = decoder.decode();
    if (finalChunk) {
      onChunk(finalChunk);
    }

    return "complete";
  } catch (error) {
    if (signal.aborted || (error instanceof DOMException && error.name === "AbortError")) {
      return "cancelled";
    }
    throw error;
  }
}
