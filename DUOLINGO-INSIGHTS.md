# Duolingo Engineering Insights

## Introduction

This project helped me understand how TypeScript, runtime validation, reusable React components, and content moderation can work together in an educational chat application.

The goal was not to build the real Duolingo platform. The goal was to create a smaller classroom chat prototype that demonstrates type-safe development patterns in a clear and practical way.

## 1. Why TypeScript Is Useful in a Classroom Chat

TypeScript checks the structure of data before the application runs.

For example, a classroom message must contain fields such as:

- `id`
- `author`
- `role`
- `body`
- `timestamp`
- `state`

The `ClassroomMessage` interface helps prevent invalid message objects from being used in the application.

TypeScript can also restrict values. The `UserRole` type only accepts:

```ts
type UserRole = "student" | "teacher";
```

The `MessageState` type only accepts:

```ts
type MessageState = "safe" | "blocked" | "pending";
```

This reduces mistakes such as using unsupported states or role names.

TypeScript does not directly detect inappropriate content. It makes sure that moderation data and application states have a reliable structure.

## 2. Static Validation and Runtime Validation

TypeScript provides static validation during development and compilation.

However, TypeScript types do not validate data received while the application is running. A browser request can contain incorrect or unsafe values even if the frontend code is typed correctly.

Zod provides runtime validation.

In this project:

- TypeScript checks the code during development.
- Zod checks message data while the application is running.
- The frontend validates the form.
- The API validates the request again.

Using both systems is safer than using only one.

## 3. How Zod Helps Student Safety

The message schema checks that a message:

- Is a string
- Is not empty
- Does not exceed 500 characters

The API request schema also checks:

- The user role
- The selected language code
- The blocked-word array

Zod also creates TypeScript types with `z.infer`, which prevents the validation schema and TypeScript form type from becoming different.

Example:

```ts
export type MessageFormData = z.infer<typeof messageSchema>;
```

This means one schema is used for both runtime validation and type inference.

## 4. Type-Safe Forms

React Hook Form manages the message form.

The project uses `zodResolver` to connect React Hook Form to the Zod schema.

The form:

- Shows validation errors
- Resets after a valid message is sent
- Tracks the current character count
- Supports Enter to send
- Supports Shift + Enter for a new line

This approach is easier to maintain than manually managing every form state and error.

## 5. Generics

Generics make code reusable while preserving type safety.

The project uses a generic API response:

```ts
type ApiResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };
```

The same `ApiResponse<T>` structure can be reused with different data types.

The project also uses a generic chat list:

```ts
interface ChatListProps<T extends ClassroomMessage> {
  messages: T[];
}
```

This allows the component to accept `ClassroomMessage` objects and more specific message types that extend the same structure.

## 6. Utility Types

### Omit

`Omit` is used to create a new-message type without fields that are generated later:

```ts
type NewMessage = Omit<
  ClassroomMessage,
  "id" | "timestamp" | "state"
>;
```

The user first provides the message content. The application later creates the ID, timestamp, and pending state.

### Pick

`Pick` selects only the message properties needed for a status update:

```ts
Pick<
  ClassroomMessage,
  "state" | "blockedWord" | "moderationReason"
>
```

### Partial

`Partial` makes the selected update fields optional:

```ts
type MessageStatusUpdate = Partial<
  Pick<
    ClassroomMessage,
    "state" | "blockedWord" | "moderationReason"
  >
>;
```

A safe message may only need a new state, while a blocked message may also include a blocked word and moderation reason.

### Record

`Record` is used for language-specific blocked words:

```ts
Record<LanguageCode, string[]>
```

This helps make sure every supported language has an entry.

## 7. Conditional Types

The project uses a conditional type for role labels:

```ts
type RoleMode<T extends UserRole> =
  T extends "teacher" ? "Teacher mode" : "Student mode";
```

This tells TypeScript that the teacher role must use the teacher label and the student role must use the student label.

The visible application behavior is simple, but the type demonstrates how TypeScript can connect one type decision to another.

## 8. Type Guards

The moderation result is a union of safe and blocked results.

A custom type guard checks whether the result is blocked:

```ts
function isBlockedResult(
  result: ModerationResult,
): result is BlockedModerationResult {
  return result.allowed === false;
}
```

After this check, TypeScript knows that `matchedWord` is available.

The project also uses:

```ts
error instanceof ApiError
```

This safely narrows a normal `Error` value to the custom `ApiError` class.

## 9. Content Filtering

The moderation utility converts messages and blocked words to lowercase and checks for matches.

The API combines:

- Teacher-managed blocked words
- Language-specific blocked words

