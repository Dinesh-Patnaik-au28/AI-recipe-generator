// src/services/generateCategories.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY!;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

/**
 * generateCategories(ingredients: string[])
 * - Returns an array of category names (e.g. ['Indian', 'Keto', 'Chinese'])
 * - Response is forced to Indian English.
 */
export async function generateCategories(ingredients: string[]) {
  const prompt = `
You are a helpful recipe assistant. The user provides a list of ingredients.
1) Respond in Indian English only. Use simple clear phrasing and Indian/British spellings (e.g. "flavour", "kilogram"). 
2) Suggest up to 6 short category names or cuisine styles suitable for these ingredients (examples: Indian, Chinese, Continental, Keto, Healthy, Thai).
3) Return only a JSON array of strings — for example: ["Indian", "Keto", "Chinese"] with no extra text or explanation. Do NOT include code fences.

Ingredients: ${ingredients.join(", ")}
`;

  const res = await model.generateContent(prompt);
  const response = await res.response;
  const text = String(response.text?.()).trim();

  // sanitize: remove code fences/backticks if any, then parse JSON if possible
  const cleaned = text.replace(/```/g, "").trim();

  try {
    // Some models return raw JSON-like strings with single quotes or extra text.
    // Try to extract the first JSON array substring.
    const jsonMatch = cleaned.match(/\[.*\]/s);
    const jsonText = jsonMatch ? jsonMatch[0] : cleaned;

    // ensure valid JSON (replace smart quotes if present)
    const safe = jsonText.replace(/'/g, '"');
    const parsed = JSON.parse(safe);
    if (Array.isArray(parsed)) return parsed.map((s) => String(s).trim());
  } catch (e) {
    console.warn("Category parse failed, fallback:", e, cleaned);
  }

  // fallback: split by lines, remove bullets and quotes
  return cleaned
    .split(/[\r\n]+/)
    .map((l) =>
      l
        .replace(/^[\-\*\d\.\)\s"]+/, "")
        .replace(/"|'/g, "")
        .trim()
    )
    .filter(Boolean);
}
