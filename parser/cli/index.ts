import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { runPipeline } from "../transformers/pipeline.js";
import { validateQuestionBank } from "../validators/validation.js";
import type { Question, QuestionBankMetadata } from "../models/index.js";
import { Logger } from "../utils/logger.js";

const logger = new Logger();

function parseArgs(args: string[]): Record<string, string | boolean> {
  const parsed: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const key = arg.substring(2);
      const nextVal = args[i + 1];
      if (nextVal && !nextVal.startsWith("--")) {
        parsed[key] = nextVal;
        i += 1;
      } else {
        parsed[key] = true;
      }
    }
  }
  return parsed;
}

async function showStats(output: string, state: string, language: string) {
  const dir = join(output, state, language);
  const questionsPath = join(dir, "questions.json");
  const metadataPath = join(dir, "metadata.json");

  if (!existsSync(questionsPath) || !existsSync(metadataPath)) {
    logger.warn(`No question bank found at ${dir}. Run "parse" first.`);
    return;
  }

  const questions: Question[] = JSON.parse(await readFile(questionsPath, "utf8"));
  const metadata: QuestionBankMetadata = JSON.parse(await readFile(metadataPath, "utf8"));

  console.log(`\n\x1b[1mQuestion Bank Statistics\x1b[0m`);
  console.log(`Jurisdiction:  ${metadata.state.toUpperCase()} (${metadata.language})`);
  console.log(`Questions:     ${metadata.totalQuestions}`);
  console.log(`Images:        ${metadata.images}`);
  console.log(`Generated At:  ${metadata.generatedAt}`);

  // Category breakdown
  const catCounts: Record<string, number> = {};
  const subCounts: Record<string, number> = {};
  const diffCounts: Record<string, number> = { easy: 0, medium: 0, hard: 0 };

  for (const q of questions) {
    catCounts[q.category] = (catCounts[q.category] ?? 0) + 1;
    const subKey = `${q.category} -> ${q.subcategory}`;
    subCounts[subKey] = (subCounts[subKey] ?? 0) + 1;
    diffCounts[q.difficulty] = (diffCounts[q.difficulty] ?? 0) + 1;
  }

  console.log(`\n\x1b[1mBy Category:\x1b[0m`);
  for (const [cat, count] of Object.entries(catCounts)) {
    console.log(`  - ${cat.padEnd(20)} : ${count}`);
  }

  console.log(`\n\x1b[1mBy Subcategory:\x1b[0m`);
  for (const [sub, count] of Object.entries(subCounts)) {
    console.log(`  - ${sub.padEnd(40)} : ${count}`);
  }

  console.log(`\n\x1b[1mBy Difficulty:\x1b[0m`);
  for (const [diff, count] of Object.entries(diffCounts)) {
    console.log(`  - ${diff.padEnd(10)} : ${count}`);
  }
}

async function runValidate(output: string, state: string, language: string) {
  const dir = join(output, state, language);
  const questionsPath = join(dir, "questions.json");
  const imagesDir = join(dir, "images");

  if (!existsSync(questionsPath)) {
    logger.warn(`No question bank found at ${dir}. Run "parse" first.`);
    return;
  }

  const questions: Question[] = JSON.parse(await readFile(questionsPath, "utf8"));
  logger.info(`Running validation checks on ${questions.length} questions...`);
  const report = validateQuestionBank(questions, imagesDir);

  if (report.valid) {
    logger.success(`Validation passed! 0 errors, ${report.summary.warnings} warnings.`);
  } else {
    logger.warn(`Validation failed with ${report.summary.errors} errors and ${report.summary.warnings} warnings.`);
    for (const issue of report.issues) {
      const prefix = issue.severity === "error" ? "\x1b[31m[ERROR]\x1b[0m" : "\x1b[33m[WARN]\x1b[0m";
      const qid = issue.questionId ? ` (${issue.questionId})` : "";
      console.log(`  ${prefix}${qid}: ${issue.message} on page ${issue.page ?? "unknown"}`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const options = parseArgs(args.slice(1));

  if (!command) {
    console.log(`
Usage:
  parse    --input <pdf-path> --output <dir-path> --state <state> --language <lang> [--clean]
  validate --output <dir-path> --state <state> --language <lang>
  rebuild  --input <pdf-path> --output <dir-path> --state <state> --language <lang>
  stats    --output <dir-path> --state <state> --language <lang>
    `);
    process.exit(1);
  }

  const input = (options.input ?? "docs/reference/STALL_QB_ENGLISH_NEW.pdf") as string;
  const output = (options.output ?? "question-bank") as string;
  const state = (options.state ?? "tn") as string;
  const language = (options.language ?? "en") as string;
  const clean = !!options.clean || command === "rebuild";

  try {
    if (command === "parse" || command === "rebuild") {
      await runPipeline({ input, output, state, language, clean });
    } else if (command === "validate") {
      await runValidate(output, state, language);
    } else if (command === "stats") {
      await showStats(output, state, language);
    } else {
      logger.warn(`Unknown command: "${command}"`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`\x1b[31mError running command "${command}":\x1b[0m`, err);
    process.exit(1);
  }
}

main();
