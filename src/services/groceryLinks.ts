export const GroceryApps = {
  blinkit: {
    label: "Blinkit",
    app: () => `blinkit://`,
    web: (q: string) => `https://blinkit.com/s/?q=${encodeURIComponent(q)}`,
  },
  zepto: {
    label: "Zepto",
    app: (q: string) => `zepto://search?q=${encodeURIComponent(q)}`,
    web: (q: string) =>
      `https://www.zeptonow.com/search?query=${encodeURIComponent(q)}`,
  },
  instamart: {
    label: "Instamart",
    app: (q: string) => `swiggy://instamart/search?q=${encodeURIComponent(q)}`,
    web: (q: string) =>
      `https://www.swiggy.com/instamart/search?query=${encodeURIComponent(q)}`,
  },
};
