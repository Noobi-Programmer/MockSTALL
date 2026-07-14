# User flows

## Global rules

The application starts usable as a guest. Authentication is requested only when it preserves value: syncing progress, saving across devices, or recovering an account. All destructive actions require confirmation; quitting a test preserves the attempt as incomplete.

## Landing page

1. Visitor sees the product purpose, jurisdiction status, and a prominent **Start practising** action.
2. They choose a language and confirm that official rules take priority.
3. They can enter a guest practice session immediately or sign in.
4. The page links to sources, accessibility statement, and content-report form.

## Login and guest upgrade

1. User selects **Continue with Google** or **Continue as guest**.
2. A guest receives an anonymous account ID; study state remains local-first.
3. On sign-in, the app explains that local progress will merge with the account.
4. The user approves the merge, which keeps the newest record per question and combines bookmarks.

## Dashboard

Shows a resume card, suggested practice based on recent misses, topic progress, bookmarks, and previous tests. Empty state offers **Start a first practice set**. Any unavailable sync state makes local availability clear and offers retry.

## Practice mode

1. Choose all topics, a single topic, or a wrong-answer review.
2. Select length (5, 10, 20, or custom supported length).
3. Answer one question at a time; signs can open in a keyboard-accessible zoom dialog.
4. Submit answer and receive correct/incorrect feedback with explanation and source.
5. Bookmark, report, or continue. Progress is saved after each answer.
6. Summary offers retry mistakes, new random set, or dashboard.

## Mock test / exam mode

1. User chooses a configured test format and sees its timing and scoring rules before starting.
2. Timer begins only after **Begin test**; answers can be changed until submit.
3. At expiry or submit, show score, provisional pass result, and the jurisdiction/version of the rules used.
4. Detailed explanations appear after completion, never while the timed test is active.

## Results and analytics

Results show accuracy, unanswered items, topic breakdown, and a short next step. Dashboard analytics use calm language such as "Practise road signs next" rather than labels like "weak learner." Small sample sizes display "Not enough answers yet."

## Profile, bookmarks, and settings

- **Profile:** account state, chosen language, data export, and deletion path.
- **Bookmarks:** filter by topic, resume with a practice session, remove one or many.
- **Settings:** theme, reduced-motion respect, consent choice, offline data controls, sign-in/out.

## Failure paths

No network: use downloaded content and queue signed-in progress for sync. Expired session: protect local work, prompt to sign in again, then retry. Missing content or an invalid question: skip it, explain briefly, and record an error for maintainers.
