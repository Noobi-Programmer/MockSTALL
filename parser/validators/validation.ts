import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Question, ValidationReport, ValidationIssue } from "../models/index.js";
import { stableQuestionKey } from "../utils/text.js";

export function validateQuestionBank(questions: Question[], imagesDirectory: string): ValidationReport {
  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenQuestionKeys = new Map<string, string>(); // key -> question ID

  let errorsCount = 0;
  let warningsCount = 0;
  const imageFilesSet = new Set<string>();

  for (const q of questions) {
    // 1. ID checks
    if (!q.id) {
      issues.push({
        severity: "error",
        code: "MISSING_ID",
        message: "Question has no ID",
        page: q.page
      });
      errorsCount++;
    } else {
      if (seenIds.has(q.id)) {
        issues.push({
          severity: "error",
          code: "DUPLICATE_ID",
          message: `Duplicate question ID: "${q.id}"`,
          questionId: q.id,
          page: q.page
        });
        errorsCount++;
      }
      seenIds.add(q.id);
    }

    // 2. Question Text checks
    if (!q.question || q.question.trim().length === 0) {
      issues.push({
        severity: "error",
        code: "EMPTY_QUESTION",
        message: "Question text is empty",
        questionId: q.id,
        page: q.page
      });
      errorsCount++;
    } else {
      const qKey = stableQuestionKey(q.question);
      if (seenQuestionKeys.has(qKey)) {
        issues.push({
          severity: "warning",
          code: "DUPLICATE_QUESTION_TEXT",
          message: `Duplicate question text found (matches ID "${seenQuestionKeys.get(qKey)}")`,
          questionId: q.id,
          page: q.page
        });
        warningsCount++;
      } else {
        seenQuestionKeys.set(qKey, q.id);
      }
    }

    // 3. Options count check
    if (!q.options || q.options.length !== 3) {
      issues.push({
        severity: "error",
        code: "INVALID_OPTIONS_COUNT",
        message: `Expected exactly 3 options, found ${q.options?.length ?? 0}`,
        questionId: q.id,
        page: q.page
      });
      errorsCount++;
    } else {
      // Empty options check
      q.options.forEach((opt, idx) => {
        if (!opt || opt.trim().length === 0) {
          issues.push({
            severity: "error",
            code: "EMPTY_OPTION",
            message: `Option ${idx + 1} is empty`,
            questionId: q.id,
            page: q.page
          });
          errorsCount++;
        }
      });
    }

    // 4. Answer index check
    if (isNaN(q.answer) || q.answer < 1 || q.answer > 3) {
      issues.push({
        severity: "error",
        code: "INVALID_ANSWER_INDEX",
        message: `Answer must be 1, 2, or 3. Found: ${q.answer}`,
        questionId: q.id,
        page: q.page
      });
      errorsCount++;
    }

    // 5. Image check
    if (q.image) {
      // Relative path looks like "images/hash.png"
      // Check absolute path: imagesDirectory / hash.png
      const filename = q.image.replace(/^images[/\\]/, "");
      const fullPath = join(imagesDirectory, filename);
      if (!existsSync(fullPath)) {
        issues.push({
          severity: "error",
          code: "BROKEN_IMAGE_REFERENCE",
          message: `Referenced image file does not exist: "${q.image}"`,
          questionId: q.id,
          page: q.page
        });
        errorsCount++;
      } else {
        imageFilesSet.add(q.image);
      }
    } else {
      // If the question text contains "sign" or "represents", but it has no image reference, log a warning
      if (/sign|represents/i.test(q.question)) {
        issues.push({
          severity: "warning",
          code: "MISSING_IMAGE_REFERENCE",
          message: "Question text implies a traffic sign or visual aid, but no image is associated",
          questionId: q.id,
          page: q.page
        });
        warningsCount++;
      }
    }
  }

  return {
    valid: errorsCount === 0,
    generatedAt: new Date().toISOString(),
    summary: {
      errors: errorsCount,
      warnings: warningsCount,
      questions: questions.length,
      images: imageFilesSet.size
    },
    issues
  };
}
