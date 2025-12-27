// screens/ChooseCategoryScreen.tsx
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown, ZoomIn, ZoomOut } from "react-native-reanimated";
import ChefLoader2 from "../components/LoaderLottie2";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";
import { generateCategories } from "../services/generateCategories";

const { width } = Dimensions.get("window");

export default function ChooseCategoryScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { ingredients } = route.params;
  console.log("Ingredients received:", ingredients);
  const [categories, setCategories] = useState<string[]>(Array(6).fill(""));
  const [selected, setSelected] = useState<string | null>(null);
  const [showContinue, setShowContinue] = useState(false);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<{ [key: string]: string }>({});

  const { colors } = useTheme();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const result = await generateCategories(ingredients);
      setCategories(result);

      // 🔥 fetch images for each category once
      const newImages: { [key: string]: string } = {};
      for (const cat of result) {
        try {
          const encodedItem = encodeURIComponent(cat);
          console.log("Fetching image for:", cat, encodedItem);
          const res = await fetch(
            `https://api.unsplash.com/search/photos?query=${
              encodedItem + "food"
            }&client_id=_tfSXrfQhFQW87F7GGe3KQAxdS2SHaQn3-lsTorgNJU`
          );
          const json = await res.json();
          newImages[cat] = json.results?.[0]?.urls?.small || "";
        } catch (err) {
          console.error("Image fetch failed:", err);
        }
      }
      setImages(newImages);
      setLoading(false);
    }
    fetchData();
  }, []);

  const handleSelect = (cat: string) => {
    console.log("Selected category:", cat);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setSelected(cat);
    setShowContinue(true);
  };

  console.log("Categories:", categories, selected);

  const handleContinue = () => {
    if (!selected) return;
    navigation.navigate("Recipe", { ingredients, category: selected });
  };

  const renderCard = async ({ item }: { item: string }) => {
    const isSelected = selected === item;
    // const response = await fetch(
    //   "https://api.unsplash.com/search/photos?query=indian-curry&client_id=_tfSXrfQhFQW87F7GGe3KQAxdS2SHaQn3-lsTorgNJU"
    // );
    // const json = await response.json();
    // const photoUrl = json.results[0].urls.small; // ✅ direct link to image
    const photoUrl = images[item];

    console.log(item, "item");
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleSelect(item)}
        style={{
          width: width * 0.42,
          margin: 10,
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: "#fff",
          elevation: 6,
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 4 },
          borderWidth: isSelected ? 2 : 0,
          borderColor: isSelected ? colors.primary : "transparent",
        }}
      >
        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          {loading ? (
            // 👇 show loader only inside the card
            <View
              style={{
                height: 180,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "red",
              }}
            >
              <ChefLoader2 text="" />
            </View>
          ) : (
            <>
              <Image
                source={{
                  uri: photoUrl,
                }}
                style={{ width: "100%", height: 140 }}
              />
              <View style={{ padding: 12 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: isSelected ? colors.primary : "#111",
                    textAlign: "center",
                  }}
                >
                  {item}
                </Text>
              </View>
            </>
          )}
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.background, paddingTop: 10 }}
    >
      <Text
        style={{
          fontSize: 22,
          fontWeight: "700",
          marginTop: 40,
          marginBottom: 20,
          textAlign: "center",
          color: colors.primary,
        }}
      >
        Pick Your Cooking Style 🍳
      </Text>

      <FlatList
        data={categories}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderCard}
        numColumns={2}
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingBottom: 100,
        }}
      />

      {showContinue && (
        <Animated.View
          entering={ZoomIn.springify().damping(15)}
          exiting={ZoomOut}
          style={{
            position: "absolute",
            bottom: 40,
            alignSelf: "center",
            backgroundColor: colors.primary,
            paddingVertical: 14,
            paddingHorizontal: 40,
            borderRadius: 30,
            shadowColor: "#000",
            shadowOpacity: 0.2,
            shadowRadius: 8,
          }}
        >
          <TouchableOpacity onPress={handleContinue}>
            <Text
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              Continue →
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}
