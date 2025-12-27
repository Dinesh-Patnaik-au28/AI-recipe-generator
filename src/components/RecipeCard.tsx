import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity } from "react-native";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";

type RecipeCardProps = {
  title: string;
  image: string;
  onPress?: () => void;
};

export default function RecipeCard({ title, image, onPress }: RecipeCardProps) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      onPress={onPress}
    >
      <Image source={{ uri: image }} style={styles.image} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 160,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    padding: 12,
  },
});
