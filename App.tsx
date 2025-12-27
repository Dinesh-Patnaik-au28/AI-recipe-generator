import React from "react";
import { ThemeProvider } from "./src/context/ThemeProvider";
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  ); // ✅ only one NavigationContainer (inside AppNavigator)
}
