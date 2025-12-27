import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import ChooseCategoryScreen from "../screens/ChooseCategoryScreen";
import ExploreRecipes from "../screens/ExploreRecipes";
import HomeScreen from "../screens/HomeScreen";
import RecipeScreen from "../screens/RecipeScreen";
import SavedRecipesScreen from "../screens/SavedRecipesScreen";
import SplashScreen from "../screens/SplashScreen";
import WalkthroughScreen from "../screens/WalkthroughScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName="Splash"
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Walkthrough" component={WalkthroughScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Recipe" component={RecipeScreen} />
        <Stack.Screen name="SavedRecipes" component={SavedRecipesScreen} />
        <Stack.Screen name="ExploreRecipes" component={ExploreRecipes} />
        <Stack.Screen name="ChooseRecipe" component={ChooseCategoryScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
