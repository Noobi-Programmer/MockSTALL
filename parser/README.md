# MockSTALL Question Bank Parser

A deterministic, reusable, and structured TypeScript pipeline to extract, validate, crop, and compile Learner License question banks from official PDFs.

## Architecture

The parser follows a modular, feature-based layout:

```text
parser/
├── cli/
│   └── index.ts          # CLI Command Router (parse, validate, stats, rebuild)
├── extractors/
│   ├── pdf-images.ts     # PDF Image Extractor & Autocrop Engine
│   └── pdf-text.ts       # PDF Text Line Stream Extractor
├── models/
│   └── index.ts          # TypeScript Models and Schema Contracts
├── transformers/
│   └── pipeline.ts       # Core Pipeline, Coord-grouping, and heuristics
├── utils/
│   ├── files.ts          # File I/O helpers (directory cleaning, write JSON)
│   ├── logger.ts         # Console status logging
│   └── text.ts           # String normalization & sha256 checksums
└── validators/
    └── validation.ts     # Struct & Domain Validation Engine
```

---

## How It Works

### 1. Automatic Image Cropping & Whitespace Removal
Traffic signs in source PDFs are often padded with white/transparent borders. The extractor detects background pixels by checking:
- **Transparency**: Alpha channel is fully transparent (`A < 10`).
- **Solid White**: Pixel value is close to solid white (`R > 250 && G > 250 && B > 250`).

It automatically calculates the bounding box of non-background content pixels, crops the raw RGBA buffer to these dimensions, and encodes it into a lossless PNG.

### 2. Vertical Coordinate Partitioning
PDF.js parses text out of order. To group lines into questions deterministically:
1. Lines belonging to the `Q_NUMBER` column are detected.
2. Vertical boundaries (midpoints) between sequential question numbers are calculated.
3. All other layout elements (Question text, Options 1-3, and Answers) are vertical-bucketed between these midpoints.
4. X-coordinate column bounds determine which field (Question, Option, or Answer) each line belongs to.

### 3. Layout Cleanup Heuristics
Special column merge anomalies (where text columns overlap and get concatenated by PDF.js) are resolved:
- Merged answers on the end of options (e.g. Option 3: `"Do not stop 2"`) are parsed and separated.
- Specific known merged options (e.g. Option 1: `"We can overtake we shall not overtake"`) are split into respective option fields.

### 4. Output Generation
Produces:
- `questions.json`: Array of questions matching the database schema.
- `metadata.json`: Summary stats (categories count, total questions, etc.).
- `manifest.json`: Checksum catalog containing SHA-256 hashes and file sizes for all generated files and images to guarantee output integrity.
- `validation-report.json`: JSON output of all schema/domain check issues.

---

## How to Add Another State or Language

1. Place your state's PDF question bank into the `raw/` directory (e.g., `raw/KA_QB_KANNADA.pdf`).
2. Run the parser command by specifying the input file, target directory, state code, and language code:
   ```bash
   npx tsx parser/cli/index.ts parse --input raw/KA_QB_KANNADA.pdf --output question-bank --state ka --language kn --clean
   ```
3. The pipeline will output the compiled assets under `question-bank/ka/kn/`.

---

## CLI Usage

Verify and rebuild the question bank using the configured scripts:
```bash
# Rebuild TN English question bank
pnpm rebuild

# Run structure validation checks
pnpm validate

# Print category and difficulty counts
pnpm stats
```
