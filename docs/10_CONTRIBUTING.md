# Contributing

Thank you for helping make learner-license preparation clearer and more accessible. This project prioritises factual accuracy and learner safety over shipping speed.

## Before you start

1. Read the documents in this folder and check open issues.
2. Open an issue or discussion for a substantial feature, data-source change, or design direction.
3. Do not add production implementation until Milestone 0 is approved.
4. Never commit credentials, personal data, unlicensed assets, or unverified road-rule claims.

## Branches and commits

- Branch format: `type/short-description`, for example `docs/firestore-security` or `content/sign-licences`.
- Conventional, imperative commit subject: `docs: define guest progress merge`.
- Keep a pull request focused; separate content corrections from unrelated refactors.

## Pull requests

Use this checklist in every PR:

- [ ] Explains the learner impact and why the change is needed.
- [ ] Identifies affected jurisdiction, language, and content version where relevant.
- [ ] Cites sources and licences for added or changed questions/signs.
- [ ] Includes tests or explains why tests do not apply.
- [ ] Covers loading, empty, error, mobile, keyboard, and reduced-motion states for UI work.
- [ ] Does not include secrets or personal data.

PRs should be opened as drafts until self-reviewed. At least one maintainer reviews code; content accuracy requires a designated reviewer before publication.

## Content standards

Each question must be concise, unambiguous, and source-traceable. Preserve the original source separately from rewritten learner-friendly wording. Explain the correct answer without inventing legal interpretation. Mark uncertain material as draft and do not publish it.

## External assets and tools

React Bits and MCP Market are approved discovery sources, not automatic approvals. React Bits Pro material is excluded. For every dependency, MCP server, component, image, font, or illustration, include the source URL, exact licence, version, attribution instructions, security review notes, and a reason it is needed in the PR. MCP Market listings are third-party products; assess each project's repository, licence, maintenance, permissions, network access, and cost independently before use.

The project accepts only zero-cost assets and tools whose licence permits our intended public use. If a licence is unclear, paid-only, incompatible with the MIT repository, or requires credentials outside the proposed feature's scope, do not add it. Do not commit proprietary exports, preview code, scraped content, API keys, or binary media without a documented licence record.

## Code standards

Use TypeScript, strict validation at boundaries, semantic HTML, token-based styles, and small composable components. Never query Firestore directly from a visual component. Format with Prettier/Biome; lint, typecheck, run unit tests, and run relevant Playwright flows before requesting review.

## Security and privacy

Treat Firebase configuration and service-account credentials differently: public client configuration belongs in environment variables; service-account credentials never enter the repository. Follow least-privilege Firestore rules, validate updates, and report vulnerabilities privately to maintainers rather than filing a public issue.

## Issue labels

`good first issue`, `help wanted`, `content`, `sign-assets`, `accessibility`, `bug`, `security`, `documentation`, `enhancement`, `blocked`, and `needs-review`.

## Code of conduct

Be respectful, practical, and learner-centred. Harassment, discrimination, unsafe driving advice, plagiarism, and hostile review behaviour are not acceptable.
