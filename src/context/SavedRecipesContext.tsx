import React, { createContext, ReactNode, useContext, useState } from "react";

interface Recipe {
  id: string;
  title: string;
  image: string;
  ingredients?: string[];
  steps?: string[];
}

interface SavedRecipesContextType {
  savedRecipes: Recipe[];
  addRecipe: (recipe: Recipe) => void;
  removeRecipe: (id: string) => void;
}

const SavedRecipesContext = createContext<SavedRecipesContextType | undefined>(
  undefined
);

export const SavedRecipesProvider = ({ children }: { children: ReactNode }) => {
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);

  const addRecipe = (recipe: Recipe) => {
    setSavedRecipes((prev) => {
      if (prev.find((r) => r.id === recipe.id)) return prev;
      return [...prev, recipe];
    });
  };

  const removeRecipe = (id: string) => {
    setSavedRecipes((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <SavedRecipesContext.Provider
      value={{ savedRecipes, addRecipe, removeRecipe }}
    >
      {children}
    </SavedRecipesContext.Provider>
  );
};

export const useSavedRecipes = () => {
  const context = useContext(SavedRecipesContext);
  if (!context)
    throw new Error(
      "useSavedRecipes must be used within a SavedRecipesProvider"
    );
  return context;
};
