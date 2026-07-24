export interface MessageApiData {
  state: "safe" | "blocked";
  blockedWord?: string;
  moderationReason?: string;
}
export type ApiResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

export type SendMessageResponse =
  ApiResponse<MessageApiData>;