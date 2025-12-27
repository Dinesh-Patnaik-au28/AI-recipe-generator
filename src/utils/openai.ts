import Constants from "expo-constants";
import OpenAI from "openai";

const apiKey = Constants.expoConfig?.extra?.openaiApiKey;

export const openai = new OpenAI({
  apiKey,
});
