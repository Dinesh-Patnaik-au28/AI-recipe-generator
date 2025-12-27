// src/theme/ThemeProvider.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { light, dark } from "../constants/colors";

type ThemeType = typeof light;

const ThemeContext = createContext({
  colors: light as ThemeType,
  isDark: false,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemScheme = useColorScheme(); // "light" | "dark" | null
  const [colors, setColors] = useState<ThemeType>(
    systemScheme === "dark" ? dark : light
  );

  useEffect(() => {
    if (systemScheme === "dark") setColors(dark);
    else setColors(light);
  }, [systemScheme]);

  return (
    <ThemeContext.Provider value={{ colors, isDark: systemScheme === "dark" }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
