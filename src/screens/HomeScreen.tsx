// src/screens/HomeScreen.tsx
import { Feather } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ChefLoader from "../components/LoaderLottie";
import { useTheme } from "../context/ThemeProvider"; // <-- theme hook
import { analyzeImageWithGemini } from "../services/analyzeImageWithGemini";
import { generateCategories } from "../services/generateCategories";
import { voiceToText } from "../services/voiceToText";
import { useSavedRecipesStore } from "../store/useSavedRecipesStore";
import { useVoiceInput } from "../store/useVoiceInput";

export default function HomeScreen() {
  const loadSavedRecipes = useSavedRecipesStore(
    (state) => state.loadSavedRecipes
  );

  useEffect(() => {
    loadSavedRecipes();
  }, []);

  const navigation = useNavigation<any>();
  const { height } = Dimensions.get("window");
  const [itemText, setItemText] = useState(""); // text input state
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // theme
  const { colors } = useTheme();

  const handleAddItem = () => {
    if (itemText.trim() !== "") {
      setItems([...items, itemText.trim()]);
      setItemText(""); // clear input
    }
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        alert("Camera permission is required!");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.7,
      });

      if (!result.canceled) {
        await handleImageResult(result.assets[0].uri);
      }
    } catch (err) {
      console.warn("Camera error:", err);
    }
  };

  const { isRecording, startRecording, stopRecording } = useVoiceInput();

  const handleMicPress = async () => {
    if (!isRecording) {
      await startRecording();
    } else {
      const uri = await stopRecording();
      if (!uri) return;

      setLoading(true);
      try {
        const text = await voiceToText(uri);
        console.log("🗣️ Gemini voice text:", text);

        const detected = text
          .split(",")
          .map((i) => i.trim())
          .filter(Boolean);

        setItems((prev) => [...new Set([...prev, ...detected])]);
      } catch (e) {
        alert("Voice recognition failed");
      } finally {
        setLoading(false);
      }
    }
  };

  const openGallery = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert("Gallery permission is required!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        quality: 0.7,
      });

      if (!result.canceled) {
        await handleImageResult(result.assets[0].uri);
      }
    } catch (err) {
      console.warn("Gallery error:", err);
    }
  };

  const handleImageResult = async (uri: string) => {
    try {
      setLoading(true);

      const detected = await analyzeImageWithGemini(uri);

      if (!detected || detected.length === 0) {
        alert("No ingredients detected. Try another image.");
        return;
      }

      setItems((prev) => {
        const merged = [...prev];
        detected.forEach((ing) => {
          if (!merged.includes(ing)) merged.push(ing);
        });
        return merged;
      });
    } catch (e) {
      console.warn("Gemini image error:", e);
      alert("Failed to analyze image.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageOption = () => {
    Alert.alert(
      "Add Ingredients",
      "Choose an option",
      [
        { text: "Camera", onPress: () => openCamera() },
        { text: "Gallery", onPress: () => openGallery() },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  const handleGenerateCategory = async () => {
    if (items.length === 0) {
      alert("Please add some ingredients first!");
      return;
    }

    try {
      setLoading(true);

      // 1. Call categories service with ingredients
      const categories = await generateCategories(items);

      console.log("Generated categories:", categories);

      // 2. Navigate to category selection screen (pass ingredients + categories)
      navigation.navigate("ChooseRecipe", { ingredients: items, categories });

      setLoading(false);
    } catch (error) {
      console.error("Error generating categories:", error);
      setLoading(false);
      alert("Failed to generate categories. Try again later.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerText, { color: colors.primary }]}>
            Generate Recipes
          </Text>
        </View>
        <View style={styles.iconsView}>
          <TouchableOpacity onPress={() => navigation.navigate("SavedRecipes")}>
            <AntDesign name="heart" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("ExploreRecipes")}
          >
            <MaterialIcons name="explore" size={27} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          styles.inputField,
          { marginTop: height * 0.1, borderColor: colors.primary },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Add Items..."
          placeholderTextColor={colors.muted}
          value={itemText}
          onChangeText={setItemText}
        />
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleAddItem}
        >
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.micBtn, { backgroundColor: colors.primary }]}
          onPress={handleMicPress}
        >
          <Feather
            name={isRecording ? "mic" : "mic-off"}
            size={24}
            color={"#fff"}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleImageOption}
        >
          <Feather name="camera" size={24} color={"#fff"} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.chipsContainer}
      >
        <View style={styles.chipsWrapper}>
          {items.map((item, index) => (
            <View
              key={index}
              style={[styles.chip, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.chipText, { color: colors.text }]}>
                {item}
              </Text>
              <TouchableOpacity onPress={() => handleRemoveItem(index)}>
                <Text style={[styles.chipRemove, { color: colors.primary }]}>
                  ×
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
        onPress={handleGenerateCategory}
        disabled={loading}
      >
        <Text style={styles.saveText}>Generate Recipes</Text>
      </TouchableOpacity>

      {loading && <ChefLoader text="👨‍🍳 AI Chef is preparing your recipe..." />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 24,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
  },
  micBtn: {
    width: 45,
    justifyContent: "center",
    alignItems: "center",
  },

  iconsView: {
    display: "flex",
    flexDirection: "row",
    gap: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  inputField: {
    flexDirection: "row",
    width: "100%",
    borderWidth: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  input: {
    flex: 1,
    paddingHorizontal: 10,
    height: 45,
  },
  addButton: {
    width: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  saveButton: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    margin: 15,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  saveText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: "transparent",
  },
  chipsContainer: {
    marginVertical: 15,
  },
  chipText: { marginRight: 6 },
  chipRemove: { fontWeight: "bold" },
  chipsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
