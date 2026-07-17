# MockSTALL — Antigravity Handoff

Open `C:\Users\abini\OneDrive\Documents\MockSTALL` in Antigravity as a Local Mode project. The Git history, documentation, source PDFs, and current parser scaffold are already in this folder.

## Objective

Build a deterministic TypeScript/Node/pnpm pipeline that converts official Indian learner-license PDFs into a validated, versioned question bank. Inputs are `docs/reference/STALL_QB_ENGLISH_NEW.pdf` and `docs/reference/Report.pdf`; runtime inputs belong in `raw/`.

## Current scaffold

- pnpm/TypeScript/Vitest: `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `vitest.config.ts`
- Domain models: `parser/models/index.ts`
- Text utilities: `parser/utils/text.ts`
- PDF text extraction: `parser/extractors/pdf-text.ts`
- Empty source/output roots: `raw/`, `question-bank/`

## Continue here

1. Restore dependencies with `pnpm install` if needed, then run `pnpm typecheck`.
2. Extract and inspect the real PDF text layout.
3. Add the deterministic question-boundary parser, categories, IDs, validation, image extraction/deduplication, CLI commands, fixtures/tests, and README usage.

## Constraints

- Never hardcode page numbers or question counts.
- Preserve source filename and page provenance on every question.
- Recoverable errors produce warnings and partial output; do not crash.
- Output must be stable across repeated runs.
- Keep generated content under `question-bank/<state>/<language>/`.
- Preserve unrelated pre-existing edits in `docs/05_DESIGN_SYSTEM.md` and `docs/10_CONTRIBUTING.md`.

## First prompt

> Read `ANTIGRAVITY_HANDOFF.md`, inspect the parser scaffold and reference PDF, then continue the deterministic MockSTALL question-bank pipeline. Typecheck and inspect extracted text before implementing the state machine. Preserve unrelated documentation edits.
