import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo } from "react";
import { Platform, StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { useTheme } from "../../theme/ThemeContext";
import { pressScale } from "../../theme/pressFeedback";
import { ModeBubbleAnimatedIcon } from "./ModeBubbleAnimatedIcon";
import type { ModeIconName } from "./modeBubbleTypes";

export type { ModeIconName } from "./modeBubbleTypes";

type Props = {
  title: string;
  icon: ModeIconName;
  onPress: () => void;
  embedInHero?: boolean;
};

export function HomeModeBubble({
  title,
  icon,
  onPress,
  embedInHero = false,
}: Props) {
  const { theme } = useTheme();
  const isDark = theme.mode === "dark";
  const c = theme.colors;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        ring: {
          marginBottom: embedInHero ? 0 : 16,
          borderRadius: 14,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.08)"
              : "rgba(0,0,0,0.06)"
            : c.border,
          backgroundColor: c.bgElevated,
        },
        bubble: {
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: embedInHero ? 14 : 14,
          paddingLeft: embedInHero ? 18 : 16,
          paddingRight: embedInHero ? 16 : 14,
          backgroundColor: embedInHero
            ? isDark
              ? "rgba(0,0,0,0.38)"
              : "rgba(255,250,247,0.68)"
            : c.modeBubbleBg,
          ...(Platform.OS === "web" ? { cursor: "pointer" as const } : {}),
        },
        iconWrap: {
          width: 36,
          height: 36,
          borderRadius: 10,
          marginRight: embedInHero ? 14 : 12,
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          backgroundColor: embedInHero
            ? isDark
              ? "rgba(255,255,255,0.08)"
              : "rgba(0,0,0,0.04)"
            : isDark
              ? "rgba(167,139,250,0.12)"
              : "rgba(232,100,68,0.08)",
        },
        rowText: {
          flex: 1,
          minWidth: 0,
          paddingRight: embedInHero ? 4 : 0,
        },
        rowTitle: {
          fontSize: 16,
          fontWeight: "700",
          color: embedInHero
            ? isDark
              ? "#fff"
              : c.homeHeroInk
            : c.modeBubbleInk,
          letterSpacing: -0.1,
        },
        chevWrap: {
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        },
      }),
    [c, embedInHero, isDark]
  );

  const heroIcon = isDark ? c.white : "#000000";
  const iconAccent = embedInHero ? heroIcon : c.modeBubbleAccent;
  const chevronColor = embedInHero ? heroIcon : c.modeBubbleAccent;

  return (
    <Box
      style={[
        styles.ring,
        embedInHero ? undefined : theme.shadows.cardSoft,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        className="w-full flex-row items-center"
        style={({ pressed }) => [styles.bubble, pressed && pressScale]}
      >
        <Box style={styles.iconWrap}>
          <ModeBubbleAnimatedIcon
            name={icon}
            color={iconAccent}
            size={22}
          />
        </Box>
        <Box style={styles.rowText}>
          <Text style={styles.rowTitle}>{title}</Text>
        </Box>
        <Box style={styles.chevWrap}>
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={chevronColor}
            style={{ opacity: 0.5 }}
          />
        </Box>
      </Pressable>
    </Box>
  );
}
