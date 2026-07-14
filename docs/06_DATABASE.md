# Database

## Principles

Firestore contains curated read-mostly content and minimal learner-owned state. Canonical question source data is versioned in Git; Firestore is a published distribution, not the only source of truth. Use server timestamps and bounded document sizes. Do not store raw personal profiles, passwords, or payment data.

## Collections

```text
contentVersions/{versionId}
questions/{questionId}
signs/{signId}
users/{uid}
users/{uid}/progress/{questionId}
users/{uid}/bookmarks/{questionId}
users/{uid}/attempts/{attemptId}
reports/{reportId}
```

### Curated public content

`questions/{questionId}`: `id`, `version`, `jurisdiction`, `language`, `categoryId`, `prompt`, `options[]`, `correctOptionId`, `explanation`, `signId?`, `source`, `reviewStatus`, `reviewedAt`, `updatedAt`.

`signs/{signId}`: `id`, `label`, `altText`, `svgPath`, `categoryId`, `source`, `licence`, `reviewStatus`, `updatedAt`.

Only `reviewStatus: "published"` items are client-readable. Correct answers are visible in the public pack by design; exam integrity comes from assessment format, not false secrecy.

### Learner data

`users/{uid}`: `createdAt`, `lastActiveAt`, `displayName?`, `photoURL?`, `settings` (language, theme, consent), `schemaVersion`.

`progress/{questionId}`: `questionId`, `attemptCount`, `correctCount`, `lastAnsweredAt`, `lastResult`, `updatedAt`. Keep aggregates, not a forever-growing click log.

`bookmarks/{questionId}`: `questionId`, `createdAt`, `note?` (bounded length).

`attempts/{attemptId}`: `mode`, `contentVersion`, `questionIds` (bounded), `responses`, `score`, `completedAt?`, `createdAt`. Completed attempts are capped per user; older records can be summarised or deleted by policy.

`reports/{reportId}`: `questionId`, `reporterUid?`, `reason`, `details` (bounded), `status`, `createdAt`. A Cloud Function is not required initially; write rules accept safe reports and maintainers review in a controlled workflow.

## Indexes

Create only after real query requirements are verified. Anticipated composite indexes:

- `questions`: `reviewStatus`, `jurisdiction`, `language`, `categoryId`, `updatedAt`.
- `attempts` subcollection: `completedAt` descending.
- `progress` subcollection: `lastAnsweredAt` descending.

Avoid broad cross-user collection-group reads for learner data. Dashboard reads are scoped to the authenticated user.

## Security-rule policy

| Resource | Read | Write |
| --- | --- | --- |
| Published questions/signs | Anyone | Deny client writes |
| Draft/review content | Deny public | Deny client writes |
| User document and subcollections | Matching authenticated UID | Matching authenticated UID with field and size validation |
| Reports | Public or authenticated, rate-limited by design | Create only with validated fields; no client update/delete |

Rules must validate ownership, field allowlists, types, string lengths, numeric bounds, and immutable identity fields on every create and update. Client data can never set a role, reviewer status, or another user's UID. Admin publishing uses a trusted, audited maintainer path outside the public client.

## Retention and privacy

Guest records can remain local until sign-in. Signed-in users receive export and deletion controls. Delete learner documents and subcollections on account deletion; retain anonymised aggregate metrics only when consent and policy allow. Do not add sensitive personal data without an explicit privacy review.
