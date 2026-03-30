import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { Platform, StyleSheet, type ViewStyle } from "react-native";

import { Box } from "@/components/ui/box";
import { ChevronRightIcon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { lgColors, lgLocations } from "../../../lib/linearGradientProps";
import { ModeBubbleAnimatedIcon } from "../../home/ModeBubbleAnimatedIcon";
import type { ModeIconName } from "../../home/modeBubbleTypes";
import { useTheme } from "../../../theme/ThemeContext";
import { pressScale } from "../../../theme/pressFeedback";

export type { ModeIconName } from "../../home/modeBubbleTypes";

type Props = {
  title: string;
  subtitle: string;
  icon: ModeIconName;
  onPress: () => void;
  embedInHero?: boolean;
};

export function GsHomeModeBubble({
  title,
  subtitle,
  icon,
  onPress,
  embedInHero = false,
}: Props) {
  const { theme } = useTheme();
  const isDark = theme.mode === "dark";
  const c = theme.colors;
  const modeRing = theme.grad.modeRing;
  const gloss = theme.grad.modeBubbleGloss;
  const [iconA, iconB] = theme.grad.iconBubble;
  const [chevA, chevB] = theme.grad.chevronBubble;

  const embedRingColors = useMemo((): readonly [string, string, string] => {
    if (!embedInHero) return modeRing.colors as readonly [string, string, string];
    return isDark
      ? ["#2f2840", "#3a3250", "#262030"]
      : ["#ffe4d6", "#ffd4c4", "#ffc9b6"];
  }, [embedInHero, isDark, modeRing.colors]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        bubbleRing: {
          marginBottom: embedInHero ? 0 : 16,
          borderRadius: 28,
          overflow: "hidden",
        },
        ringGrad: {
          padding: embedInHero ? 4 : 5,
          borderRadius: 28,
          borderWidth: 1,
          borderTopColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.16)"
              : "rgba(255,255,255,0.55)"
            : isDark
              ? "rgba(255,255,255,0.52)"
              : c.rimTop,
          borderLeftColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.1)"
              : "rgba(90,48,32,0.16)"
            : isDark
              ? "rgba(255,255,255,0.42)"
              : "rgba(255,255,255,0.45)",
          borderRightColor: embedInHero
            ? isDark
              ? "rgba(0,0,0,0.35)"
              : "rgba(90,48,32,0.12)"
            : isDark
              ? "rgba(120,115,135,0.28)"
              : "rgba(255,255,255,0.35)",
          borderBottomColor: embedInHero
            ? isDark
              ? "rgba(0,0,0,0.45)"
              : "rgba(120,72,56,0.2)"
            : isDark
              ? "rgba(70,65,85,0.22)"
              : c.rimBottom,
        },
        bubble: {
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: embedInHero
            ? isDark
              ? "rgba(0,0,0,0.42)"
              : "rgba(255,250,247,0.72)"
            : c.modeBubbleBg,
          borderRadius: 24,
          paddingVertical: embedInHero ? 13 : 15,
          paddingHorizontal: embedInHero ? 13 : 15,
          borderTopWidth: embedInHero ? 1 : 2,
          borderTopColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.12)"
              : "rgba(255,255,255,0.5)"
            : isDark
              ? "rgba(255,255,255,0.72)"
              : c.rimTop,
          borderBottomWidth: 1,
          borderBottomColor: embedInHero
            ? isDark
              ? "rgba(0,0,0,0.5)"
              : "rgba(100,60,48,0.18)"
            : isDark
              ? "rgba(80,75,95,0.2)"
              : c.rimBottom,
          borderRightWidth: 1,
          borderRightColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.06)"
              : "rgba(90,48,32,0.1)"
            : isDark
              ? "rgba(75,70,90,0.2)"
              : c.border,
          overflow: "hidden",
          ...(Platform.OS === "web" ? { cursor: "pointer" as const } : {}),
        },
        bubbleInsetPastel: Platform.select<ViewStyle>({
          web: {
            boxShadow:
              "inset 0 1px 4px rgba(90,48,36,0.1), 0 1px 0 rgba(255,255,255,0.55)",
          },
          default: {
            elevation: 2,
            shadowColor: "#6b4034",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 5,
          },
        }),
        gloss: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: 24,
          pointerEvents: "none",
        },
        row: {
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          minWidth: 0,
          zIndex: 1,
        },
        iconWrap: {
          width: 52,
          height: 52,
          borderRadius: 18,
          borderWidth: 2,
          marginRight: 12,
          overflow: "hidden",
        },
        iconFg: {
          ...StyleSheet.absoluteFillObject,
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1,
        },
        rowText: { flex: 1, minWidth: 0 },
        rowTitle: {
          fontSize: 17,
          fontWeight: "800",
          color: embedInHero
            ? isDark
              ? "#fff"
              : c.homeHeroInk
            : c.modeBubbleInk,
          marginBottom: 3,
          letterSpacing: -0.2,
        },
        rowSub: {
          fontSize: 14,
          fontWeight: embedInHero ? "700" : "600",
          color: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.92)"
              : c.homeHeroInkMuted
            : c.modeBubbleInkMuted,
          lineHeight: 20,
        },
        chevWrap: {
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.18)"
              : "rgba(90,48,32,0.22)"
            : c.modeBubbleChevronBorder,
        },
      }),
    [c, embedInHero, isDark]
  );

  const iconAccent = embedInHero
    ? isDark
      ? c.accentLight
      : c.homeHeroIcon
    : c.modeBubbleAccent;
  const chevronColor = embedInHero
    ? isDark
      ? c.accentLight
      : c.homeHeroIcon
    : c.modeBubbleAccent;

  return (
    <Box
      style={[
        styles.bubbleRing,
        embedInHero ? undefined : theme.shadows.cardSoft,
      ]}
    >
      <LinearGradient
        colors={lgColors([...embedRingColors])}
        start={modeRing.start}
        end={modeRing.end}
        style={styles.ringGrad}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => [
            styles.bubble,
            !embedInHero &&
              (isDark ? styles.bubbleInsetPastel : theme.bubbleInnerShadow),
            pressed && pressScale,
          ]}
        >
          {!embedInHero ? (
            <LinearGradient
              colors={lgColors(gloss.colors)}
              locations={lgLocations(gloss.locations)}
              start={gloss.start}
              end={gloss.end}
              style={styles.gloss}
            />
          ) : null}
          <Box style={styles.row}>
            <Box style={[styles.iconWrap, { borderColor: iconAccent }]}>
              <LinearGradient
                colors={lgColors(
                  embedInHero
                    ? isDark
                      ? ["rgba(120,100,170,0.35)", "rgba(40,32,58,0.5)"]
                      : ["rgba(255,214,196,0.95)", "rgba(255,185,158,0.55)"]
                    : [iconA, iconB]
                )}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <Box style={styles.iconFg}>
                <ModeBubbleAnimatedIcon
                  name={icon}
                  color={iconAccent}
                  size={26}
                />
              </Box>
            </Box>
            <Box style={styles.rowText}>
              <Text style={styles.rowTitle}>{title}</Text>
              <Text style={styles.rowSub}>{subtitle}</Text>
            </Box>
            <LinearGradient
              colors={lgColors(
                embedInHero
                  ? isDark
                    ? ["rgba(90,78,120,0.5)", "rgba(35,28,48,0.65)"]
                    : ["rgba(255,205,185,0.75)", "rgba(255,175,148,0.5)"]
                  : [chevA, chevB]
              )}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.chevWrap}
            >
              <ChevronRightIcon
                width={20}
                height={20}
                className="text-foreground"
                color={chevronColor}
              />
            </LinearGradient>
          </Box>
        </Pressable>
      </LinearGradient>
    </Box>
  );
}
