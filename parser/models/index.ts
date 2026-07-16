export type Difficulty = "easy" | "medium" | "hard";

export interface SourcePage {
  page: number;
  lines: string[];
}

export interface ExtractedImage {
  page: number;
  hash: string;
  relativePath: string;
  width: number;
  height: number;
  pageIndex?: number;
}

export interface ParsedQuestion {
  sourceNumber: number;
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
  page: number;
  warnings: string[];
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: number;
  category: string;
  subcategory: string;
  difficulty: Difficulty;
  image?: string;
  page: number;
  source: string;
  tags: string[];
  explanation?: string;
}

export interface QuestionBankMetadata {
  state: string;
  language: string;
  totalQuestions: number;
  categories: number;
  images: number;
  generatedAt: string;
}

export interface CategorySummary {
  name: string;
  totalQuestions: number;
  subcategories: { name: string; totalQuestions: number }[];
}

export interface ValidationIssue {
  severity: "error" | "warning";
  code: string;
  message: string;
  questionId?: string;
  page?: number;
}

export interface ValidationReport {
  valid: boolean;
  generatedAt: string;
  summary: { errors: number; warnings: number; questions: number; images: number };
  issues: ValidationIssue[];
}

export interface ParserOptions {
  input: string;
  output: string;
  state: string;
  language: string;
  source?: string;
  clean?: boolean;
}
