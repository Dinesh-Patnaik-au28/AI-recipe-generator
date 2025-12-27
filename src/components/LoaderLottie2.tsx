import LottieView from "lottie-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";

export default function ChefLoader2({ text }: { text?: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <LottieView
          source={require("../../assets/animations/Food Carousel.json")}
          autoPlay
          loop
          style={styles.lottie}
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
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
  },
  lottie: {
    width: 100,
    height: 100,
  },
  text: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
