// src/screens/WalkthroughScreen.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  ImageBackground,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInUp, ZoomIn } from "react-native-reanimated";
import { COLORS } from "../constants/colors";
import { ONBOARDING_KEY, slides } from "../utils/onboarding";

const { width } = Dimensions.get("window");

/**
 * AnimatedTitle:
 * - splits `text` into characters and renders each character as an Animated.Text
 * - uses FadeInUp with staggered delay for a GIF-like reveal
 * - key prop on wrapper should change when you want to retrigger the animation
 */
function AnimatedTitle({ text }: { text: string }) {
  const letters = Array.from(text);
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
      }}
    >
      {letters.map((ch, i) => (
        <Animated.Text
          // entering runs when this Animated.Text mounts
          entering={FadeInUp.duration(320).delay(i * 28)}
          key={`${ch}-${i}`}
          style={styles.titleChar}
        >
          {ch}
        </Animated.Text>
      ))}
    </View>
  );
}

export default function WalkthroughScreen() {
  const navigation = useNavigation<any>();
  const flatRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);

  const onNext = () => {
    if (index < slides.length - 1) {
      flatRef.current?.scrollToIndex({ index: index + 1 });
    } else {
      finish();
    }
  };

  const finish = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    } catch (e) {
      console.warn("Failed saving onboarding flag", e);
    }
    navigation.replace("Home");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <FlatList
        ref={flatRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(ev) => {
          const newIndex = Math.round(ev.nativeEvent.contentOffset.x / width);
          setIndex(newIndex);
        }}
        renderItem={({ item, index: slideIndex }) => (
          <View style={[styles.slide, { width }]} key={item.id}>
            <ImageBackground
              source={item.image}
              style={styles.image}
              resizeMode="cover"
            >
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.45)", "rgba(0,0,0,0.6)"]}
                style={styles.gradient}
              />

              {/* Animated title block: key includes slideIndex so it remounts when slide changes */}
              <Animated.View
                key={`title-${slideIndex}`}
                style={styles.titleBlock}
              >
                {/* AnimatedTitle performs the letter-by-letter reveal */}
                <AnimatedTitle text={item.title} />
                <Animated.Text
                  entering={FadeInUp.duration(400).delay(240)}
                  style={styles.subtitle}
                >
                  {item.subtitle}
                </Animated.Text>
              </Animated.View>

              <View style={styles.bottomControls}>
                <View style={styles.dots}>
                  {slides.map((_, i) => (
                    <View
                      key={i}
                      style={[styles.dot, index === i && styles.activeDot]}
                    />
                  ))}
                </View>

                <TouchableOpacity style={styles.nextBtn} onPress={onNext}>
                  <Animated.Text
                    entering={ZoomIn.duration(300)}
                    style={styles.nextText}
                  >
                    {index === slides.length - 1 ? "Get Started" : "Next"}
                  </Animated.Text>
                </TouchableOpacity>
              </View>
            </ImageBackground>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  slide: { flex: 1 },
  image: { flex: 1, width: "100%", height: "100%", justifyContent: "flex-end" },
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "50%",
  },
  titleBlock: {
    position: "absolute",
    bottom: 140,
    left: 24,
    right: 24,
    alignItems: "center",
    paddingHorizontal: 10,
  },
  // single-char style for AnimatedTitle
  titleChar: {
    fontSize: 26,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "700",
    lineHeight: 34,
    textShadowColor: "rgba(0,0,0,0.45)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    color: "rgba(255,255,255,0.92)",
    textAlign: "center",
    paddingHorizontal: 12,
    fontWeight: "600",
  },
  bottomControls: {
    position: "absolute",
    bottom: 36,
    left: 24,
    right: 24,
    alignItems: "center",
  },
  dots: { flexDirection: "row", justifyContent: "center", marginBottom: 14 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 6,
  },
  activeDot: { width: 18, backgroundColor: COLORS.primary, borderRadius: 8 },
  nextBtn: {
    width: "100%",
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  nextText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
