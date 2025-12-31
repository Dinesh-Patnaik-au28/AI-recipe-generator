import "dotenv/config";

export default ({ config }) => {
  return {
    ...config, // This pulls everything from your app.json
    extra: {
      ...config.extra,
      openaiApiKey: process.env.OPENAI_API_KEY, // This adds your secret
    },
  };
};
