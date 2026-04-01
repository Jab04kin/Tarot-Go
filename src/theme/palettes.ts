import type { ViewStyle } from "@/lib/platform";

/** Семантика цветов для RN (StyleSheet). RGB-слой Tailwind: global.css @layer theme — держать в одном контракте с accent/bgElevated/ink. */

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

export type AppTheme = {
  mode: ThemeMode;
  colors: ThemeColors;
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
  bg: "#121017",
  bgPage: "#0d0b12",
  bgElevated: "#1c1922",
  ink: "#f0ebe3",
  inkMuted: "#9e968a",
  accent: "#d4a03a",
  accentLight: "#e8bc5e",
  accentDark: "#b8862e",
  accentSoft: "rgba(212, 160, 58, 0.18)",
  accentMuted: "#7a6a48",
  border: "#2e2a24",
  borderLight: "rgba(255,255,255,0.08)",
  cardBack: "#1a1720",
  gold: "#d4a03a",
  white: "#ffffff",
  overlay: "rgba(0,0,0,0.35)",
  headerBg: "#16141b",
  focusRing: "rgba(212, 160, 58, 0.30)",
  inputBg: "rgba(28, 25, 34, 0.95)",
  inputBorder: "rgba(100, 90, 70, 0.5)",
  modeBubbleRingBorder: "rgba(255,255,255,0.08)",
  chevronBubbleBorder: "rgba(255,255,255,0.12)",
  searchFocusedTail: "#1e1b14",
  rimTop: "rgba(255,255,255,0.14)",
  rimBottom: "rgba(0,0,0,0.4)",
  modeBubbleBg: "#f0ebe3",
  modeBubbleInk: "#1c1912",
  modeBubbleInkMuted: "#5c5648",
  modeBubbleAccent: "#8a7a5a",
  modeBubbleChevronBorder: "rgba(40, 36, 28, 0.2)",
  homeHeroInk: "#f0ebe3",
  homeHeroInkMuted: "#c8bfae",
  homeHeroIcon: "#e8c86e",
};

const lightHeader = {
  bg: "#fffaf8",
  borderBottom: "#edd0c4",
  webShadow: "0 4px 22px rgba(58, 34, 24, 0.1)",
  nativeShadow: "#5c3a30",
};

const darkHeader = {
  bg: "#16141b",
  borderBottom: "#2e2a24",
  webShadow: "0 4px 24px rgba(0, 0, 0, 0.5)",
  nativeShadow: "#000000",
};

export function getAppTheme(mode: ThemeMode): AppTheme {
  const isDark = mode === "dark";
  return {
    mode,
    colors: isDark ? darkColors : lightColors,
    shadows: createShadows(isDark),
    statusBar: isDark ? "light" : "dark",
    header: isDark ? darkHeader : lightHeader,
    bubbleInnerShadow: createBubbleInnerShadow(isDark),
  };
}
