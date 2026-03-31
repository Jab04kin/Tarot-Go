import type { ViewStyle } from "@/lib/platform";

import { Platform } from "@/lib/platform";

export type ThemeShadows = {
  cardFloat: ViewStyle;
  cardSoft: ViewStyle;
  cardPanel: ViewStyle;
  button: ViewStyle;
  chipOn: ViewStyle;
  input: ViewStyle;
};

const web = (s: string): ViewStyle =>
  Platform.OS === "web" ? ({ boxShadow: s } as ViewStyle) : {};

export function createShadows(isDark: boolean): ThemeShadows {
  if (isDark) {
    return {
      cardFloat: {
        ...Platform.select({
          web: web(
            "0 1px 0 rgba(255,255,255,0.06), 0 4px 20px rgba(0,0,0,0.45), 0 14px 36px rgba(0,0,0,0.55), 0 0 24px rgba(167,139,250,0.12)"
          ),
          default: {
            elevation: 12,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.5,
            shadowRadius: 18,
          },
        }),
      },
      cardSoft: {
        ...Platform.select({
          web: web(
            "0 1px 0 rgba(255,255,255,0.05), 0 6px 16px rgba(0,0,0,0.4), 0 2px 8px rgba(167,139,250,0.1)"
          ),
          default: {
            elevation: 6,
            shadowColor: "#1a0f2a",
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.45,
            shadowRadius: 12,
          },
        }),
      },
      cardPanel: {
        ...Platform.select({
          web: web(
            "0 1px 0 rgba(255,255,255,0.04), 0 4px 14px rgba(0,0,0,0.38), 0 0 12px rgba(124,92,224,0.08)"
          ),
          default: {
            elevation: 5,
            shadowColor: "#0d0818",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.4,
            shadowRadius: 10,
          },
        }),
      },
      button: {
        ...Platform.select({
          web: web(
            "0 3px 0 rgba(0,0,0,0.35), 0 6px 14px rgba(0,0,0,0.35), 0 12px 32px rgba(124,92,224,0.42), 0 0 20px rgba(167,139,250,0.2)"
          ),
          default: {
            elevation: 8,
            shadowColor: "#7c5ce0",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.48,
            shadowRadius: 12,
          },
        }),
      },
      chipOn: {
        ...Platform.select({
          web: web(
            "0 1px 0 rgba(255,255,255,0.08), 0 4px 14px rgba(167,139,250,0.35)"
          ),
          default: {
            elevation: 4,
            shadowColor: "#a78bfa",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.32,
            shadowRadius: 7,
          },
        }),
      },
      input: {
        ...Platform.select({
          web: web(
            "0 2px 8px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)"
          ),
          default: {
            elevation: 3,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.28,
            shadowRadius: 9,
          },
        }),
      },
    };
  }

  return {
    cardFloat: {
      ...Platform.select({
        web: web(
          "0 1px 0 rgba(255,255,255,0.95), 0 4px 8px rgba(58,34,24,0.06), 0 12px 32px rgba(58,34,24,0.1), 0 0 28px rgba(232,100,68,0.22)"
        ),
        default: {
          elevation: 10,
          shadowColor: "#b84830",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.2,
          shadowRadius: 16,
        },
      }),
    },
    cardSoft: {
      ...Platform.select({
        web: web(
          "0 1px 0 rgba(255,255,255,0.98), 0 3px 10px rgba(58,34,24,0.07), 0 8px 24px rgba(58,34,24,0.09), 0 0 16px rgba(255,120,90,0.14)"
        ),
        default: {
          elevation: 6,
          shadowColor: "#a0523c",
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.14,
          shadowRadius: 12,
        },
      }),
    },
    cardPanel: {
      ...Platform.select({
        web: web(
          "0 1px 0 rgba(255,255,255,0.9), 0 2px 8px rgba(58,34,24,0.06), 0 6px 18px rgba(58,34,24,0.08)"
        ),
        default: {
          elevation: 5,
          shadowColor: "#6b4034",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
      }),
    },
    button: {
      ...Platform.select({
        web: web(
          "0 3px 0 rgba(154,50,32,0.35), 0 6px 16px rgba(200,70,48,0.32), 0 14px 36px rgba(232,100,68,0.35), 0 0 22px rgba(255,130,96,0.38)"
        ),
        default: {
          elevation: 8,
          shadowColor: "#e86444",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.38,
          shadowRadius: 12,
        },
      }),
    },
    chipOn: {
      ...Platform.select({
        web: web(
          "0 1px 0 rgba(255,255,255,0.55), 0 4px 14px rgba(232,100,68,0.3)"
        ),
        default: {
          elevation: 4,
          shadowColor: "#e86444",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.24,
          shadowRadius: 7,
        },
      }),
    },
    input: {
      ...Platform.select({
        web: web(
          "0 2px 8px rgba(58,34,24,0.07), inset 0 1px 0 rgba(255,255,255,0.75)"
        ),
        default: {
          elevation: 3,
          shadowColor: "#6b4034",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.09,
          shadowRadius: 8,
        },
      }),
    },
  };
}

export function createBubbleInnerShadow(isDark: boolean): ViewStyle {
  if (Platform.OS === "web") {
    return {
      boxShadow: isDark
        ? "inset 0 2px 8px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.05)"
        : "inset 0 2px 6px rgba(90,48,36,0.07), 0 1px 0 rgba(255,255,255,0.88)",
    } as ViewStyle;
  }
  return {
    elevation: 2,
    shadowColor: isDark ? "#000000" : "#6b4034",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.35 : 0.08,
    shadowRadius: 8,
  };
}
