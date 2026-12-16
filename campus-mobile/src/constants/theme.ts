export type ThemeName = "scuro" | "chiaro";

export type ThemePalette = {
  background: string;
  card: string;
  border: string;
  activeRow: string;
  text: string;
  secondary: string;
  futureBorder: string;
  green: string;
  chip: string;
  chipText: string;
  assembly: string;
  assemblyText: string;
  grid: string;
  materia: {
    informatica: string;
    matematica: string;
    sistemi: string;
    inglese: string;
  };
  highlighter: string;
};

export const palettes: Record<ThemeName, ThemePalette> = {
  scuro: {
    background: "#0E0D0C",
    card: "#1A1816",
    border: "#2E2B27",
    activeRow: "#25211C",
    text: "#F2EEE6",
    secondary: "#9A958B",
    futureBorder: "#4A453F",
    green: "#7FC29B",
    chip: "#EAD58A",
    chipText: "#14120F",
    assembly: "#25211C",
    assemblyText: "#F2EEE6",
    grid: "rgba(255,255,255,0.04)",
    materia: {
      informatica: "#7FA6D9",
      matematica: "#D9B74A",
      sistemi: "#7DB67A",
      inglese: "#D98B8B",
    },
    highlighter: "rgba(217,139,139,0.58)",
  },
  chiaro: {
    background: "#F4EFE4",
    card: "#FFFDF8",
    border: "#DDD4C0",
    activeRow: "#F7F0DD",
    text: "#1F2A44",
    secondary: "#5E6679",
    futureBorder: "#B8B0A0",
    green: "#2E7D4F",
    chip: "#F2E3A6",
    chipText: "#1F2A44",
    assembly: "#1F2A44",
    assemblyText: "#FFFDF8",
    grid: "rgba(31,42,68,0.07)",
    materia: {
      informatica: "#9DBDEB",
      matematica: "#EBCB5E",
      sistemi: "#8FC98A",
      inglese: "#EFA3A3",
    },
    highlighter: "rgba(239,163,163,0.68)",
  },
};
