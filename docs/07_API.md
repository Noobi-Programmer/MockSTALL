# API contract

## Approach

The MVP uses Firebase SDK calls through repository modules rather than a public REST API. Components call domain services, never Firestore directly. This keeps the future transport changeable and makes authorization rules the source of access control.

## Repository operations

| Domain | Operation | Result |
| --- | --- | --- |
| Content | `listQuestions(filter)` | Published questions for jurisdiction/language/category |
| Content | `getQuestion(id)` | One published question or not found |
| Content | `getSign(id)` | Accessible sign metadata |
| Progress | `getProgress()` | Current user's aggregates |
| Progress | `recordAnswer(input)` | Validated upsert of one question's aggregate |
| Bookmarks | `listBookmarks()` / `setBookmark()` | Current user's saved IDs |
| Attempts | `createAttempt()` / `completeAttempt()` | Current user's bounded test attempt |
| Account | `mergeGuestData()` | Explicit, idempotent merge after sign-in |
| Reports | `reportContent(input)` | New immutable report |

## Input and error conventions

Validate data at the UI boundary with Zod and validate it again in Firestore rules. Domain operations return typed outcomes: `ok`, `unauthenticated`, `not-found`, `permission-denied`, `offline-queued`, or `retryable-error`. User-facing messages remain plain language; logs contain the technical context without raw personal data.

## Authentication flow

1. App restores Firebase Auth state before fetching private data.
2. Guest users sign in anonymously and use local data immediately.
3. Google sign-in requests consent only when the user chooses it.
4. User approves guest merge; the client writes only documents permitted by their UID rules.
5. Sign-out clears session state and offers a choice to keep or remove local cached study data.

## Future REST endpoints

If a server API is introduced, place it behind `/api/v1` and use bearer-authenticated Firebase ID tokens. Examples: `GET /content/questions`, `POST /progress/answers`, `POST /content-reports`, `POST /account/export`. Use noun-based resources, `400` for validation failures, `401/403` for auth/authorization, `404` for unknown resources, `429` for rate limiting, and a stable JSON error envelope.

## Future AI endpoints

`POST /api/v1/explanations` may accept a published `questionId`, language, and opt-in preference. It must return `suggestion`, `sourceVersion`, `modelMetadata`, and `safetyNotice`; it cannot update a question, progress, or profile. Rate limit requests, exclude unnecessary learner history, and require user review before a suggestion is saved or shared.
