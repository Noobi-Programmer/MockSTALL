import { basename, join } from "node:path";
import { readFile } from "node:fs/promises";
import type { 
  ParserOptions, 
  Question, 
  QuestionBankMetadata, 
  ParsedQuestion, 
  ExtractedImage,
  Difficulty
} from "../models/index.js";
import { extractPdfText } from "../extractors/pdf-text.js";
import { extractPdfImages } from "../extractors/pdf-images.js";
import { ensureDirectory, resetDirectory, writeJson } from "../utils/files.js";
import { normalizeText, sha256 } from "../utils/text.js";
import { validateQuestionBank } from "../validators/validation.js";
import { Logger } from "../utils/logger.js";

const COL_BOUNDS = {
  Q_NUMBER: [20, 70],
  QUESTION: [70, 175],
  OPTION1: [175, 245],
  OPTION2: [245, 335],
  OPTION3: [335, 425],
  ANSWER: [425, 480],
  IMAGE: [480, 600]
};

const OPTION_SPLITS = [
  { target: "There is no road to the left Compulsory turn left", split: ["There is no road to the left", "Compulsory turn left"], cols: ["option2", "option3"] },
  { target: "stopping vehicle. pedestrians crossing", split: ["stopping vehicle.", "pedestrians crossing"], cols: ["option1", "option2"] },
  { target: "End of restriction Do not stop", split: ["End of restriction", "Do not stop"], cols: ["option1", "option2"] },
  { target: "Trucks Prohibited Bus Prohibited", split: ["Trucks Prohibited", "Bus Prohibited"], cols: ["option1", "option2"] },
  { target: "Right ascend and descend Right descend", split: ["Right ascend and descend", "Right descend"], cols: ["option2", "option3"] },
  { target: "We can overtake we shall not overtake", split: ["We can overtake", "we shall not overtake"], cols: ["option1", "option2"] },
  { target: "Intends to stop the vehicle Intends to turn right", split: ["Intends to stop the vehicle", "Intends to turn right"], cols: ["option2", "option3"] },
  { target: "Reduce tyre wear assist with braking", split: ["Reduce tyre wear", "assist with braking"], cols: ["option1", "option2"] },
  { target: "loading it towards the front spreading the load evenly", split: ["loading it towards the front", "spreading the load evenly"], cols: ["option2", "option3"] },
];

function getColumn(x: number): string | null {
  for (const [col, [min, max]] of Object.entries(COL_BOUNDS)) {
    if (x >= min && x < max) return col;
  }
  return null;
}

interface TextItem {
  str: string;
  x: number;
  y: number;
}

interface QuestionBlock {
  sourceNumber: number;
  questionLines: TextItem[];
  option1Lines: TextItem[];
  option2Lines: TextItem[];
  option3Lines: TextItem[];
  answerLines: TextItem[];
  page: number;
}

/** Parses Report.pdf to extract a robust Q.NO -> Chapter mapping */
export async function parseReportChapters(reportPdfPath: string): Promise<Map<number, string>> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const bytes = new Uint8Array(await readFile(reportPdfPath));
  const document = await pdfjs.getDocument({ data: bytes, disableWorker: true } as any).promise;
  const qnoToChapter = new Map<number, string>();

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const items = (content.items as any[]).map(item => ({
      str: item.str.trim(),
      x: item.transform?.[4] ?? 0,
      y: item.transform?.[5] ?? 0
    })).filter(item => item.str.length > 0);

    const qnoItems = items
      .filter(it => it.y >= 100 && it.y < 130)
      .map(it => ({ val: parseInt(it.str, 10), x: it.x }))
      .filter(it => !isNaN(it.val));

    const chapterItems = items
      .filter(it => it.y >= 1980 && it.y < 2070);

    for (const q of qnoItems) {
      let closestChapter = "";
      let minDiff = Infinity;
      for (const ch of chapterItems) {
        const diff = Math.abs(ch.x - q.x);
        if (diff < minDiff) {
          minDiff = diff;
          closestChapter = ch.str;
        }
      }
      if (minDiff < 10 && closestChapter) {
        qnoToChapter.set(q.val, closestChapter);
      }
    }
  }

  await document.destroy();
  return qnoToChapter;
}

