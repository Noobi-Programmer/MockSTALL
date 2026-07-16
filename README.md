# MockSTALL

**Mock Screen Test Aid for Learner License** is a free, open-source study platform for Indian learner-license preparation.

This repository intentionally begins with documentation. The product, data model, security boundaries, and contributor workflow are decided before implementation so that people and AI coding agents can work from the same source of truth.

## Documentation

- [Vision](docs/01_VISION.md)
- [Features](docs/02_FEATURES.md)
- [User flows](docs/03_USER_FLOW.md)
- [Architecture](docs/04_ARCHITECTURE.md)
- [Design system](docs/05_DESIGN_SYSTEM.md)
- [Database](docs/06_DATABASE.md)
- [API contract](docs/07_API.md)
- [Component catalogue](docs/08_COMPONENTS.md)
- [Roadmap](docs/09_ROADMAP.md)
- [Contributing](docs/10_CONTRIBUTING.md)

Reference source material is retained in [`docs/reference`](docs/reference/).

## Principles

- Free to use, open source, and MIT licensed.
- Mobile-first, accessible, and privacy-conscious.
- SVG-first road-sign assets; never depend on blurry scanned images.
- Guest study works without an account. Signing in adds sync and saved progress.
- No production code until the documentation milestones are accepted.

## Pipeline and CLI Tools

The deterministic question bank pipeline extracts, structure-validates, and outputs versioned JSON packs.

### Scripts
- **Restore dependencies**: `npx pnpm install`
- **Run Typechecking**: `npx pnpm typecheck`
- **Run Unit Tests**: `npx pnpm test`

### CLI Commands
Use the pipeline command-line interface to parse, validate, and gather stats:
```bash
# Parse a PDF and output structured JSON and images
npx pnpm parse --input docs/reference/STALL_QB_ENGLISH_NEW.pdf --output question-bank --state tn --language en --clean

# Validate the generated question bank
npx pnpm validate --output question-bank --state tn --language en

# Rebuild from scratch (same as parse with --clean)
npx pnpm rebuild --input docs/reference/STALL_QB_ENGLISH_NEW.pdf --output question-bank --state tn --language en

# Show stats (Category/Subcategory counts and Difficulty counts)
npx pnpm stats --output question-bank --state tn --language en
```

## License

[MIT](LICENSE)
