export type ThemeName = "scuro" | "chiaro";
export type PaletteName = "ardesia" | "vino";

/** Shared 4/8pt rhythm: every screen spacing below derives from this scale. */
export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, section: 32 } as const;

export type SubjectKey =
  | "informatica"
  | "matematica"
  | "sistemi"
  | "inglese"
  | "italiano"
  | "storia";

export type ThemePalette = {
  background: string;
  card: string;
  border: string;
  activeRow: string;
  text: string;
  secondary: string;
  futureBorder: string;
  /** Stato attivo / consegnato / sbloccato (nome storico: non è più verde). */
  green: string;
  /** Accento della palette, usato con misura (punti, vincite, stati attivi). */
  accent: string;
  chip: string;
  chipText: string;
  assembly: string;
  assemblyText: string;
  grid: string;
  glass: string;
  glassStrong: string;
  glassBorder: string;
  glassHighlight: string;
  /** Tinta del Liquid Glass nativo: trasparente, chiarissima. */
  glassTint: string;
  /** Gradiente tonale del fondo (alto -> centro -> basso). */
  bgGradient: [string, string, string];
  /** Alone morbido in alto, per profondità e rifrazione del vetro. */
  glow: string;
  /** Barra sotto: vetro più scuro e profondo, stacca dal fondo. */
  tabGlass: string;
  tabGradient: [string, string];
  tabBorder: string;
  tabText: string;
  tabMuted: string;
  tabThumb: string;
  /** Pulsanti primari: gradiente professionale chiaro -> profondo. */
  primaryGradient: [string, string];
  /** Hero: velatura a gradiente sopra il vetro chiarissimo. */
  heroGradient: [string, string];
  blobs: [string, string, string];
  marginLine: string;
  materia: Record<SubjectKey, string>;
  highlighter: string;
  /** Ruota: 8 settori nell'ordine di WHEEL_SEGMENTS (0,5,10,0,20,Ritenta,50,JACKPOT). */
  wheelSegments: string[];
  wheelLabels: string[];
  wheelRing: string;
  wheelBulb: string;
  wheelBulbOff: string;
  wheelPointer: string;
  wheelPointerDot: string;
  wheelHub: string;
};

/**
 * Due versioni complete, matte e opache, Liquid Glass sopra.
 *
 * ARDESIA (blu-grigio profondo):
 *   #06141B fondo · #11212D · #253745 · #4A5C6A · #9BA8AB · #CCD0CF chiaro
 * VINO (dark premium):
 *   scuro: #2A0E22 fondo prugna · #4E1B38 card · #642444 Wine ·
 *   #9C3A66 accento luminoso · #D8AEC4 malva · #F7EDF3 testo
 *   (palette originale Sami: #44142C Plum · #E4E4EC Mist · #FFFFFF)
 *
 * I toni intermedi sono derivati mescolando i colori della palette,
 * mai colori estranei. Ogni palette ha scuro (principale) e chiaro.
 */
