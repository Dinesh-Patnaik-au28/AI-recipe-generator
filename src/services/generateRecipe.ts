// src/services/generateRecipe.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY!;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

/**
 * generateRecipe(ingredients: string[], category?: string)
 * - Instructs the model to reply in Indian English only.
 * - Requests a simple structured format that parseRecipe can consume.
 */
export async function generateRecipe(ingredients: string[], category?: string) {
  const catLine = category ? `Cuisine/Category: ${category}` : "";
  const prompt = `
You are a helpful Indian cook assistant. Respond in Indian English only (use Indian/British spellings: e.g. "flavour", "kilogram"). Keep sentences simple and clear.

User ingredients: ${ingredients.join(", ")}.
${catLine}

Return a recipe in the plain text format below (no extra commentary, do NOT wrap in code fences):

Title: <short title>
Ingredients:
- item 1
- item 2
Steps:
1. Step one
2. Step two

Keep ingredient quantities simple (use grams / kg / tsp / tbsp / cups). Prefer measurements in grams/kg when weight is implied.
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = String(response.text?.()).trim();

  // sometimes model returns code fences — strip them
  const cleaned = text.replace(/```/g, "").trim();
  return cleaned;
}
