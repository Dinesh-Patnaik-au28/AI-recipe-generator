import React from "react";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";

export default function Loader({ text }: { text?: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color={colors.primary} />
      {text && (
        <Text style={[styles.text, { color: colors.text }]}>{text}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  text: {
    marginTop: 12,
    fontSize: 16,
  },
});