export const palettes: Record<PaletteName, Record<ThemeName, ThemePalette>> = {
  ardesia: {
    scuro: {
      background: "#06141B",
      card: "#11212D",
      border: "#253745",
      activeRow: "rgba(155,168,171,0.09)",
      text: "#CCD0CF",
      secondary: "#9BA8AB",
      futureBorder: "#4A5C6A",
      green: "#CCD0CF",
      accent: "#9BA8AB",
      chip: "#CCD0CF",
      chipText: "#06141B",
      assembly: "#11212D",
      assemblyText: "#CCD0CF",
      grid: "rgba(204,208,207,0.05)",
      glass: "rgba(204,220,224,0.06)",
      glassStrong: "rgba(220,232,235,0.11)",
      glassBorder: "rgba(204,208,207,0.22)",
      glassHighlight: "rgba(255,255,255,0.35)",
      glassTint: "rgba(190,214,222,0.18)",
      bgGradient: ["#0B2231", "#06141B", "#03090F"],
      glow: "rgba(74,92,106,0.38)",
      tabGlass: "rgba(3,10,16,0.80)",
      tabGradient: ["rgba(17,33,45,0.76)", "rgba(2,8,13,0.88)"],
      tabBorder: "rgba(204,208,207,0.18)",
      tabText: "#EEF0EF",
      tabMuted: "#A8B3B2",
      tabThumb: "rgba(204,220,224,0.16)",
      primaryGradient: ["#E8ECEB", "#AEB8B7"],
      heroGradient: ["rgba(74,92,106,0.40)", "rgba(17,33,45,0.10)"],
      blobs: ["rgba(74,92,106,0.20)", "rgba(74,92,106,0.10)", "rgba(74,92,106,0.06)"],
      marginLine: "rgba(155,168,171,0.20)",
      materia: {
        informatica: "#CCD0CF",
        matematica: "#9BA8AB",
        sistemi: "#7E8F94",
        inglese: "#B4BCBB",
        italiano: "#86979B",
        storia: "#A8B3B2",
      },
      highlighter: "rgba(155,168,171,0.30)",
      wheelSegments: ["#06141B", "#9BA8AB", "#4A5C6A", "#06141B", "#7E8F94", "#253745", "#B4BCBB", "#CCD0CF"],
      wheelLabels: ["#CCD0CF", "#06141B", "#EEF0EF", "#CCD0CF", "#06141B", "#CCD0CF", "#06141B", "#06141B"],
      wheelRing: "#11212D",
      wheelBulb: "#CCD0CF",
      wheelBulbOff: "rgba(155,168,171,0.28)",
      wheelPointer: "#CCD0CF",
      wheelPointerDot: "#06141B",
      wheelHub: "rgba(6,20,27,0.92)",
    },
    chiaro: {
      background: "#DDE1E0",
      card: "#EEF0EF",
      border: "#B9C0BE",
      activeRow: "rgba(37,55,69,0.07)",
      text: "#06141B",
      secondary: "#3D4F5B",
      futureBorder: "#9BA8AB",
      green: "#253745",
      accent: "#253745",
      chip: "#11212D",
      chipText: "#CCD0CF",
      assembly: "#11212D",
      assemblyText: "#CCD0CF",
      grid: "rgba(6,20,27,0.05)",
      glass: "rgba(255,255,255,0.36)",
      glassStrong: "rgba(255,255,255,0.55)",
      glassBorder: "rgba(37,55,69,0.14)",
      glassHighlight: "rgba(238,240,239,0.90)",
      glassTint: "rgba(255,255,255,0.35)",
      bgGradient: ["#EEF0EF", "#DDE1E0", "#C4CECB"],
      glow: "rgba(155,168,171,0.40)",
      tabGlass: "rgba(17,33,45,0.90)",
      tabGradient: ["rgba(37,55,69,0.88)", "rgba(8,22,32,0.94)"],
      tabBorder: "rgba(255,255,255,0.20)",
      tabText: "#EEF0EF",
      tabMuted: "#B4BCBB",
      tabThumb: "rgba(255,255,255,0.16)",
      primaryGradient: ["#3A4E5C", "#11212D"],
      heroGradient: ["rgba(255,255,255,0.55)", "rgba(155,168,171,0.20)"],
      blobs: ["rgba(74,92,106,0.12)", "rgba(74,92,106,0.07)", "rgba(74,92,106,0.04)"],
      marginLine: "rgba(37,55,69,0.18)",
      materia: {
        informatica: "#11212D",
        matematica: "#253745",
        sistemi: "#4A5C6A",
        inglese: "#1B303E",
        italiano: "#3A4E5C",
        storia: "#2E4351",
      },
      highlighter: "rgba(74,92,106,0.22)",
      wheelSegments: ["#06141B", "#9BA8AB", "#4A5C6A", "#06141B", "#7E8F94", "#253745", "#B4BCBB", "#CCD0CF"],
      wheelLabels: ["#CCD0CF", "#06141B", "#EEF0EF", "#CCD0CF", "#06141B", "#CCD0CF", "#06141B", "#06141B"],
      wheelRing: "#CCD0CF",
      wheelBulb: "#253745",
      wheelBulbOff: "rgba(37,55,69,0.22)",
      wheelPointer: "#11212D",
      wheelPointerDot: "#CCD0CF",
      wheelHub: "rgba(238,240,239,0.92)",
    },
  },
  vino: {
    scuro: {
      // Prugna/vino profondo ma chiaramente colorato: tre livelli
      // distinguibili (fondo -> card -> attivo), niente quasi-nero.
      background: "#2A0E22",
      card: "#4E1B38",
      border: "#7A3555",
      activeRow: "rgba(156,58,102,0.34)",
      text: "#F7EDF3",
      secondary: "#D8AEC4",
      futureBorder: "#A85D80",
      green: "#F0C9DA",
      accent: "#9C3A66",
      chip: "#7A2E52",
      chipText: "#FFFFFF",
      assembly: "#642444",
      assemblyText: "#FFFFFF",
      grid: "rgba(240,201,218,0.06)",
      glass: "rgba(255,235,244,0.06)",
      glassStrong: "rgba(255,240,246,0.11)",
      glassBorder: "rgba(240,201,218,0.30)",
      glassHighlight: "rgba(255,244,248,0.45)",
      glassTint: "rgba(255,214,231,0.16)",
      bgGradient: ["#3D1430", "#2A0E22", "#170612"],
      glow: "rgba(156,58,102,0.45)",
      tabGlass: "rgba(22,5,17,0.82)",
      tabGradient: ["rgba(58,18,44,0.78)", "rgba(18,4,14,0.88)"],
      tabBorder: "rgba(240,201,218,0.24)",
      tabText: "#FFF5F9",
      tabMuted: "#D8AEC4",
      tabThumb: "rgba(255,235,244,0.18)",
      primaryGradient: ["#B44A7C", "#5C1F3F"],
      heroGradient: ["rgba(156,58,102,0.44)", "rgba(68,20,44,0.12)"],
      blobs: ["rgba(156,58,102,0.30)", "rgba(100,36,68,0.22)", "rgba(100,36,68,0.12)"],
      marginLine: "rgba(216,174,196,0.28)",
      materia: {
        informatica: "#F3E6EE",
        matematica: "#D8AEC4",
        sistemi: "#E8A9C6",
        inglese: "#E4D3DF",
        italiano: "#CFA0B8",
        storia: "#F0C9DA",
      },
      highlighter: "rgba(156,58,102,0.50)",
      wheelSegments: ["#2A0E22", "#8A4A68", "#642444", "#2A0E22", "#A85D80", "#44142C", "#E8CBD9", "#9C3A66"],
      wheelLabels: ["#F0C9DA", "#FFFFFF", "#FFFFFF", "#F0C9DA", "#FFFFFF", "#F0C9DA", "#44142C", "#FFFFFF"],
      wheelRing: "#44142C",
      wheelBulb: "#F0C9DA",
      wheelBulbOff: "rgba(216,174,196,0.32)",
      wheelPointer: "#F7EDF3",
      wheelPointerDot: "#642444",
      wheelHub: "rgba(42,14,34,0.94)",
    },
    chiaro: {
      // Vero vino chiaro: rosa cipria/blush, malva, prugna. Niente grigio.
      background: "#F6E3EC",
      card: "#FFF8FA",
      border: "#E7C3D4",
      activeRow: "rgba(100,36,68,0.08)",
      text: "#3D0F27",
      secondary: "#7A425E",
      futureBorder: "#C98FA9",
      green: "#642444",
      accent: "#642444",
      chip: "#642444",
      chipText: "#FFFFFF",
      assembly: "#642444",
      assemblyText: "#FFFFFF",
      grid: "rgba(68,20,44,0.05)",
      glass: "rgba(255,252,253,0.40)",
      glassStrong: "rgba(255,255,255,0.62)",
      glassBorder: "rgba(100,36,68,0.16)",
      glassHighlight: "rgba(255,255,255,0.95)",
      glassTint: "rgba(255,240,246,0.40)",
      bgGradient: ["#FBEEF4", "#F6E3EC", "#ECCBDC"],
      glow: "rgba(201,143,169,0.48)",
      tabGlass: "rgba(61,15,39,0.90)",
      tabGradient: ["rgba(100,36,68,0.88)", "rgba(48,10,32,0.94)"],
      tabBorder: "rgba(255,235,244,0.28)",
      tabText: "#FFF5F9",
      tabMuted: "#E8CBD9",
      tabThumb: "rgba(255,255,255,0.20)",
      primaryGradient: ["#8A3A5F", "#4E1B38"],
      heroGradient: ["rgba(255,255,255,0.60)", "rgba(217,168,190,0.28)"],
      blobs: ["rgba(100,36,68,0.14)", "rgba(201,143,169,0.16)", "rgba(100,36,68,0.06)"],
      marginLine: "rgba(100,36,68,0.22)",
      materia: {
        informatica: "#44142C",
        matematica: "#642444",
        sistemi: "#7A3555",
        inglese: "#33102A",
        italiano: "#5C2A44",
        storia: "#4E1B38",
      },
      highlighter: "rgba(201,143,169,0.35)",
      wheelSegments: ["#FBEFF4", "#D9A8BE", "#A85D80", "#FBEFF4", "#C98FA9", "#8A4A68", "#EBC9D8", "#642444"],
      wheelLabels: ["#642444", "#44142C", "#FFFFFF", "#642444", "#44142C", "#FFFFFF", "#44142C", "#FFFFFF"],
      wheelRing: "#EBC9D8",
      wheelBulb: "#642444",
      wheelBulbOff: "rgba(100,36,68,0.25)",
      wheelPointer: "#642444",
      wheelPointerDot: "#FFFFFF",
      wheelHub: "rgba(255,248,250,0.94)",
    },
  },
};

/** Campioni per il selettore in Profilo (dal fondo al chiaro). */
export const paletteSwatches: Record<PaletteName, string[]> = {
  ardesia: ["#06141B", "#253745", "#4A5C6A", "#9BA8AB", "#CCD0CF"],
  vino: ["#2A0E22", "#44142C", "#642444", "#9C3A66", "#F0C9DA"],
};
