import { describe, it, expect } from "vitest";
import { validateQuestionBank } from "../parser/validators/validation.js";
import { cropImage } from "../parser/extractors/pdf-images.js";
import type { Question } from "../parser/models/index.js";

describe("Question Bank Validation Engine", () => {
  it("should validate a correct question successfully", () => {
    const questions: Question[] = [
      {
        id: "tn-en-001",
        question: "What does a red traffic light mean?",
        options: ["Proceed", "Stop", "Slow down"],
        answer: 2,
        category: "road-rules",
        subcategory: "traffic-signals",
        difficulty: "easy",
        page: 1,
        source: "test.pdf",
        tags: ["road-rules"]
      }
    ];

    const report = validateQuestionBank(questions, "non-existent-images-dir");
    expect(report.valid).toBe(true);
    expect(report.summary.errors).toBe(0);
    expect(report.summary.warnings).toBe(0);
  });

  it("should flag invalid options count", () => {
    const questions: Question[] = [
      {
        id: "tn-en-002",
        question: "Invalid option count question",
        options: ["Option 1", "Option 2"], // only 2 options
        answer: 1,
        category: "road-rules",
        subcategory: "general-rules",
        difficulty: "easy",
        page: 1,
        source: "test.pdf",
        tags: []
      }
    ];

    const report = validateQuestionBank(questions, "non-existent-images-dir");
    expect(report.valid).toBe(false);
    expect(report.summary.errors).toBe(1);
    expect(report.issues[0].code).toBe("INVALID_OPTIONS_COUNT");
  });

  it("should flag invalid answer indexes", () => {
    const questions: Question[] = [
      {
        id: "tn-en-003",
        question: "Invalid answer value",
        options: ["Opt 1", "Opt 2", "Opt 3"],
        answer: 4, // invalid index
        category: "road-rules",
        subcategory: "general-rules",
        difficulty: "easy",
        page: 1,
        source: "test.pdf",
        tags: []
      }
    ];

    const report = validateQuestionBank(questions, "non-existent-images-dir");
    expect(report.valid).toBe(false);
    expect(report.summary.errors).toBe(1);
    expect(report.issues[0].code).toBe("INVALID_ANSWER_INDEX");
  });

  it("should flag duplicate IDs", () => {
    const questions: Question[] = [
      {
        id: "tn-en-004",
        question: "Q1",
        options: ["A", "B", "C"],
        answer: 1,
        category: "road-rules",
        subcategory: "general",
        difficulty: "easy",
        page: 1,
        source: "test.pdf",
        tags: []
      },
      {
        id: "tn-en-004", // duplicate ID
        question: "Q2",
        options: ["X", "Y", "Z"],
        answer: 2,
        category: "road-rules",
        subcategory: "general",
        difficulty: "easy",
        page: 2,
        source: "test.pdf",
        tags: []
      }
    ];

    const report = validateQuestionBank(questions, "non-existent-images-dir");
    expect(report.valid).toBe(false);
    expect(report.summary.errors).toBe(1);
    expect(report.issues[0].code).toBe("DUPLICATE_ID");
  });

  it("should warn for duplicate question text", () => {
    const questions: Question[] = [
      {
        id: "tn-en-005",
        question: "Duplicate text question",
        options: ["A", "B", "C"],
        answer: 1,
        category: "road-rules",
        subcategory: "general",
        difficulty: "easy",
        page: 1,
        source: "test.pdf",
        tags: []
      },
      {
        id: "tn-en-006",
        question: "Duplicate text question", // duplicate text
        options: ["X", "Y", "Z"],
        answer: 2,
        category: "road-rules",
        subcategory: "general",
        difficulty: "easy",
        page: 2,
        source: "test.pdf",
        tags: []
      }
    ];

    const report = validateQuestionBank(questions, "non-existent-images-dir");
    expect(report.valid).toBe(true); // duplicate text is only a warning
    expect(report.summary.warnings).toBe(1);
    expect(report.issues[0].code).toBe("DUPLICATE_QUESTION_TEXT");
  });
});

describe("Image Autocrop and Bounding Box", () => {
  it("should crop an image with white borders to its content bounding box", () => {
    // Create a 4x4 RGBA image with a 1px border of white (background)
    // and a 2x2 red square in the center (non-background)
    const width = 4;
    const height = 4;
    const data = Buffer.alloc(width * height * 4);

    // Fill all with white (255, 255, 255, 255)
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }

    // Set center 2x2 pixels to red (255, 0, 0, 255)
    // Center indices: (1,1), (1,2), (2,1), (2,2)
    const setPixel = (x: number, y: number) => {
      const idx = (y * width + x) * 4;
      data[idx] = 255;
      data[idx + 1] = 0;
      data[idx + 2] = 0;
      data[idx + 3] = 255;
    };
    setPixel(1, 1);
    setPixel(1, 2);
    setPixel(2, 1);
    setPixel(2, 2);

    const cropped = cropImage(width, height, data);
    expect(cropped.width).toBe(2);
    expect(cropped.height).toBe(2);

    // Verify center pixels in cropped data are red
    for (let i = 0; i < cropped.data.length; i += 4) {
      expect(cropped.data[i]).toBe(255);
      expect(cropped.data[i + 1]).toBe(0);
      expect(cropped.data[i + 2]).toBe(0);
      expect(cropped.data[i + 3]).toBe(255);
    }
  });

  it("should return the original image if it is entirely background", () => {
    const width = 2;
    const height = 2;
    const data = Buffer.alloc(width * height * 4);
    // Fill all with white
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }

    const cropped = cropImage(width, height, data);
    expect(cropped.width).toBe(2);
    expect(cropped.height).toBe(2);
    expect(cropped.data.length).toBe(16);
  });
});
