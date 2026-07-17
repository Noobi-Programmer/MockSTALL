---
description: MockSTALL question-bank generator constraints.
alwaysApply: true
---

# MockSTALL rules

- Read `@/ANTIGRAVITY_HANDOFF.md` before continuing the active parser milestone.
- Do not hardcode PDF page numbers or question counts; retain source filename and page provenance.
- Use deterministic parsing and validation, not LLM extraction.
- Recoverable parsing failures must emit warnings and partial output rather than crash.
- Keep generated content under `question-bank/<state>/<language>/` and make it stable across repeated runs.
- Preserve vector sign assets where possible; losslessly extract, hash, and deduplicate bitmaps.
- Preserve unrelated user changes, especially the existing edits in `docs/05_DESIGN_SYSTEM.md` and `docs/10_CONTRIBUTING.md`.
