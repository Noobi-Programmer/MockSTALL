import { Question } from "../types/index.js";

// Map of original PNG image filenames to high-quality SVG override filenames
const filenameOverrides: Record<string, string> = {
  // Stop sign
  "0089fef9375513f2.png": "/signs/stop.svg",
  
  // Give way sign
  "95dfab9c83128f2e.png": "/signs/give_way.svg",
  
  // No entry sign
  "f789d8e4298f2278.png": "/signs/no_entry.svg",
  
  // One way signs
  "c60ea3cfb27cf6a1.png": "/signs/one_way.svg",
  "6d79ac1e93e4b1cc.png": "/signs/one_way.svg",
  
  // Speed limit 50 sign
  "6934eda0021016ea.png": "/signs/speed_limit_50.svg",
  
  // Prohibited turns
  "3c28c51e972fb5b6.png": "/signs/left_turn_prohibited.svg",
  "e6c2da6d12a009e0.png": "/signs/right_turn_prohibited.svg",
  
  // Horn prohibited
  "8591c3ff64ce7f74.png": "/signs/horn_prohibited.svg",
};

export function getQuestionSignUrl(question: Question): string | undefined {
  if (!question.image) return undefined;

  // Extract the filename from the path
  const filename = question.image.split("/").pop() || "";

  // If we have an exact filename override, use it!
  if (filenameOverrides[filename]) {
    return filenameOverrides[filename];
  }

  // Fallback to original image path
  return `/${question.image}`;
}

