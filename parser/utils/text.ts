import { createHash } from "node:crypto";

export function normalizeText(value: string): string {
  return value
    .replace(/[\u0000-\u001f]+/g, " ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function slug(value: string): string {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "asset";
}

export function sha256(value: Uint8Array | string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function stableQuestionKey(question: string): string {
  // Create a stable key that preserves the core meaning while being consistent
  return normalizeText(question).toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
