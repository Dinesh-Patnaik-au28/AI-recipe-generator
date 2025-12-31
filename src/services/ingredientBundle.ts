import { normalizeIngredient } from "./ingredientNormalize";

export function buildBundleQuery(ingredients: string[], limit = 5) {
  return ingredients
    .slice(0, limit) // safety
    .map(normalizeIngredient)
    .join(" ");
}
