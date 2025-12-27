import "dotenv/config";

export default {
  expo: {
    name: "AI-recipe-generator",
    slug: "AI-recipe-generator",
    version: "1.0.0",
    extra: {
      openaiApiKey: process.env.OPENAI_API_KEY, // This pulls from .env
    },
  },
};
