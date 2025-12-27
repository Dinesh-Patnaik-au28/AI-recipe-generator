// src/screens/SavedRecipesScreen.tsx
import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import RecipeCard from "../components/RecipeCard";
import { useTheme } from "../context/ThemeProvider";
import { useSavedRecipesStore } from "../store/useSavedRecipesStore";

export default function SavedRecipesScreen() {
  const navigation = useNavigation<any>();
  const savedRecipes = useSavedRecipesStore((s) => s.savedRecipes);
  const loadSavedRecipes = useSavedRecipesStore((s) => s.loadSavedRecipes);

  useEffect(() => {
    // ensure persisted saved recipes load whenever this screen mounts
    loadSavedRecipes().catch((e) => console.warn("loadSavedRecipes failed", e));
  }, []);

  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.primary }]}>
        Saved Recipes
      </Text>

      {savedRecipes.length > 0 ? (
        <FlatList
          data={savedRecipes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RecipeCard
              title={item.title}
              image={item.image}
              onPress={() =>
                // IMPORTANT: pass the entire saved recipe object as recipeData
                navigation.navigate("Recipe", { recipeData: item })
              }
            />
          )}
        />
      ) : (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>No saved recipes yet.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 12,
  },
  emptyWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 16, color: "#666" },
});
