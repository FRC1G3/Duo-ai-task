export interface SafeModerationResult {
  allowed: true;
  state: "safe";
}
import type { LanguageCode } from "@/types/chat";
const languageBlockedWords: Record<
  LanguageCode,
  string[]
> = {
  es: ["tonto"],
  fr: ["idiot"],
  de: ["dumm"],
  ja: ["ばか"],
  ko: ["바보"],
  it: ["stupido"],
  zh: ["笨蛋"],
  pt: ["idiota"],
  tr: ["aptal"],
  ar: ["غبي"],
};

export function getLanguageBlockedWords(
  languageCode: LanguageCode,
) {
  return languageBlockedWords[languageCode];
}
export interface BlockedModerationResult {
  allowed: false;
  state: "blocked";
  matchedWord: string;
}

export type ModerationResult =
  | SafeModerationResult
  | BlockedModerationResult;

export function moderateMessage(
  message: string,
  blockedWords: string[],
): ModerationResult {
  const normalizedMessage = message.toLowerCase();

  for (const blockedWord of blockedWords) {
    const normalizedWord = blockedWord.trim().toLowerCase();

    if (
      normalizedWord &&
      normalizedMessage.includes(normalizedWord)
    ) {
      return {
        allowed: false,
        state: "blocked",
        matchedWord: blockedWord,
      };
    }
  }

  return {
    allowed: true,
    state: "safe",
  };
}

export function isBlockedResult(
  result: ModerationResult,
): result is BlockedModerationResult {
  return result.allowed === false;
}