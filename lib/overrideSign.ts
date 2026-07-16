import { Question } from "../types/index.js";

export function getQuestionSignUrl(question: Question): string | undefined {
  if (!question.image) return undefined;

  const overrides: Record<string, string> = {
    "stop": "/signs/stop.svg",
    "no entry": "/signs/no_entry.svg",
    "give way": "/signs/give_way.svg",
    "one way": "/signs/one_way.svg",
    "speed limit 50": "/signs/speed_limit_50.svg",
    "left turn prohibited": "/signs/left_turn_prohibited.svg",
    "right turn prohibited": "/signs/right_turn_prohibited.svg",
    "horn prohibited": "/signs/horn_prohibited.svg"
  };

  // Find correct option text
  const correctOptionText = question.options[question.answer - 1] || "";
  const questionText = question.question;

  for (const [key, val] of Object.entries(overrides)) {
    if (
      correctOptionText.toLowerCase().includes(key) ||
      questionText.toLowerCase().includes(key)
    ) {
      return val;
    }
  }

  // Fallback to original image path
  return `/${question.image}`;
}
