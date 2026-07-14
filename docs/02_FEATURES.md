# Features

Feature scope is deliberately phased. A feature is not "done" until its loading, empty, error, mobile, keyboard, and screen-reader states are designed.

## MVP - usable study loop

| Area | Features |
| --- | --- |
| Discover | Landing page, jurisdiction and language notice, source/disclaimer links |
| Question bank | Categorized questions, SVG traffic signs, verified correct answer, concise explanation, source attribution |
| Practice | Topic selection, random question order, immediate feedback, next/previous navigation, progress indicator |
| Mock test | Fixed-length timed test, answer review, pass-rule configuration, result summary |
| Review | Incorrect-answer queue, bookmarks stored on device, retry session |
| Access | Anonymous guest mode, responsive layout, dark mode, reduced motion, PWA offline shell |
| Quality | Report-content issue link, basic aggregate privacy-respecting analytics |

## V1 - account and learning insights

- Google sign-in and anonymous-account upgrade without losing local progress.
- Cross-device progress, bookmarks, and saved test attempts.
- Dashboard with recent activity, streak shown only as encouragement, and weak-topic recommendations.
- Category mastery based on sufficient answer history; never imply statistical certainty from too few answers.
- Search and filters for signs and questions.
- Data export and account deletion requests.

## V2 - deeper practice

- Adaptive practice that weights missed and under-practised topics while preserving topic choice.
- Daily challenge with a local-time reset and no penalty for missing days.
- Curated learning paths for signs, road rules, and first aid.
- Reviewed language packs and regional rule-set versions.
- Contributor content-review queue and moderation roles.

## Future candidates

- Optional AI explanation drafts, always labelled and human-reviewable before publication.
- Voice-led practice and read-aloud controls.
- On-device or consented photo-based road-sign recognition for learning, never for enforcement or legal conclusions.
- Educator or driving-school classroom mode, if it can preserve learner privacy.

## Explicit exclusions

- Ads that interrupt testing.
- Paywalls for core questions, explanations, or accessibility features.
- Leaderboards that reveal learner scores or encourage unsafe competition.
- Storing raw uploaded images by default.

## Content quality gate

Every published question must have a stable ID, jurisdiction, category, source reference, reviewer, reviewed-at date, answer rationale, and version. A reported item becomes hidden or clearly flagged when its accuracy is under review.