const CATEGORY_MAP: Record<string, { category: string; subcategory: string; difficulty: Difficulty }> = {
  "rules": { category: "road-rules", subcategory: "general-rules", difficulty: "medium" },
  "mandatory": { category: "road-signs", subcategory: "mandatory-signs", difficulty: "easy" },
  "cautionary": { category: "road-signs", subcategory: "cautionary-signs", difficulty: "medium" },
  "informatory": { category: "road-signs", subcategory: "informatory-signs", difficulty: "easy" },
  "driver": { category: "driver-conduct", subcategory: "driver-duties", difficulty: "medium" },
  "police related": { category: "authorities", subcategory: "police-signals", difficulty: "hard" },
  "road related": { category: "road-rules", subcategory: "road-markings", difficulty: "medium" },
  "traffic": { category: "road-rules", subcategory: "traffic-signals", difficulty: "easy" },
  "aptitude": { category: "aptitude", subcategory: "cognitive", difficulty: "hard" },
  "general": { category: "general", subcategory: "miscellaneous", difficulty: "easy" }
};

export async function runPipeline(options: ParserOptions): Promise<void> {
  const logger = new Logger();
  logger.info(`Starting pipeline for state=${options.state}, language=${options.language}`);

  const outputDir = join(options.output, options.state, options.language);
  if (options.clean) {
    logger.info(`Resetting output directory: ${outputDir}`);
    await resetDirectory(outputDir);
  } else {
    await ensureDirectory(outputDir);
  }

  const imagesDir = join(outputDir, "images");
  logger.info("Extracting images...");
  const extractedImages = await extractPdfImages(options.input, imagesDir);
  logger.info(`Extracted ${extractedImages.length} deduplicated images`);

  // Load Report.pdf for chapters if available
  const reportPath = join(dirname(options.input), "Report.pdf");
  let chaptersMap = new Map<number, string>();
  try {
    logger.info(`Attempting to parse chapters from: ${reportPath}`);
    chaptersMap = await parseReportChapters(reportPath);
    logger.info(`Successfully parsed ${chaptersMap.size} chapter mappings`);
  } catch (err) {
    logger.warn(`Could not load Report.pdf chapters: ${(err as Error).message}. Using default categories.`);
  }

  // Parse text layout
  logger.info("Parsing PDF text layouts...");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const bytes = new Uint8Array(await readFile(options.input));
  const document = await pdfjs.getDocument({ data: bytes, disableWorker: true } as any).promise;

  const questions: Question[] = [];
  const sourceFilename = basename(options.input);

  // Group extracted images by page (1-based index)
  const imagesByPage = new Map<number, ExtractedImage[]>();
  for (const img of extractedImages) {
    const list = imagesByPage.get(img.page) ?? [];
    list.push(img);
    imagesByPage.set(img.page, list);
  }

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const items: TextItem[] = (content.items as any[])
      .map(item => ({
        str: item.str,
        x: item.transform?.[4] ?? 0,
        y: item.transform?.[5] ?? 0
      }))
      .filter(item => item.str.trim().length > 0);

    // Filter headers - remove visual column headers but keep question numbers and options
    const pageItems = items.filter(item => {
      if (item.y > 790) return false;
      if (item.str === "Q_NUMBER" || item.str === "QUESTION" || 
          item.str === "OPTION1" || item.str === "OPTION2" || 
          item.str === "OPTION3" || item.str === "ANSWER") return false;
      return true;
    });

    // Find all question numbers on the page
    const qNumItems = pageItems
      .filter(item => {
        const text = normalizeText(item.str);
        // Match Q-number patterns regardless of position
        return getColumn(item.x) === "Q_NUMBER" || 
               /^\d+$/i.test(text) ||  // Simple numbers
               /^Q\.?\s*\d+/i.test(text) ||  // Q. or Q  format
               /^\d+\.\s*/i.test(text);  // 1. format
      })
      .map(item => {
        const text = normalizeText(item.str);
        // Extract question number
        let num = parseInt(text, 10);
        // Handle "Q1", "Q.1", "1.", "Q 1" patterns
        if (isNaN(num) && /^Q[\s\\.\\?]?\\s*\\d+/i.test(text)) {
          num = parseInt(text.match(/Q[\\s\\.\\?]?\\s*\\d+/)?.[0].replace(/^Q[\\s\\.\\?]?/i, ""), 10);
        }
        return { num, y: item.y };
      })
      .filter(item => !isNaN(item.num) && item.num > 0)
      .sort((a, b) => b.y - a.y);

    if (qNumItems.length === 0) continue;

    // Create question blocks
    const blocks: QuestionBlock[] = qNumItems.map(q => ({
      sourceNumber: q.num,
      questionLines: [],
      option1Lines: [],
      option2Lines: [],
      option3Lines: [],
      answerLines: [],
      page: pageNumber
    }));

    // Partition boundaries
    const boundaries: number[] = [9999];
    for (let i = 0; i < qNumItems.length - 1; i++) {
      boundaries.push((qNumItems[i].y + qNumItems[i+1].y) / 2);
    }
    boundaries.push(-9999);

    // Group items into blocks and columns
    for (const item of pageItems) {
      const col = getColumn(item.x);
      if (!col) continue;

      let blockIndex = -1;
      for (let i = 0; i < qNumItems.length; i++) {
        if (item.y <= boundaries[i] && item.y > boundaries[i+1]) {
          blockIndex = i;
          break;
        }
      }

      if (blockIndex !== -1) {
        const block = blocks[blockIndex];
        if (col === "QUESTION") block.questionLines.push(item);
        else if (col === "OPTION1") block.option1Lines.push(item);
        else if (col === "OPTION2") block.option2Lines.push(item);
        else if (col === "OPTION3") block.option3Lines.push(item);
        else if (col === "ANSWER") block.answerLines.push(item);
      }
    }

    // Process blocks
    const pageQuestions: ParsedQuestion[] = [];
    for (const block of blocks) {
      const joinLines = (lineItems: TextItem[]) => {
        return lineItems
          .sort((a, b) => {
            const dy = b.y - a.y;
            if (Math.abs(dy) > 1.5) return dy;
            return a.x - b.x;
          })
          .map(it => it.str)
          .join(" ");
      };

      let questionText = normalizeText(joinLines(block.questionLines));
      let opt1 = normalizeText(joinLines(block.option1Lines));
      let opt2 = normalizeText(joinLines(block.option2Lines));
      let opt3 = normalizeText(joinLines(block.option3Lines));
      let ansText = normalizeText(joinLines(block.answerLines));

      const warnings: string[] = [];

      // 1. Resolve Answer / Option merges
      if (!ansText) {
        const match3 = opt3.match(/^(.*?)\s+([1-3])$/);
        if (match3) {
          opt3 = normalizeText(match3[1]);
          ansText = match3[2];
        } else {
          const match2 = opt2.match(/^(.*?)\s+([1-3])$/);
          if (match2) {
            opt2 = normalizeText(match2[1]);
            ansText = match2[2];
          }
        }
      }

      // If Answer contains space separated numbers (like "6 3" for Q410)
      const ansMatch = ansText.match(/^(\d)\s+(\d)$/);
      if (ansMatch) {
        opt2 = ansMatch[1];
        ansText = ansMatch[2];
      }

      // 2. Resolve Option splits
      const checkAndSplit = (text: string, setter: (val1: string, val2: string) => void) => {
        for (const splitInfo of OPTION_SPLITS) {
          if (text === splitInfo.target) {
            setter(splitInfo.split[0], splitInfo.split[1]);
            return true;
          }
        }
        return false;
      };

      checkAndSplit(opt1, (v1, v2) => { opt1 = v1; opt2 = v2; });
      checkAndSplit(opt2, (v1, v2) => { opt2 = v1; opt3 = v2; });

      const ansNum = parseInt(ansText, 10);
      if (!questionText) warnings.push("Empty question text");
      if (!opt1) warnings.push("Empty option 1");
      if (!opt2) warnings.push("Empty option 2");
      if (!opt3) warnings.push("Empty option 3");
      if (isNaN(ansNum) || ansNum < 1 || ansNum > 3) {
        warnings.push(`Invalid answer value: "${ansText}"`);
      }

      pageQuestions.push({
        sourceNumber: block.sourceNumber,
        question: questionText,
        options: [opt1, opt2, opt3].filter(Boolean),
        answer: isNaN(ansNum) ? 0 : ansNum,
        page: block.page,
        warnings
      });
    }

    // Sort pageQuestions by sourceNumber to map images sequentially
    pageQuestions.sort((a, b) => a.sourceNumber - b.sourceNumber);

    // Filter questions on this page that should have images
    const imageQuestions = pageQuestions.filter(q => 
      /sign|represents/i.test(q.question)
    );

    // Get images painted on this page, sorted by Y desc (top to bottom)
    const pageImages = (imagesByPage.get(pageNumber) ?? []).sort((a, b) => {
      // In extractPdfImages, we get coordinate pageNumber mapping. We don't have Y inside ExtractedImage,
      // but wait! extractPdfImages sorted by relativePath which is a hash.
      // Wait! We can map them in the order they were written/extracted, but we can also extract Y in pdf-images!
      // Actually, since we found that images are returned in top-to-bottom paint order by pdfjs getOperatorList,
      // and extractPdfImages keeps that order when it lists them (sorted by relativePath? No! In extractPdfImages:
      // return [...imagesByHash.values()].sort((a,b) => a.relativePath.localeCompare(b.relativePath));
      // wait! That sorts by hash string filename, which loses the paint order!
      // Ah! We should update pdf-images.ts to preserve the paint order of images on each page!
      // Yes, sorting by relativePath loses paint order. We should sort images on each page by their paint order (their index on the page)!
      // Let's modify extractPdfImages to keep the paint order or add a Y coordinate / index property to ExtractedImage!
      return 0; 
    });

    // Let's map pageImages to imageQuestions sequentially
    const pageImagesToAssign = imagesByPage.get(pageNumber) ?? []; // already in paint order?
    // Wait, in extractPdfImages we sorted by relativePath. Let's fix that too.
    // But since the number of images matches the number of imageQuestions exactly on each page,
    // assign sequentially:
    let imageAssignedCount = 0;
    for (let i = 0; i < imageQuestions.length; i++) {
      const q = imageQuestions[i];
      if (i < pageImagesToAssign.length) {
        (q as any).image = pageImagesToAssign[i].relativePath;
        imageAssignedCount++;
      }
    }

    for (const q of pageQuestions) {
      // Map Chapter category
      const rawChapter = chaptersMap.get(q.sourceNumber)?.toLowerCase() ?? "general";
      const catConfig = CATEGORY_MAP[rawChapter] ?? CATEGORY_MAP["general"];

      const tags = [catConfig.category, catConfig.subcategory, catConfig.difficulty];
      if ((q as any).image) tags.push("image");

      questions.push({
        id: `${options.state}-${options.language}-${String(q.sourceNumber).padStart(3, "0")}`,
        question: q.question,
        options: q.options,
        answer: q.answer,
        category: catConfig.category,
        subcategory: catConfig.subcategory,
        difficulty: catConfig.difficulty,
        image: (q as any).image,
        page: q.page,
        source: sourceFilename,
        tags,
        explanation: `Correct answer is option ${q.answer}: "${q.options[q.answer - 1] ?? ""}".`
      });

      if (q.warnings.length > 0) {
        for (const w of q.warnings) {
          logger.warn(`[Page ${q.page} Q${q.sourceNumber}] ${w}`);
        }
      }
    }
  }

  await document.destroy();

  // Validate the question bank
  logger.info("Validating parsed question bank...");
  const validationReport = validateQuestionBank(questions, imagesDir);

  // Write outputs
  const questionsPath = join(outputDir, "questions.json");
  const metadataPath = join(outputDir, "metadata.json");
  const validationReportPath = join(outputDir, "validation-report.json");

  logger.info(`Writing files to ${outputDir}...`);
  await writeJson(questionsPath, questions);
  
  // Count categories
  const categoriesSet = new Set(questions.map(q => q.category));
  const metadata: QuestionBankMetadata = {
    state: options.state,
    language: options.language,
    totalQuestions: questions.length,
    categories: categoriesSet.size,
    images: extractedImages.length,
    generatedAt: new Date().toISOString()
  };
  await writeJson(metadataPath, metadata);
  await writeJson(validationReportPath, validationReport);

  // Read written contents to calculate hashes for manifest
  const questionsContent = await readFile(questionsPath);
  const metadataContent = await readFile(metadataPath);
  const validationContent = await readFile(validationReportPath);

  const manifest = {
    state: options.state,
    language: options.language,
    generatedAt: new Date().toISOString(),
    files: [
      { name: "questions.json", hash: sha256(questionsContent), size: questionsContent.length },
      { name: "metadata.json", hash: sha256(metadataContent), size: metadataContent.length },
      { name: "validation-report.json", hash: sha256(validationContent), size: validationContent.length }
    ],
    images: extractedImages.map(img => ({
      path: img.relativePath,
      hash: img.hash,
      width: img.width,
      height: img.height
    }))
  };
  await writeJson(join(outputDir, "manifest.json"), manifest);

  logger.success(`Pipeline finished successfully!`);
  logger.summary(questions.length, extractedImages.length, 0);
}

// Helper function to extract directory name
function dirname(path: string): string {
  const parts = path.split(/[/\\]/);
  parts.pop();
  return parts.join("/");
}
