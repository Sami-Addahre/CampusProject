import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

import { palettes, ThemeName, ThemePalette } from "../constants/theme";

type ThemeContextValue = {
  themeName: ThemeName;
  colors: ThemePalette;
  setThemeName: (themeName: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "campus-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeNameState] = useState<ThemeName>("scuro");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === "scuro" || saved === "chiaro") {
        setThemeNameState(saved);
      }
    });
  }, []);

  const setThemeName = (nextTheme: ThemeName) => {
    setThemeNameState(nextTheme);
    void AsyncStorage.setItem(STORAGE_KEY, nextTheme);
  };

  return (
    <ThemeContext.Provider
      value={{ themeName, colors: palettes[themeName], setThemeName }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme deve essere usato dentro ThemeProvider");
  return value;
}
