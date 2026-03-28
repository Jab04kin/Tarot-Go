import type { ViewStyle } from "react-native";

import {
  createBubbleInnerShadow,
  createShadows,
  type ThemeShadows,
} from "./shadows";

export type ThemeMode = "light" | "dark";

export type ThemeColors = {
  bg: string;
  bgPage: string;
  bgElevated: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  accentSoft: string;
  accentMuted: string;
  border: string;
  borderLight: string;
  cardBack: string;
  gold: string;
  white: string;
  overlay: string;
  headerBg: string;
  focusRing: string;
  inputBg: string;
  inputBorder: string;
  modeBubbleRingBorder: string;
  chevronBubbleBorder: string;
  searchFocusedTail: string;
  rimTop: string;
  rimBottom: string;
  modeBubbleBg: string;
  modeBubbleInk: string;
  modeBubbleInkMuted: string;
  modeBubbleAccent: string;
  modeBubbleChevronBorder: string;
  homeHeroInk: string;
  homeHeroInkMuted: string;
  homeHeroIcon: string;
};

export type GradientDef = {
  colors: readonly string[];
  locations?: readonly number[];
  start: { x: number; y: number };
  end: { x: number; y: number };
};

export type PageGradient = GradientDef & { locations: readonly number[] };

export type ThemeGradients = {
  page: PageGradient;
  hero: GradientDef;
  button: GradientDef;
  modeRing: GradientDef;
  searchShell: GradientDef;
  surfaceGloss: GradientDef;
  heroGloss: GradientDef;
  modeBubbleGloss: GradientDef;
  iconBubble: readonly [string, string];
  chevronBubble: readonly [string, string];
};

export type AppTheme = {
  mode: ThemeMode;
  colors: ThemeColors;
  grad: ThemeGradients;
  shadows: ThemeShadows;
  statusBar: "light" | "dark";
  header: {
    bg: string;
    borderBottom: string;
    webShadow: string;
    nativeShadow: string;
  };
  bubbleInnerShadow: ViewStyle;
};

const lightColors: ThemeColors = {
  bg: "#fff9f6",
  bgPage: "#fff3ec",
  bgElevated: "#fffcfa",
  ink: "#3a2218",
  inkMuted: "#8a5c4c",
  accent: "#e86444",
  accentLight: "#ff8f6a",
  accentDark: "#c44a2e",
  accentSoft: "#fde8e0",
  accentMuted: "#e8b8a6",
  border: "#edd0c4",
  borderLight: "rgba(255,255,255,0.6)",
  cardBack: "#2c1e1a",
  gold: "#d4a03a",
  white: "#ffffff",
  overlay: "rgba(255,255,255,0.14)",
  headerBg: "#fffaf8",
  focusRing: "rgba(232, 100, 68, 0.32)",
  inputBg: "rgba(255, 252, 250, 0.96)",
  inputBorder: "rgba(212, 150, 128, 0.5)",
  modeBubbleRingBorder: "rgba(255,255,255,0.7)",
  chevronBubbleBorder: "rgba(255,255,255,0.45)",
  searchFocusedTail: "#ffeadd",
  rimTop: "rgba(255,255,255,0.88)",
  rimBottom: "rgba(180, 110, 88, 0.28)",
  modeBubbleBg: "#fff7f3",
  modeBubbleInk: "#3a2218",
  modeBubbleInkMuted: "#8a5c4c",
  modeBubbleAccent: "#c24a32",
  modeBubbleChevronBorder: "rgba(90, 48, 36, 0.14)",
  homeHeroInk: "#3a2218",
  homeHeroInkMuted: "#7a4838",
  homeHeroIcon: "#b84830",
};

const darkColors: ThemeColors = {
  bg: "#140e1f",
  bgPage: "#0c0814",
  bgElevated: "#1f1630",
  ink: "#f2ebff",
  inkMuted: "#9d92b8",
  accent: "#a78bfa",
  accentLight: "#c4b5ff",
  accentDark: "#7c5ce0",
  accentSoft: "rgba(167, 139, 250, 0.22)",
  accentMuted: "#6b5f8f",
  border: "#3d3258",
  borderLight: "rgba(255,255,255,0.12)",
  cardBack: "#2a1f42",
  gold: "#e4c04a",
  white: "#ffffff",
  overlay: "rgba(0,0,0,0.3)",
  headerBg: "#1a1228",
  focusRing: "rgba(167, 139, 250, 0.35)",
  inputBg: "rgba(31, 22, 48, 0.95)",
  inputBorder: "rgba(100, 85, 130, 0.6)",
  modeBubbleRingBorder: "rgba(255,255,255,0.1)",
  chevronBubbleBorder: "rgba(255,255,255,0.15)",
  searchFocusedTail: "#2d2240",
  rimTop: "rgba(255,255,255,0.2)",
  rimBottom: "rgba(0,0,0,0.35)",
  modeBubbleBg: "#ebe4f8",
  modeBubbleInk: "#2a2135",
  modeBubbleInkMuted: "#615a78",
  modeBubbleAccent: "#403a50",
  modeBubbleChevronBorder: "rgba(35, 30, 48, 0.2)",
  homeHeroInk: "#f2ebff",
  homeHeroInkMuted: "#cfc4e8",
  homeHeroIcon: "#e0d4ff",
};

