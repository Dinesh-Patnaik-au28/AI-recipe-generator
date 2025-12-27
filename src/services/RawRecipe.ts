// src/services/RawRecipe.ts
export function cleanString(s: string) {
  return String(s ?? "")
    .replace(/```json|```/gi, "") // remove code fences
    .replace(/\*\*/g, "") // remove bold markers
    .replace(/[`~]/g, "") // remove stray ticks
    .replace(/\s+/g, " ") // normalize whitespace
    .trim();
}

export function parseRecipe(raw: any) {
  const text = String(raw ?? "").trim();
  const lines = text
    .split("\n")
    .map((l) => cleanString(l))
    .filter((l) => l !== "");

  const ingredientsIndex = lines.findIndex((l) =>
    l.toLowerCase().includes("ingredients")
  );
  const stepsIndex = lines.findIndex((l) => l.toLowerCase().includes("steps"));

  const title = cleanString(lines[0] ?? "Recipe");

  const ingredients =
    ingredientsIndex !== -1 && stepsIndex !== -1
      ? lines
          .slice(ingredientsIndex + 1, stepsIndex)
          .map((l) => cleanString(l.replace(/^[\*\-\•\d\.\)]\s*/, "")))
      : [];

  const steps =
    stepsIndex !== -1
      ? lines
          .slice(stepsIndex + 1)
          .map((l) => cleanString(l.replace(/^\d+[\.\)]\s*/, "")))
      : [];

  return {
    id: Date.now().toString(),
    title,
    ingredients,
    steps,
  };
}
