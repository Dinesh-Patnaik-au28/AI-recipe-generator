// src/screens/SplashScreen.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StackActions, useNavigation } from "@react-navigation/native";
import LottieView from "lottie-react-native";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeProvider";
import { ONBOARDING_KEY } from "../utils/onboarding";

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();

  // choose animation based on current theme:
  const animationSource = isDark
    ? require("../../assets/animations/Food prep.json")
    : require("../../assets/animations/3D Chef Dancing.json");

  useEffect(() => {
    let mounted = true;
    async function decide() {
      try {
        // small delay for the animation feel
        await new Promise((r) => setTimeout(r, 1400));

        const seen = await AsyncStorage.getItem(ONBOARDING_KEY);
        if (!mounted) return;

        if (seen === "true") {
          // already saw onboarding -> go to Home
          navigation.dispatch(StackActions.replace("Home"));
        } else {
          // first time -> go to Walkthrough
          navigation.dispatch(StackActions.replace("Walkthrough"));
        }
      } catch (e) {
        console.warn("Splash decide error", e);
        navigation.dispatch(StackActions.replace("Home"));
      }
    }
    decide();
    return () => {
      mounted = false;
    };
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: "#fff" }]}>
      {/* Lottie is optional. If you don't have Lottie json, comment it out and show logo only */}
      <LottieView
        source={animationSource}
        autoPlay
        loop
        style={[{ backgroundColor: "transparent", height: 250, width: 250 }]}
        resizeMode="cover"
      />
      {/* <Image
        source={require("../../assets/images/icon.png")}
        style={styles.logo}
        resizeMode="contain"
      /> */}
      <Text style={[styles.tag, { color: colors.primary }]}>
        AI Recipe Generator
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 130,
    height: 130,
    marginTop: -20,
  },
  tag: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
  },
});
