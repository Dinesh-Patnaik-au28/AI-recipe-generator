// src/store/useSavedRecipesStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

interface Recipe {
  id: string;
  title: string;
  image: string;
  ingredients?: string[];
  steps?: string[];
}

interface SavedRecipesState {
  savedRecipes: Recipe[];
  loadSavedRecipes: () => Promise<void>;
  addRecipe: (recipe: Recipe) => void;
  removeRecipe: (id: string) => void;
}

export const useSavedRecipesStore = create<SavedRecipesState>((set, get) => ({
  savedRecipes: [],

  loadSavedRecipes: async () => {
    try {
      const json = await AsyncStorage.getItem("savedRecipes");
      if (json) {
        const parsed = JSON.parse(json) as Recipe[];
        set({ savedRecipes: parsed });
      } else {
        set({ savedRecipes: [] });
      }
    } catch (error) {
      console.warn("Failed to load saved recipes:", error);
      set({ savedRecipes: [] });
    }
  },

  addRecipe: (recipe) => {
    set((state) => {
      const exists = state.savedRecipes.find((r) => r.id === recipe.id);
      const updated = exists
        ? state.savedRecipes
        : [...state.savedRecipes, recipe];
      // persist
      try {
        AsyncStorage.setItem("savedRecipes", JSON.stringify(updated));
      } catch (e) {
        console.warn("Failed to persist savedRecipes", e);
      }
      return { savedRecipes: updated };
    });
  },

  removeRecipe: (id) => {
    set((state) => {
      const updated = state.savedRecipes.filter((r) => r.id !== id);
      try {
        AsyncStorage.setItem("savedRecipes", JSON.stringify(updated));
      } catch (e) {
        console.warn("Failed to persist savedRecipes", e);
      }
      return { savedRecipes: updated };
    });
  },
}));
