import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity } from "react-native";
import { useTheme } from "../context/ThemeProvider";

function AnimatedChip({
  text,
  onRemove,
}: {
  text: string;
  onRemove: () => void;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { colors } = useTheme();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.chip,
        { opacity: fadeAnim, backgroundColor: colors.secondary },
      ]}
    >
      <Text style={[styles.chipText, { color: colors.text }]}>{text}</Text>
      <TouchableOpacity onPress={onRemove}>
        <Text style={[styles.chipRemove, { color: colors.text }]}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    alignItems: "center",
  },
  chipText: {
    marginRight: 6,
  },
  chipRemove: {
    fontWeight: "bold",
  },
});

export default AnimatedChip;
