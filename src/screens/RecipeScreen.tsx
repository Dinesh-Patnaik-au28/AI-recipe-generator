// src/screens/RecipeScreen.tsx
import { AntDesign } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import IngredientChip from "../components/Ingredient";
import ChefLoader from "../components/LoaderLottie";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";
import { getRecipeImage } from "../services/fetchRecipeImage";
import { generateRecipe } from "../services/generateRecipe";
import { parseRecipe } from "../services/RawRecipe";
import { useSavedRecipesStore } from "../store/useSavedRecipesStore";
import { findMissingIngredients } from "../services/ingredientDiff";
import { openGrocery } from "../services/openGrocery";
import { GroceryApps } from "../services/groceryLinks";

const { width } = Dimensions.get("window");
const HERO_HEIGHT = 300;

export default function RecipeScreen({ route }: any) {
  // route.params may contain:
  // - recipeData (saved object) OR
  // - ingredients + category (to generate)
  const {
    recipeData: savedRecipeFromParams,
    ingredients,
    category,
  } = route.params || {};

  const addRecipe = useSavedRecipesStore((s) => s.addRecipe);
  const removeRecipe = useSavedRecipesStore((s) => s.removeRecipe);
  const savedRecipes = useSavedRecipesStore((s) => s.savedRecipes);
  const loadSavedRecipes = useSavedRecipesStore((s) => s.loadSavedRecipes);

  const [recipeData, setRecipeData] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [imageLoading, setImageLoading] = useState<boolean>(false);

  // ingredient / step state (UI flow)
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  // saved state local
  const [isSavedLocal, setIsSavedLocal] = useState<boolean>(false);

  // scroll end detection (same as earlier)
  const [contentHeight, setContentHeight] = useState(0);
  const [layoutHeight, setLayoutHeight] = useState(0);
  const scrolledToEndRef = useRef(false);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (ev) => {
      scrollY.value = ev.contentOffset.y;
      runOnJS(checkIfReachedEnd)(ev.contentOffset.y);
    },
  });

  function checkIfReachedEnd(offsetY: number) {
    if (contentHeight <= 0 || layoutHeight <= 0) return;
    const threshold = 30;
    const reached = offsetY + layoutHeight >= contentHeight - threshold;
    if (reached && !scrolledToEndRef.current) {
      scrolledToEndRef.current = true;
      setScrolledToEnd(true);
    } else if (!reached && scrolledToEndRef.current) {
      scrolledToEndRef.current = false;
      setScrolledToEnd(false);
    }
  }

  // reanimated styles (kept same)
  const imageStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [-200, 0, 200],
      [1.25, 1, 0.95],
      "clamp"
    );
    const translateY = interpolate(scrollY.value, [0, 200], [0, -40], "clamp");
    return { transform: [{ translateY }, { scale }] };
  });

  const titleStyle = useAnimatedStyle(() => {
    const ty = interpolate(scrollY.value, [0, 120], [40, -40], "clamp");
    const op = interpolate(scrollY.value, [0, 60], [1, 0], "clamp");
    const scale = interpolate(scrollY.value, [0, 120], [1.05, 0.95], "clamp");
    const bgOpacity = interpolate(scrollY.value, [0, 100], [0.5, 0.8], "clamp");
    return {
      transform: [{ translateY: withSpring(ty) }, { scale }],
      opacity: withTiming(op),
      backgroundColor: `rgba(0,0,0,${bgOpacity})`,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 8,
    };
  });

  useEffect(() => {
    // ensure saved list loaded so we can compare saved status
    loadSavedRecipes().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // If route provided a full saved recipe object -> use it directly (no API)
    if (savedRecipeFromParams && typeof savedRecipeFromParams === "object") {
      setRecipeData(savedRecipeFromParams);
      setImageUrl(savedRecipeFromParams.image ?? null);
      // detect saved status from store
      const saved = savedRecipes.some((r) => r.id === savedRecipeFromParams.id);
      setIsSavedLocal(saved);
      setLoading(false);
      return;
    }

    // otherwise, we must have `ingredients` to generate a recipe
    let cancelled = false;
    async function loadGeneratedRecipe() {
      try {
        setLoading(true);
        const raw = await generateRecipe(ingredients, category);
        const parsed = parseRecipe(raw);
        const url = await getRecipeImage(parsed, {
          unsplashKey: process.env.EXPO_PUBLIC_UNSPLASH_KEY!,
          pexelsKey: process.env.EXPO_PUBLIC_PEXELS_KEY!,
        });

        if (!cancelled) {
          setRecipeData(parsed);
          setImageUrl(url);
          // check persisted saved status
          const saved = savedRecipes.some((r) => r.id === parsed.id);
          setIsSavedLocal(saved);
        }
      } catch (err) {
        console.warn("Recipe load failed", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadGeneratedRecipe();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedRecipeFromParams, ingredients, category]);

  // toggle ingredient
  const handleToggleIngredient = (label: string, checked: boolean) => {
    setSelectedIngredients((prev) =>
      checked ? [...prev, label] : prev.filter((i) => i !== label)
    );
  };

  // steps toggle
  const handleToggleStep = (index: number, done: boolean) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (done) next.add(index);
      else next.delete(index);
      return next;
    });
  };

  const allIngredientsSelected =
    recipeData?.ingredients &&
    selectedIngredients.length === recipeData.ingredients.length;
  const allStepsCompleted =
    recipeData?.steps && completedSteps.size === recipeData.steps.length;

  // show save when ingredients selected AND (scrolled to end OR steps complete)
  const showSaveButton =
    allIngredientsSelected && (scrolledToEnd || allStepsCompleted);

  // persist (no navigation)
  const handleSave = () => {
    if (!recipeData) return;
    if (isSavedLocal) {
      removeRecipe(recipeData.id);
      setIsSavedLocal(false);
    } else {
      addRecipe(recipeData);
      setIsSavedLocal(true);
    }
    // small UX: you can show toast here if you want
  };
  const { colors } = useTheme();

  const missingIngredients = useMemo(
    () =>
      findMissingIngredients(ingredients ?? [], recipeData?.ingredients ?? []),
    [ingredients, recipeData?.ingredients]
  );

  const openGrocerySelector = (ingredient: string) => {
    Alert.alert("Order from", `Get ${ingredient} from`, [
      {
        text: "Blinkit",
        onPress: () =>
          openGrocery(
            GroceryApps.blinkit.app(),
            GroceryApps.blinkit.web(ingredient),
            true
          ),
      },
      {
        text: "Zepto",
        onPress: () =>
          openGrocery(
            GroceryApps.zepto.app(ingredient),
            GroceryApps.zepto.web(ingredient)
          ),
      },
      {
        text: "Instamart",
        onPress: () =>
          openGrocery(
            GroceryApps.instamart.app(ingredient),
            GroceryApps.instamart.web(ingredient)
          ),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  if (loading || !recipeData) {
    return (
      <View style={[styles.loaderWrap, { backgroundColor: colors.background }]}>
        <ChefLoader text="👨‍🍳 AI Chef is preparing your recipe..." />
      </View>
    );
  }

  const cleanTitle = String(recipeData.title ?? "Recipe").replace(/\*\*/g, "");

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        onContentSizeChange={(_, h) => setContentHeight(h)}
        onLayout={(e: LayoutChangeEvent) =>
          setLayoutHeight(e.nativeEvent.layout.height)
        }
      >
        <View
          style={{
            height: HERO_HEIGHT,
            width,
          }}
        >
          <Animated.Image
            source={{
              uri:
                imageUrl ??
                "https://via.placeholder.com/1200x800?text=Loading+Recipe+Image",
            }}
            style={[styles.heroImage, imageStyle]}
            onLoadStart={() => setImageLoading(true)}
            onLoadEnd={() => setImageLoading(false)}
          />
          <LinearGradient
            colors={["rgba(0,0,0,0.2)", "transparent"]}
            style={styles.gradient}
          />
          <Animated.View style={[styles.titleWrap, titleStyle]}>
            <Text style={[styles.title, { color: colors.primary }]}>
              {cleanTitle}
            </Text>
          </Animated.View>
          {imageLoading && (
            <View style={styles.imageLoader}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          )}
        </View>

        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
          }}
        >
          <Text style={[styles.sectionHeader, { color: colors.text }]}>
            Ingredients
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              width: "100%",
            }}
          >
            {recipeData.ingredients?.map((ing: string, i: number) => (
              <IngredientChip
                key={i}
                label={ing}
                index={i}
                onToggle={handleToggleIngredient}
                missingIngredients={missingIngredients}
                onGetIt={() => openGrocerySelector(ing)}
              />
            ))}
          </View>

          {allIngredientsSelected && (
            <>
              <Text style={[styles.sectionHeader, { color: colors.text }]}>
                Steps
              </Text>
              {recipeData.steps?.map((step: string, i: number) => {
                const clean = String(step ?? "")
                  .replace(/\*\*/g, "")
                  .trim();
                const done = completedSteps.has(i);
                return (
                  <View
                    key={i}
                    style={{
                      marginVertical: 6,
                      backgroundColor: "#fff",
                      borderRadius: 12,
                      padding: 10,
                      elevation: 1,
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => handleToggleStep(i, !done)}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 12,
                        borderWidth: 2,
                        borderColor: done ? colors.primary : "#BDBDBD",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {done && (
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: colors.primary,
                          }}
                        />
                      )}
                    </TouchableOpacity>

                    <Text
                      style={{
                        marginLeft: 10,
                        fontSize: 16,
                        color: done ? "#8b8b8b" : "#111",
                        textDecorationLine: done ? "line-through" : "none",
                        flexShrink: 1,
                      }}
                    >
                      {i + 1}. {clean}
                    </Text>
                  </View>
                );
              })}
            </>
          )}
        </View>
      </Animated.ScrollView>

      {showSaveButton ? (
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <AntDesign
            name={isSavedLocal ? "heart" : "heart"}
            size={18}
            color="#fff"
          />
          <Text style={[styles.saveText, { marginLeft: 8 }]}>
            {isSavedLocal ? "Remove Recipe" : "Save Recipe"}
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={[
            styles.saveButton,
            { opacity: 0.92, backgroundColor: colors.primary },
          ]}
        >
          <Text style={styles.saveText}>
            {!allIngredientsSelected
              ? "Select all ingredients to view steps"
              : "Scroll to the end of steps to enable Save"}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loaderWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 16,
  },
  saveButton: {
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    margin: 16,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  heroImage: {
    position: "absolute",
    width: "100%",
    height: HERO_HEIGHT,
    resizeMode: "cover",
  },
  gradient: { position: "absolute", width: "100%", height: HERO_HEIGHT },
  titleWrap: { position: "absolute", bottom: 24, left: 20, right: 20 },
  imageLoader: {
    position: "absolute",
    width: "100%",
    height: HERO_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
});
