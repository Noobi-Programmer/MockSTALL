# Roadmap

Dates are estimates, not commitments. Progress is measured by completed acceptance criteria and review quality, not code volume.

## Milestone 0 - documentation and source audit

**Outcome:** implementation-ready, reviewed decisions and a traceable content inventory.

- [x] Vision, features, flows, architecture, design system, database, API, components, roadmap, and contribution guide.
- [x] Preserve supplied PDFs as reference material.
- [ ] Inventory each question, answer, sign, jurisdiction claim, and source licence.
- [ ] Decide the first supported jurisdiction and obtain a human content-review owner.

## Milestone 1 - foundation

**Outcome:** a deployable, accessible shell with versioned content tooling.

- Create the Next.js/TypeScript workspace and quality tooling.
- Define question/sign JSON schemas and content validation tests.
- Convert or source approved SVG signs with licence records.
- Implement theme tokens, responsive shell, routing, and PWA baseline.
- Add CI for typecheck, lint, unit tests, and build.

**Dependencies:** accepted documentation, content inventory, licence review.

## Milestone 2 - guest study loop

**Outcome:** anyone can practise and complete a mock test without creating an account.

- Practice setup, question delivery, explanation, bookmark, and error reporting.
- Timed mock test with configurable rule set and review summary.
- Local persistence and offline content/cache strategy.
- Usability and accessibility test pass on phone and keyboard.

**Dependencies:** validated content pack, accepted visual prototypes.

## Milestone 3 - optional account sync

**Outcome:** learners can safely retain progress across devices.

- Configure Firebase project, Auth providers, Firestore rules, indexes, and emulators.
- Anonymous accounts, Google sign-in, explicit guest merge, private progress/bookmarks.
- Dashboard and history with data export/deletion paths.
- Security-rule tests and quota monitoring plan.

**Dependencies:** privacy copy, rule review, retention policy.

## Milestone 4 - learning improvements

**Outcome:** informed repeat practice without punitive gamification.

- Wrong-answer queue, topic insights, adaptive weighting, daily challenge.
- Reviewed language/jurisdiction expansion process.
- Maintainer review and correction workflow.

## Milestone 5 - public beta and maintenance

**Outcome:** a stable, community-maintainable public release.

- Device/browser QA, performance budget, accessibility audit, and legal/content disclaimer review.
- Public issue templates, contributor onboarding, release notes, and rollback process.
- Evaluate actual hosting and Firebase use against current free-tier limits before launch.

## Critical path

`Source and licence audit → content schema → guest practice loop → accessibility/content review → optional account sync → beta`.

Do not begin adaptive learning or AI work before content accuracy, offline study, and the guest test loop are demonstrably solid.
