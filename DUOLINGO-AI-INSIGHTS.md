# Duolingo AI Classroom Insights

## Scope

This project keeps the existing classroom chat and adds one AI capability: Duo AI Teacher. The feature is opt-in and does not replace moderation.

## Request flow

1. A student message is shown as Pending and sent to the existing moderation API.
2. Only a Safe result can start AI generation, and only while AI Teacher is On.
3. The client sends the latest six Safe conversation messages to `/api/ai/tutor`.
4. The route validates the unknown body with Zod and adds the server-owned teaching prompt.
5. The AI service delegates to the Groq provider, which uses the server-only key and streams text.
6. The client decodes stream chunks and appends them to a Duo AI Teacher chat message.

Teacher and Filtered messages do not trigger an AI request. A generation lock prevents concurrent responses. AbortController stops the request while retaining received text and marking the response Stopped.

## Design choices

- The user role remains `student | teacher`; `ai` exists only as a chat-message role.
- Groq SDK code is isolated in the provider rather than the UI or route.
- The prompt targets A2 practice and short, safe, age-appropriate teaching.
- The API returns user-friendly errors and logs underlying details only during development.

## Limits

- Messages are stored only in client memory.
- There is no authentication, database, WebSocket transport, or analytics.
- A real Groq key is required to manually verify live model streaming and rate-limit behavior.
