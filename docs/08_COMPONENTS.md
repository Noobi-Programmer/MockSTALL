# Component catalogue

Components are grouped by responsibility. All support light and dark themes, visible keyboard focus, and localisation-ready text.

## App shell

| Component | Props | Behaviour and accessibility |
| --- | --- | --- |
| `AppShell` | `children`, `navigationState` | Provides header, main landmark, offline banner, and skip link |
| `Header` | `userState`, `onMenuOpen` | Compact responsive navigation; announces sign-in state |
| `OfflineBanner` | `isOffline`, `pendingCount` | Non-blocking status with retry action and `aria-live` |
| `PageTitle` | `title`, `description`, `actions` | One semantic H1 per route |

## Learning components

| Component | Props | Behaviour and accessibility |
| --- | --- | --- |
| `QuestionCard` | `question`, `number`, `total`, `mode` | Renders prompt, source context, optional sign, and answer group |
| `AnswerOption` | `option`, `selected`, `state`, `onSelect` | Native radio semantics; result has text and icon, not colour alone |
| `QuestionProgress` | `current`, `total` | Visible bar plus textual "Question 3 of 10" |
| `SignViewer` | `sign`, `onReport` | Shows SVG, label, alt text; opens labelled zoom dialog |
| `ExplanationPanel` | `explanation`, `source` | Revealed after practice answer or test completion; source is linkable |
| `PracticeSetup` | `categories`, `lengths`, `onStart` | Uses checkboxes/radiogroups and validates at least one topic |
| `TestTimer` | `remainingSeconds`, `status` | Text first, urgent announcement only at defined thresholds |
| `ResultSummary` | `attempt`, `nextActions` | Score, result context, breakdown, and clear next steps |

## Dashboard and review

| Component | Props | Behaviour and accessibility |
| --- | --- | --- |
| `ResumeCard` | `attempt`, `onResume` | Returns to saved point; not shown for malformed content |
| `TopicInsight` | `topic`, `sampleSize`, `accuracy` | Uses supportive text; hides precision for small samples |
| `RecentAttemptList` | `attempts` | Chronological accessible list with empty state |
| `BookmarkList` | `items`, `filters`, `onRemove` | Filterable list; removal confirms and restores focus |
| `WrongAnswerQueue` | `items`, `onPractice` | Starts a focused review session |

## Form and feedback primitives

| Component | Props | Behaviour and accessibility |
| --- | --- | --- |
| `PrimaryButton` | `loading`, `disabled`, `children` | Prevents duplicate submission, keeps label visible when loading |
| `ContentReportDialog` | `questionId`, `onSubmit` | Bounded reason/details input and confirmation state |
| `EmptyState` | `title`, `body`, `action` | Explains why content is absent and provides one recovery action |
| `ErrorState` | `error`, `onRetry` | Human-readable recovery without technical stack traces |
| `Skeleton` | `variant` | Mirrors final layout and is hidden from assistive technology |

## Example composition

```text
PracticeRoute
  └─ AppShell
      └─ QuestionCard
          ├─ QuestionProgress
          ├─ SignViewer
          ├─ AnswerOption × n
          └─ ExplanationPanel
```

## Component rules

- Keep domain data at the feature boundary; a shared button never knows about Firestore.
- Prefer composition to large prop bags.
- Use `aria-live` only for changes users need announced; avoid noisy timer updates.
- Test with keyboard, a screen reader, narrow viewport, offline state, and reduced motion.
