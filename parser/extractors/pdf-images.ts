import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PNG } from "pngjs";
import type { ExtractedImage } from "../models/index.js";
import { ensureDirectory } from "../utils/files.js";
import { sha256 } from "../utils/text.js";

const IMAGE_OPERATORS = new Set([85, 86, 87]); // pdfjs paintImageXObject variants

interface PdfImage {
  width?: number;
  height?: number;
  data?: Uint8Array;
}

export function cropImage(width: number, height: number, data: Buffer): { width: number; height: number; data: Buffer } {
  let minX = width;
  let maxX = -1;
  let minY = height;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      const isBackground = a < 10 || (r > 250 && g > 250 && b > 250);

      if (!isBackground) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { width, height, data };
  }

  const croppedWidth = maxX - minX + 1;
  const croppedHeight = maxY - minY + 1;
  const croppedData = Buffer.alloc(croppedWidth * croppedHeight * 4);

  for (let y = 0; y < croppedHeight; y++) {
    const srcY = minY + y;
    const srcOffset = (srcY * width + minX) * 4;
    const destOffset = y * croppedWidth * 4;
    data.copy(croppedData, destOffset, srcOffset, srcOffset + croppedWidth * 4);
  }

  return { width: croppedWidth, height: croppedHeight, data: croppedData };
}

/**
 * Saves decoded image XObjects as lossless PNG. pdfjs also exposes images stored behind
 * compressed PDF streams, so this works for more PDFs than raw object scraping.
 */
export async function extractPdfImages(filePath: string, imagesDirectory: string): Promise<ExtractedImage[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const bytes = new Uint8Array(await readFile(filePath));
  const document = await pdfjs.getDocument({ data: bytes, disableWorker: true } as any).promise;
  const occurrences: ExtractedImage[] = [];
  const savedHashes = new Set<string>();
  await ensureDirectory(imagesDirectory);

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const operators = await page.getOperatorList();
    const names = operators.fnArray
      .map((operator: number, index: number) => IMAGE_OPERATORS.has(operator) ? String(operators.argsArray[index]?.[0] ?? "") : "")
      .filter(name => name.startsWith("img_"));

    let pageIndex = 0;
    for (const name of [...new Set(names)]) {
      console.log(`[extractPdfImages] Page ${pageNumber} name=${name}`);
      const image = await new Promise<PdfImage | undefined>((resolve) => {
        try {
          (page.objs as unknown as { get: (key: string, callback: (value: PdfImage) => void) => void })
            .get(name, resolve);
        } catch {
          resolve(undefined);
        }
      });
      if (!image?.data || !image.width || !image.height) continue;

      let rgba: Buffer;
      if (image.data.length === image.width * image.height * 3) {
        rgba = Buffer.alloc(image.width * image.height * 4);
        for (let i = 0, j = 0; i < image.data.length; i += 3, j += 4) {
          rgba[j] = image.data[i];
          rgba[j + 1] = image.data[i + 1];
          rgba[j + 2] = image.data[i + 2];
          rgba[j + 3] = 255;
        }
      } else if (image.data.length === image.width * image.height * 4) {
        rgba = Buffer.from(image.data);
      } else if (image.data.length === image.width * image.height) {
        rgba = Buffer.alloc(image.width * image.height * 4);
        for (let i = 0, j = 0; i < image.data.length; i += 1, j += 4) {
          rgba[j] = image.data[i];
          rgba[j + 1] = image.data[i];
          rgba[j + 2] = image.data[i];
          rgba[j + 3] = 255;
        }
      } else {
        continue;
      }

      const cropped = cropImage(image.width, image.height, rgba);
      const png = PNG.sync.write({ width: cropped.width, height: cropped.height, data: cropped.data } as any);
      const hash = sha256(png);
      const filename = `${hash.slice(0, 16)}.png`;
      if (!savedHashes.has(hash)) {
        await writeFile(join(imagesDirectory, filename), png);
        savedHashes.add(hash);
      }
      occurrences.push({
        page: pageNumber,
        hash,
        relativePath: `images/${filename}`,
        width: cropped.width,
        height: cropped.height,
        pageIndex
      });
      pageIndex++;
    }
  }

  await document.destroy();
  return occurrences;
}
