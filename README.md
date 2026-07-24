# Duolingo AI Classroom

A beginner-friendly, type-safe classroom chat with moderation and one optional AI feature: a streaming Groq-powered language teacher.

## Features

- Student and Teacher modes with 10 practice languages
- React Hook Form and Zod validation
- Enter to send and Shift + Enter for a new line
- Pending, Safe, and Filtered moderation states
- Teacher-managed blocked words and multilingual moderation
- Optional Duo AI Teacher for safe student messages only
- Streaming responses, typing feedback, cancellation, and partial-response retention
- Session-only estimated AI usage with a 3,000-token demo budget

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add a Groq API key and optionally change the model.
4. Start the app with `npm run dev`.

The AI Teacher defaults to Off. Existing word-based classroom moderation runs first, so filtered messages are never sent to Groq. The AI Teacher also has safety and refusal rules in its server-owned system prompt. The API key is read only by the server route.

The AI usage panel estimates tokens with `Math.ceil(text.length / 4)` and stores request, input, and streamed output totals only in React state for the current browser session. These demo numbers are approximate and are not Groq billing data. Production apps should use provider usage APIs, server-side analytics, stronger moderation, and real budget alerts.

## Environment variables

- `GROQ_API_KEY` — required to use the AI Teacher
- `GROQ_MODEL` — optional; defaults to `llama-3.3-70b-versatile`

## Commands

- `npm run dev` — local development
- `npm run lint` — lint checks
- `npm run build` — production build
