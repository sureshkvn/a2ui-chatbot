import { RESPONSES, KEYWORDS, ResponseCategory } from "./responses";

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function classify(message: string): ResponseCategory {
  const lower = message.toLowerCase();
  for (const { keywords, category } of KEYWORDS) {
    if (keywords.some((kw: string) => lower.includes(kw))) {
      return category;
    }
  }
  return "fallback";
}

export function getResponse(userMessage: string): string {
  const category = classify(userMessage);
  return pickRandom(RESPONSES[category]);
}
