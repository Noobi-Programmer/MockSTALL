import https from "https";
import fs from "fs";

const options = {
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9"
  }
};

https.get("https://upload.wikimedia.org/wikipedia/commons/c/c1/1977_India_road_sign_1.01.svg", options, (res) => {
  console.log("Status Code:", res.statusCode);
  console.log("Response Headers:", res.headers);
  let data = "";
  res.on("data", (chunk) => { data += chunk; });
  res.on("end", () => {
    console.log("Data length:", data.length);
    if (res.statusCode === 200) {
      fs.writeFileSync("test-native.svg", data, "utf8");
      console.log("Saved test-native.svg successfully.");
    } else {
      console.log("Response body snippet:", data.slice(0, 300));
    }
  });
}).on("error", (err) => {
  console.error("Error:", err);
});
