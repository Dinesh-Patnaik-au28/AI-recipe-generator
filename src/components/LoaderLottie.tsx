import LottieView from "lottie-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";

export default function ChefLoader({ text }: { text?: string }) {
  const { colors, isDark } = useTheme();

  // choose animation based on current theme:
  const animationSource = isDark
    ? require("../../assets/animations/Food prep.json")
    : require("../../assets/animations/3D Chef Dancing.json");

  return (
    <View style={styles.overlay}>
      <View style={[styles.card, { backgroundColor: colors.background }]}>
        <LottieView
          source={animationSource}
          autoPlay
          loop
          style={[styles.lottie, { backgroundColor: "transparent" }]}
          resizeMode="cover"
        />
        {text && (
          <Text style={[styles.text, { color: colors.primary }]}>{text}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  card: {
    width: "100%",
    minHeight: 220,
    padding: 16,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
  },
  lottie: {
    width: 250,
    height: 250,
    backgroundColor: "red",
  },
  text: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
