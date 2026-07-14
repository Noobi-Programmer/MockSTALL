# Architecture

## Decision summary

| Concern | Choice | Why |
| --- | --- | --- |
| Web application | Next.js + React + TypeScript | Strong routing, accessible React ecosystem, static/PWA support |
| Styling | Tailwind CSS + shadcn/ui primitives | Fast, token-driven, accessible components that remain owned by the project |
| Client state | Zustand for UI/session state; TanStack Query for remote cache | Separates ephemeral interaction state from server data |
| Backend platform | Firebase Authentication + Firestore | Managed auth and synchronisation with a meaningful free-tier path |
| Hosting | Static-first Vercel or Firebase Hosting | Choose one at launch after current free-tier limits and deployment needs are verified |
| Assets | Versioned SVG and JSON content packs | Sharp, offline-friendly, reviewable, licence-traceable |
| Quality | pnpm, Biome, ESLint, Prettier, Vitest, Playwright, GitHub Actions | Consistent local and CI checks |

## System shape

```text
Browser / PWA
  ├─ Next.js UI (routes, components, accessibility)
  ├─ local content pack + IndexedDB cache
  ├─ Zustand (session/theme/UI) + TanStack Query (remote cache)
  └─ Firebase Web SDK
       ├─ Authentication (Google, anonymous)
       └─ Firestore (private learner data, curated public content)

Maintainer workflow
  └─ versioned content → review → CI validation → controlled Firestore publish
```

## Frontend boundaries

- Route components compose feature modules; they do not directly encode Firestore queries.
- `features/*` owns its UI, tests, types, and service calls.
- `lib/firebase` owns SDK initialization; configuration comes from public build variables, never hard-coded values.
- Repository modules translate Firestore documents into domain types and expose narrowly scoped operations.
- Local progress uses an adapter interface so guest data can be migrated and tests can use an in-memory implementation.

## Authentication and security

Use anonymous authentication for a guest session and Google sign-in for account recovery. Authenticate every learner-data read/write in Firestore rules; data ownership derives from `request.auth.uid`, never from a client-supplied user ID. Firebase client configuration is public by design but is injected through environment variables; service-account keys are never committed.

## Deployment and cost guardrails

Start static-first. Avoid Cloud Functions, server-side rendering, paid APIs, and large binary assets until a concrete requirement demands them. Content packs cache through the service worker; Firestore writes are batched and debounced to avoid needless quota use. Before selecting a host or releasing, verify its then-current free-tier limits, custom-domain policy, and idle behaviour.

## Proposed folder architecture

```text
app/                 route shells and layouts
components/          shared presentational components
features/            dashboard, practice, test, review, profile
lib/                 firebase, repositories, analytics, utilities
stores/              Zustand stores
content/             versioned question and sign source data
public/signs/        optimized SVG assets
types/               shared domain types
docs/                project decisions and references
tests/               unit, integration, and end-to-end tests
```

## Component hierarchy

`AppShell → Route → Feature screen → Feature section → shared primitive`. Shared primitives are built from shadcn/ui and are accessible by default. Feature components own domain language; generic components avoid business logic.

## Future AI boundary

AI features sit behind a typed `ExplanationProvider` interface. They receive only the curated question and an opt-in request, return a suggestion with provenance, and never write learner data or publish content without explicit user or reviewer approval. The initial product has no AI dependency.
