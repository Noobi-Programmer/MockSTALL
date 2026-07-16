import { readFile } from "node:fs/promises";
import type { SourcePage } from "../models/index.js";
import { normalizeText } from "../utils/text.js";

interface TextItem {
  str?: string;
  transform?: number[];
  hasEOL?: boolean;
}

/** Extracts a predictable line stream while retaining original 1-based page numbers. */
export async function extractPdfText(filePath: string): Promise<SourcePage[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const bytes = new Uint8Array(await readFile(filePath));
  const document = await pdfjs.getDocument({ data: bytes, disableWorker: true } as any).promise;
  const pages: SourcePage[] = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const items = content.items as TextItem[];
    const rows = new Map<number, TextItem[]>();

    for (const item of items) {
      if (!item.str?.trim()) continue;
      const y = Math.round((item.transform?.[5] ?? 0) * 2) / 2;
      const row = rows.get(y) ?? [];
      row.push(item);
      rows.set(y, row);
    }

    const lines = [...rows.entries()]
      .sort(([a], [b]) => b - a)
      .map(([, row]) => row
        .sort((a, b) => (a.transform?.[4] ?? 0) - (b.transform?.[4] ?? 0))
        .map((item) => item.str ?? "")
        .join(" "))
      .map(normalizeText)
      .filter(Boolean);

    pages.push({ page: pageNumber, lines });
  }

  await document.destroy();
  return pages;
}
