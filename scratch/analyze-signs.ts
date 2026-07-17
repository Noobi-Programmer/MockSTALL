import fs from "fs";
import path from "path";

const questionsFile = path.join("question-bank", "tn", "en", "questions.json");
const questions = JSON.parse(fs.readFileSync(questionsFile, "utf8"));

const signMap = new Map();

for (const q of questions) {
  if (q.image) {
    const key = q.image;
    if (!signMap.has(key)) {
      const correctOption = q.options[q.answer - 1] || "";
      signMap.set(key, {
        question: q.question,
        options: q.options,
        answer: q.answer,
        correctText: correctOption
      });
    }
  }
}

console.log(`Found ${signMap.size} unique traffic sign images.`);
const list = Array.from(signMap.entries()).map(([img, info]) => {
  return {
    image: img,
    correctText: info.correctText,
    question: info.question
  };
});

fs.writeFileSync("scratch/unique-signs.json", JSON.stringify(list, null, 2), "utf8");
console.log("Written scratch/unique-signs.json");