const lightGrad: ThemeGradients = {
  page: {
    colors: ["#ffe4d6", "#ffd6c8", "#fff0e8", "#fffaf6", "#ffe8dc"],
    locations: [0, 0.28, 0.52, 0.78, 1],
    start: { x: 0.08, y: 0 },
    end: { x: 0.55, y: 1 },
  },
  hero: {
    colors: ["#ffe8dc", "#ffd4c4", "#f0b8a0"],
    start: { x: 0.08, y: 0 },
    end: { x: 0.92, y: 1 },
  },
  button: {
    colors: ["#ff9a78", lightColors.accent, "#9a3220"],
    start: { x: 0.15, y: 0 },
    end: { x: 0.85, y: 1 },
  },
  modeRing: {
    colors: ["#fde8e0", "#fce0d4", "#fad6cc"],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  searchShell: {
    colors: ["#fffaf8", "#ffe8dc"],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  surfaceGloss: {
    colors: [
      "rgba(255,255,255,0.55)",
      "rgba(255,255,255,0.12)",
      "rgba(255,255,255,0)",
    ],
    locations: [0, 0.35, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0.42 },
  },
  heroGloss: {
    colors: [
      "rgba(255,255,255,0.5)",
      "rgba(255,255,255,0.14)",
      "rgba(255,255,255,0)",
    ],
    locations: [0, 0.35, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0.42 },
  },
  modeBubbleGloss: {
    colors: [
      "rgba(255,255,255,0.55)",
      "rgba(255,255,255,0.12)",
      "rgba(255,255,255,0)",
    ],
    locations: [0, 0.35, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0.42 },
  },
  iconBubble: ["#fff9f6", "#f5ebe6"],
  chevronBubble: ["#f0e0d8", "#e8d6cc"],
};

const darkGrad: ThemeGradients = {
  page: {
    colors: ["#080510", "#100818", "#180c28", "#221038", "#2c1848"],
    locations: [0, 0.28, 0.52, 0.78, 1],
    start: { x: 0.08, y: 0 },
    end: { x: 0.55, y: 1 },
  },
  hero: {
    colors: ["#262030", "#322a42", "#1e1a2a"],
    start: { x: 0.12, y: 0 },
    end: { x: 0.88, y: 1 },
  },
  button: {
    colors: ["#d0b8ff", darkColors.accent, "#5030a8"],
    start: { x: 0.15, y: 0 },
    end: { x: 0.85, y: 1 },
  },
  modeRing: {
    colors: ["#d2cad8", "#ded8e6", "#d8d2e0"],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  searchShell: {
    colors: ["#2a2040", "#1a1428"],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  surfaceGloss: {
    colors: [
      "rgba(255,255,255,0.14)",
      "rgba(255,255,255,0.04)",
      "rgba(255,255,255,0)",
    ],
    locations: [0, 0.4, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0.45 },
  },
  heroGloss: {
    colors: [
      "rgba(255,255,255,0.1)",
      "rgba(255,255,255,0.03)",
      "rgba(255,255,255,0)",
    ],
    locations: [0, 0.42, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0.48 },
  },
  modeBubbleGloss: {
    colors: [
      "rgba(255,255,255,0.5)",
      "rgba(255,255,255,0.14)",
      "rgba(255,255,255,0)",
    ],
    locations: [0, 0.38, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0.4 },
  },
  iconBubble: ["#f5f2fa", "#ebe4f8"],
  chevronBubble: ["#e4dcf2", "#ded6ea"],
};

const lightHeader = {
  bg: "#fffaf8",
  borderBottom: "#edd0c4",
  webShadow: "0 4px 22px rgba(58, 34, 24, 0.1)",
  nativeShadow: "#5c3a30",
};

const darkHeader = {
  bg: "#1a1228",
  borderBottom: "#3d3258",
  webShadow: "0 4px 24px rgba(0, 0, 0, 0.45)",
  nativeShadow: "#000000",
};

export function getAppTheme(mode: ThemeMode): AppTheme {
  const isDark = mode === "dark";
  return {
    mode,
    colors: isDark ? darkColors : lightColors,
    grad: isDark ? darkGrad : lightGrad,
    shadows: createShadows(isDark),
    statusBar: isDark ? "light" : "dark",
    header: isDark ? darkHeader : lightHeader,
    bubbleInnerShadow: createBubbleInnerShadow(isDark),
  };
}
