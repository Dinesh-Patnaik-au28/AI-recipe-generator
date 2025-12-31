import { GoogleGenerativeAI } from "@google/generative-ai";
import * as FileSystem from "expo-file-system/legacy";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY!;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export async function voiceToText(uri: string): Promise<string> {
  // read audio as base64
  const base64Audio = await FileSystem.readAsStringAsync(uri, {
    encoding: "base64",
  });

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: "audio/wav",
        data: base64Audio,
      },
    },
    {
      text: `Transcribe this audio into plain text ingredients only, comma separated, in Indian English.`,
    },
  ]);

  return result.response.text();
}
