import fs from "fs";
import path from "path";
import axios from "axios";

// Standard browser User-Agent to avoid robot blocks
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function getWikiFileUrl(title: string): Promise<string | null> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&format=json&origin=*`;
  try {
    const res = await axios.get(url, { headers: HEADERS });
    const pages = res.data.query.pages;
    const pageId = Object.keys(pages)[0];
    if (pageId && pages[pageId].imageinfo && pages[pageId].imageinfo[0]) {
      return pages[pageId].imageinfo[0].url;
    }
  } catch (err) {
    // ignore
  }
  return null;
}

async function searchWikiFile(searchTerm: string): Promise<string | null> {
  // Search for svg files only
  const query = `${searchTerm} extension:svg`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
  try {
    const res = await axios.get(url, { headers: HEADERS });
    const results = res.data.query.search;
    if (results && results.length > 0) {
      for (const r of results) {
        if (r.title.toLowerCase().endsWith(".svg")) {
          return r.title;
        }
      }
      return results[0].title;
    }
  } catch (err) {
    // ignore
  }
  return null;
}

function normalizeSignName(name: string): string {
  const overrides: Record<string, string> = {
    "stop": "Indian Road Sign - Stop",
    "give way": "Indian Road Sign - Give Way",
    "one way": "Indian Road Sign - One Way",
    "no entry": "Indian Road Sign - No Entry",
    "compulsory turn left": "Indian Road Sign - Compulsory Turn Left",
    "compulsory turn right": "Indian Road Sign - Compulsory Turn Right",
    "right turn prohibited": "Indian Road Sign - Right Turn Prohibited",
    "left turn prohibited": "Indian Road Sign - Left Turn Prohibited",
    "pedestrian crossing": "Indian Road Sign - Pedestrian Crossing",
    "narrow bridge ahead": "Indian Road Sign - Narrow Bridge",
    "narrow road ahead": "Indian Road Sign - Narrow Road Ahead",
    "horn prohibited": "Indian Road Sign - Horn Prohibited",
    "overtaking prohibited": "Indian Road Sign - Overtaking Prohibited",
    "parking on the right allowed": "Indian Road Sign - Parking Right",
    "parking on the left allowed": "Indian Road Sign - Parking Left",
    "hospital": "Indian Road Sign - Hospital",
    "first aid post": "Indian Road Sign - First Aid Post",
    "resting place": "Indian Road Sign - Resting Place",
    "end of speed restriction": "Indian Road Sign - End of Restriction"
  };

  const clean = name.toLowerCase().trim();
  if (overrides[clean]) {
    return overrides[clean];
  }
  return `Indian Road Sign ${name}`;
}

async function run() {
  const uniqueSignsFile = path.join("scratch", "unique-signs.json");
  if (!fs.existsSync(uniqueSignsFile)) {
    console.error("Missing unique-signs.json");
    return;
  }
  const signs = JSON.parse(fs.readFileSync(uniqueSignsFile, "utf8"));
  console.log(`Starting SVG search and download for ${signs.length} signs with rate-limiting...`);

  fs.mkdirSync(path.join("public", "images"), { recursive: true });

  const mappingResult: Record<string, string> = {};

  for (let i = 0; i < signs.length; i++) {
    const sign = signs[i];
    const searchTerm = normalizeSignName(sign.correctText);
    console.log(`[${i+1}/${signs.length}] "${searchTerm}"...`);
    
    await sleep(1200); // 1.2s delay to completely respect Wikipedia rate limits

    let fileTitle = await searchWikiFile(searchTerm);
    if (!fileTitle && sign.correctText.length > 3) {
      await sleep(600);
      fileTitle = await searchWikiFile(sign.correctText);
    }

    if (fileTitle) {
      await sleep(600);
      const fileUrl = await getWikiFileUrl(fileTitle);
      if (fileUrl && fileUrl.toLowerCase().endsWith(".svg")) {
        try {
          await sleep(600);
          const res = await axios.get(fileUrl, { responseType: "text", headers: HEADERS });
          
          const originalPngName = path.basename(sign.image);
          const svgFilename = originalPngName.replace(".png", ".svg");
          const localPath = path.join("public", "images", svgFilename);
          
          fs.writeFileSync(localPath, res.data, "utf8");
          console.log(`  -> Downloaded SVG to public/images/${svgFilename}`);
          
          mappingResult[sign.image] = `images/${svgFilename}`;
        } catch (err) {
          console.error(`  -> Failed to download: ${fileUrl}`);
        }
      }
    } else {
      console.log(`  -> No match found`);
    }
  }

  fs.writeFileSync("scratch/wiki-svg-mapping.json", JSON.stringify(mappingResult, null, 2), "utf8");
  console.log(`Completed. Mapped ${Object.keys(mappingResult).length} signs to clean Wikipedia SVGs.`);
}

run();
