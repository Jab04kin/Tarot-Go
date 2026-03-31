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
    shadows: createShadows(isDark),
    statusBar: isDark ? "light" : "dark",
    header: isDark ? darkHeader : lightHeader,
    bubbleInnerShadow: createBubbleInnerShadow(isDark),
  };
}
