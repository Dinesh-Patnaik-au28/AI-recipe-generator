import { GoogleGenerativeAI } from "@google/generative-ai";
import * as FileSystem from "expo-file-system/legacy";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY!;

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

function getMimeType(uri: string) {
  const lower = uri.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  return "image/jpeg"; // fallback
}

function fileToGenerativePart(base64: string, mimeType: string) {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
}

export async function analyzeImageWithGemini(
  imageUri: string
): Promise<string[]> {
  try {
    // Read image as base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: "base64",
    });

    const mimeType = getMimeType(imageUri);
    const imagePart = {
      inlineData: {
        data: base64,
        mimeType,
      },
    };

    const prompt = `
You are an Indian cooking assistant.
Look at this image and identify all visible food ingredients.

Rules:
- Respond ONLY with a comma-separated list of ingredient names.
- Use simple Indian English names.
- No sentences, no explanations.
- Example: Tomato, Onion, Potato, Green chilli, Coriander, Chicken
- If nothing is edible, respond: None
`;

    console.log("🧠 Gemini image debug", {
      uri: imageUri,
      mimeType,
      base64Length: base64.length,
    });

    const result = await model.generateContent([prompt, imagePart]);
    const text = result.response.text();

    if (!text || text.toLowerCase().includes("none")) {
      return [];
    }

    // Parse into array
    return text
      .split(",")
      .map((i) => i.replace(/[\n\r]/g, "").trim())
      .filter(Boolean);
  } catch (err) {
    console.warn("Gemini image analysis failed:", err);
    return [];
  }
}
