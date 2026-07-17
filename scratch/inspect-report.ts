import { extractPdfText } from "../parser/extractors/pdf-text.ts";

async function main() {
  const pdfPath = "C:/Users/abini/Documents/MockSTALL/docs/reference/Report.pdf";
  console.log("Inspecting Report.pdf from:", pdfPath);
  try {
    const pages = await extractPdfText(pdfPath);
    console.log(`Total pages: ${pages.length}`);
    
    // Print first 3 pages
    const pageLimit = Math.min(3, pages.length);
    for (let i = 0; i < pageLimit; i++) {
      const page = pages[i];
      console.log(`\n--- PAGE ${page.page} ---`);
      console.log(page.lines.slice(0, 40).join("\n"));
    }
  } catch (err) {
    console.error("Error inspecting Report.pdf:", err);
  }
}

main();
