import { useNavigation } from "@react-navigation/native";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import RecipeCard from "../components/RecipeCard";
// import { COLORS } from "../constants/colors";
import { useTheme } from "../context/ThemeProvider";

const dummyRecipes = [
  {
    id: "1",
    title: "Chicken Biryani",
    image: "https://picsum.photos/202",
    ingredients: ["Chicken", "Rice", "Spices"],
    steps: ["Cook rice", "Cook chicken", "Mix together"],
  },
  {
    id: "2",
    title: "Veg Pulao",
    image: "https://picsum.photos/203",
    ingredients: ["Vegetables", "Rice", "Spices"],
    steps: ["Cook rice", "Cook vegetables", "Mix together"],
  },
  {
    id: "3",
    title: "Mango Smoothie",
    image: "https://picsum.photos/204",
    ingredients: ["Mango", "Milk", "Honey"],
    steps: ["Blend mango", "Add milk & honey", "Serve chilled"],
  },
];

const ExploreRecipes = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View>
        <Text style={[styles.headerText, { color: colors.primary }]}>
          Explore Recipes
        </Text>
      </View>
      <FlatList
        data={dummyRecipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecipeCard
            title={item.title}
            image={item.image}
            onPress={
              () => navigation.navigate("Recipe", { recipeData: item }) // pass the whole object
            }
          />
        )}
      />
    </View>
  );
};

export default ExploreRecipes;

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
    marginTop: 24,
  },
  iconsView: {
    display: "flex",
    flexDirection: "row",
    gap: 15,
  },
});
