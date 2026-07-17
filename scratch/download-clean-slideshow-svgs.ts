import fs from "fs";
import path from "path";
import https from "https";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const targetSigns = [
  { name: "stop.svg", url: "https://upload.wikimedia.org/wikipedia/commons/c/c1/1977_India_road_sign_1.01.svg" },
  { name: "give_way.svg", url: "https://upload.wikimedia.org/wikipedia/commons/9/94/1977_India_road_sign_1.02.svg" },
  { name: "no_entry.svg", url: "https://upload.wikimedia.org/wikipedia/commons/e/e2/1977_India_road_sign_5.14.svg" },
  { name: "one_way.svg", url: "https://upload.wikimedia.org/wikipedia/commons/7/72/1977_India_road_sign_5.05.svg" },
  { name: "speed_limit_50.svg", url: "https://upload.wikimedia.org/wikipedia/commons/c/c5/1977_India_road_sign_5.01a.svg" },
  { name: "left_turn_prohibited.svg", url: "https://upload.wikimedia.org/wikipedia/commons/0/08/1977_India_road_sign_5.08b.svg" },
  { name: "right_turn_prohibited.svg", url: "https://upload.wikimedia.org/wikipedia/commons/4/43/1977_India_road_sign_5.08a.svg" },
  { name: "horn_prohibited.svg", url: "https://upload.wikimedia.org/wikipedia/commons/9/95/1977_India_road_sign_5.11.svg" }
];

function downloadFile(url: string, localPath: string): Promise<boolean> {
  return new Promise((resolve) => {
    const options = {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
      }
    };

    https.get(url, options, (res) => {
      if (res.statusCode !== 200) {
        resolve(false);
        return;
      }
      
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        fs.writeFileSync(localPath, data, "utf8");
        resolve(true);
      });
    }).on("error", () => {
      resolve(false);
    });
  });
}

async function run() {
  const outputDir = path.join("public", "signs");
  fs.mkdirSync(outputDir, { recursive: true });

  console.log(`Starting native download of ${targetSigns.length} professional SVGs...`);

  for (let i = 0; i < targetSigns.length; i++) {
    const sign = targetSigns[i];
    const localPath = path.join(outputDir, sign.name);
    console.log(`[${i+1}/${targetSigns.length}] Downloading "${sign.name}"...`);
    
    await sleep(1500); // polite rate limit delay
    
    const success = await downloadFile(sign.url, localPath);
    if (success) {
      console.log(`  -> Saved to public/signs/${sign.name} successfully.`);
    } else {
      console.error(`  -> Failed to download "${sign.name}".`);
    }
  }

  console.log("Download complete.");
}

run();
