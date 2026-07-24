export class ModerationError extends Error {
  blockedWord: string;

  constructor(message: string, blockedWord: string) {
    super(message);

    this.name = "ModerationError";
    this.blockedWord = blockedWord;
  }
}