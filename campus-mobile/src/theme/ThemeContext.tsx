import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

import { PaletteName, palettes, ThemeName, ThemePalette } from "../constants/theme";

type ThemeContextValue = {
  themeName: ThemeName;
  paletteName: PaletteName;
  colors: ThemePalette;
  setThemeName: (themeName: ThemeName) => void;
  setPaletteName: (paletteName: PaletteName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "campus-theme";
const PALETTE_KEY = "campus-palette";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeNameState] = useState<ThemeName>(() => {
    // Web preview deep link: ?theme=chiaro
    if (typeof window !== "undefined") {
      const wanted = new URLSearchParams(window.location.search).get("theme");
      if (wanted === "scuro" || wanted === "chiaro") return wanted;
    }
    return "scuro";
  });

  const [paletteName, setPaletteNameState] = useState<PaletteName>(() => {
    // Web preview deep link: ?palette=vino (default Ardesia)
    if (typeof window !== "undefined") {
      const wanted = new URLSearchParams(window.location.search).get("palette");
      if (wanted === "ardesia" || wanted === "vino") return wanted;
    }
    return "ardesia";
  });

  useEffect(() => {
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    if (!params?.has("theme")) {
      AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
        if (saved === "scuro" || saved === "chiaro") {
          setThemeNameState(saved);
        }
      });
    }
    if (!params?.has("palette")) {
      AsyncStorage.getItem(PALETTE_KEY).then((saved) => {
        if (saved === "ardesia" || saved === "vino") {
          setPaletteNameState(saved);
        }
      });
    }
  }, []);

  const setThemeName = (nextTheme: ThemeName) => {
    setThemeNameState(nextTheme);
    void AsyncStorage.setItem(STORAGE_KEY, nextTheme);
  };

  const setPaletteName = (nextPalette: PaletteName) => {
    setPaletteNameState(nextPalette);
    void AsyncStorage.setItem(PALETTE_KEY, nextPalette);
  };

  return (
    <ThemeContext.Provider
      value={{
        themeName,
        paletteName,
        colors: palettes[paletteName][themeName],
        setThemeName,
        setPaletteName,
      }}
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
