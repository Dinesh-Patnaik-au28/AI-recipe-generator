import { normalizeIngredient } from "./ingredientNormalize";

export function findMissingIngredients(
  userIngredients: string[],
  recipeIngredients: string[]
) {
  const userSet = new Set(userIngredients.map(normalizeIngredient));

  return recipeIngredients.filter((recipeIng) => {
    const normalizedRecipe = normalizeIngredient(recipeIng);
    return !userSet.has(normalizedRecipe);
  });
}
