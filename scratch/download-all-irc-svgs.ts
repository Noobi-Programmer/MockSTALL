import fs from "fs";
import path from "path";
import axios from "axios";

// Descriptive User-Agent following Wikimedia policy to prevent 403 blocks
const HEADERS = {
  "User-Agent": "MockSTALLApp/1.0 (https://github.com/Noobi-Programmer/MockSTALL; abini@example.com)"
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function run() {
  const outputDir = path.join("public", "signs");
  fs.mkdirSync(outputDir, { recursive: true });

  console.log("Fetching list of all 1977 India road sign SVGs from Wikimedia Commons...");
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=allimages&aiprefix=1977_India_road_sign&ailimit=200&format=json&origin=*`;
  
  let allimages: any[] = [];
  try {
    const res = await axios.get(url, { headers: HEADERS });
    allimages = res.data.query.allimages || [];
    console.log(`Found ${allimages.length} files on Wikimedia.`);
  } catch (err) {
    console.error("Failed to query Wikimedia:", err);
    return;
  }

  const downloadedList: { title: string; filename: string; url: string }[] = [];

  for (let i = 0; i < allimages.length; i++) {
    const img = allimages[i];
    const title = img.title;
    const fileUrl = img.url;
    
    const cleanFilename = title.replace("File:", "").replace(/ /g, "_");
    const localPath = path.join(outputDir, cleanFilename);

    console.log(`[${i+1}/${allimages.length}] Downloading: "${cleanFilename}" from ${fileUrl}`);
    
    await sleep(1500); // 1.5s delay to be extra polite and respect rate limits
    
    try {
      const res = await axios.get(fileUrl, { responseType: "text", headers: HEADERS });
      fs.writeFileSync(localPath, res.data, "utf8");
      console.log(`  -> Saved to public/signs/${cleanFilename}`);
      downloadedList.push({
        title,
        filename: cleanFilename,
        url: fileUrl
      });
    } catch (err: any) {
      console.error(`  -> Failed to download "${title}": Status ${err.response?.status}, Data: ${err.response?.data}`);
    }
  }

  fs.writeFileSync(
    path.join(outputDir, "metadata.json"), 
    JSON.stringify(downloadedList, null, 2), 
    "utf8"
  );
  console.log(`Completed. Downloaded ${downloadedList.length} high-quality Indian road sign SVGs to public/signs/`);
}

run();