The API then returns:

- `safe` when no blocked word is found
- `blocked` when a blocked word is detected

The interface first displays the message as `pending`, then updates it to `Safe` or `Filtered`.

The filtered message is hidden in the classroom chat. Teachers can review the original message, blocked word, and reason inside the moderation panel.

This is a simple demonstration. A production system should use more advanced moderation methods because basic word matching can create false positives and can be bypassed.

## 10. Teacher Oversight

Teacher mode provides additional controls:

- Add a blocked word
- Remove a blocked word
- View the number of filtered messages
- Review filtered messages
- View the detected word
- View the moderation reason

Student mode cannot access these controls.

This separation shows how interfaces can provide different capabilities based on a user role.

The project uses a role preview switch instead of real authentication. A production application would enforce roles on the server.

## 11. Type-Safe API Communication

The frontend sends messages to:

```text
POST /api/messages
```

The request includes:

- Message
- Role
- Language code
- Teacher-managed blocked words

The API validates all fields with Zod before using them.

The response uses the `SendMessageResponse` type. This allows the frontend to safely check:

```ts
if (!result.success) {
  // handle the error
}
```

When `success` is true, TypeScript knows that `result.data` exists.

## 12. Error Handling

The project contains two custom error classes.

### ApiError

`ApiError` stores:

- Error message
- HTTP status code

It is used when the API request returns an unsuccessful response.

### ModerationError

`ModerationError` stores:

- Moderation message
- Detected blocked word

It represents a classroom safety violation.

The interface displays normal API errors below the form. Unexpected page errors are handled by the Next.js `error.tsx` file.

Student-facing error messages stay simple, while the teacher moderation panel contains more detailed safety information.

## 13. Error Boundaries

The Next.js error boundary prevents an unexpected page error from leaving the user with a completely blank screen.

It displays:

- A clear error title
- A student-friendly explanation
- A button to try again

The error is also logged to the console for development.

API errors do not open the full error boundary because they are caught and displayed inside the message form.

## 14. Multi-Language Support

The interface supports ten language options.

The `LanguageCode` union prevents unsupported language codes from being used.

Each language can have its own default blocked-word list.

This demonstrates context-aware validation because the selected course affects the moderation rules used by the API.

The current word lists are only small examples. A real educational platform would need professional language experts, moderation datasets, regional context, and continuous review.

## 15. Student Privacy

The prototype does not collect private student data or store messages in a database.

A production system should:

- Store only necessary information
- Avoid exposing private moderation details to students
- Protect API endpoints with authentication
- Restrict moderation tools to authorized teachers
- Use secure logs
- Follow child-safety and privacy regulations

## 16. Performance and Safety Balance

Content filtering should protect students without making chat unusably slow.

This project performs simple checks because the dataset is small.

At a larger scale, possible improvements include:

- Efficient moderation services
- Cached moderation rules
- Server-side authorization
- Background safety review
- Rate limiting
- Better language detection
- More advanced contextual moderation

The user interface should still provide immediate feedback, such as a pending state while the message is being checked.

## 17. Backward Compatibility

Educational APIs may change over time.

A safer approach is to:

- Use versioned request and response schemas
- Keep fields optional when appropriate
- Validate all external data
- Avoid silently changing existing response meanings
- Test older clients against new API versions

TypeScript types and Zod schemas make API changes easier to detect.

## 18. Testing Strategy

Important tests for this project include:

- Empty messages are rejected
- Messages over 500 characters are rejected
- Normal messages become safe
- Blocked messages become filtered
- Matching is not case-sensitive
- Teacher-added blocked words work
- Removed blocked words stop filtering
- Language-specific moderation works
- Student mode cannot manage moderation words
- Teacher mode can access the moderation panel
- Invalid API data returns an error
- API failures display a useful message
- Enter sends a message
- Shift + Enter creates a new line

## 19. What I Learned

During this project, I learned how to:

- Build typed React components
- Use union types and interfaces
- Create reusable generic types
- Use `Partial`, `Pick`, `Omit`, and `Record`
- Write a conditional type
- Create a custom type guard
- Validate forms with Zod
- Connect Zod to React Hook Form
- Validate API request data
- Create a type-safe API response
- Build simple content-filtering logic
- Handle API and page-level errors
- Separate student and teacher functionality

## Conclusion

TypeScript improves code reliability, but it is not a complete safety system by itself.

A safer educational application combines:

- Compile-time type checking
- Runtime schema validation
- Server-side moderation
- Role-based permissions
- Clear error handling
- Teacher oversight

This project is a small prototype, but it demonstrates how these parts can work together in a maintainable Next.js application.