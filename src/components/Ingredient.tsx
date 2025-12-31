import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";
import { normalizeIngredient } from "../services/ingredientNormalize";

export default function IngredientChip({
  label,
  index,
  onToggle,
  missingIngredients,
  onGetIt,
}: {
  label: string;
  index: number;
  onToggle: (label: string, checked: boolean) => void;
  missingIngredients: string[];
  onGetIt: (ingredient: string) => void;
}) {
  const [checked, setChecked] = useState(false);
  const cleanLabel = String(label ?? "")
    .replace(/\*\*/g, "")
    .trim();

  // Toggle handler — ALWAYS notify parent right away
  const toggle = () => {
    const next = !checked;
    setChecked(next);
    try {
      onToggle(cleanLabel, next);
    } catch (e) {
      // nothing — keep silent if parent not provided
    }
  };

  const { colors } = useTheme();
  const isMissing = missingIngredients.some(
    (mi) => normalizeIngredient(mi) === normalizeIngredient(cleanLabel)
  );

  const showGetAll = missingIngredients.length > 1;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 120)
        .springify()
        .damping(12)}
      style={styles.wrapper}
    >
      {/* CHIP */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={toggle}
        style={[
          styles.chip,
          checked && styles.chipSelected,
          { borderColor: colors.primary },
        ]}
      >
        <Text
          style={[styles.label, checked && styles.labelSelected]}
          numberOfLines={2}
        >
          {cleanLabel}
        </Text>

        <View style={styles.checkWrapper}>
          <Animated.View entering={FadeIn} exiting={FadeOut}>
            <View
              style={[
                styles.outerCircle,
                checked && styles.outerCircleChecked,
                { borderColor: colors.primary },
              ]}
            >
              {checked && (
                <View
                  style={[styles.innerDot, { backgroundColor: colors.primary }]}
                />
              )}
            </View>
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* GET IT TAG (below chip, aligned right) */}
      {isMissing && (
        <View style={styles.getItContainer}>
          <TouchableOpacity
            onPress={() => onGetIt(cleanLabel)}
            activeOpacity={0.8}
            style={styles.getItTag}
          >
            <Text style={styles.getItText}>Get it</Text>
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginVertical: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderWidth: 1,
    width: "100%",
    position: "relative",
  },
  chipSelected: {
    backgroundColor: "#ffe4e1",
  },
  label: {
    color: "#000",
    fontSize: 16,
    marginRight: 6,
    flex: 1,
  },
  labelSelected: {
    fontWeight: "700",
  },
  checkWrapper: {
    width: 28,
    height: 28,
    position: "absolute",
    right: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  outerCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    // borderColor: "#BDBDBD", // grey outline when unchecked
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  outerCircleChecked: {
    backgroundColor: "transparent",
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: 5, // filled dot when checked
  },

  getItContainer: {
    alignItems: "flex-end",
    paddingRight: 14, // aligns with chip padding
    marginTop: 2,
  },

  getItTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#FFE9D6",
  },

  getItText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FF7A00",
  },
});
