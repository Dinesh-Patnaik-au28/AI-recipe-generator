import React from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";

export default function RecipeDetailScreen({ route }) {
  const { recipeData } = route.params;
  const { colors } = useTheme();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Image source={{ uri: recipeData.image }} style={styles.image} />
      <Text style={[styles.title, { color: colors.primary }]}>
        {recipeData.title}
      </Text>

      <Text style={[styles.sectionHeader, { color: colors.secondary }]}>
        Ingredients
      </Text>
      {recipeData.ingredients.map((item: string, index: number) => (
        <View key={index} style={styles.listItem}>
          <Text style={[styles.bullet, { color: colors.text }]}>•</Text>
          <Text style={[styles.listText, { color: colors.text }]}>{item}</Text>
        </View>
      ))}

      <Text style={[styles.sectionHeader, { color: colors.secondary }]}>
        Steps
      </Text>
      {recipeData.steps.map((step: string, index: number) => (
        <View key={index} style={styles.listItem}>
          <Text style={[styles.stepNumber, { color: colors.text }]}>
            {index + 1}.
          </Text>
          <Text style={[styles.listText, { color: colors.text }]}>{step}</Text>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
      >
        <Text style={[styles.saveButtonText, { color: colors.text }]}>
          Save Recipe
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  listItem: {
    flexDirection: "row",
    marginBottom: 6,
  },
  bullet: {
    marginRight: 8,
    fontSize: 18,
  },
  stepNumber: {
    marginRight: 8,
    fontWeight: "bold",
  },
  listText: {
    fontSize: 16,
    flexShrink: 1,
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 24,
    alignItems: "center",
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: "600",
  },
});
