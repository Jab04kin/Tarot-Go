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
          borderRadius: 16,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: c.bgElevated,
        },
        bubble: {
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: embedInHero ? 16 : 15,
          paddingLeft: embedInHero ? 24 : 15,
          paddingRight: embedInHero ? 26 : 15,
          backgroundColor: embedInHero
            ? isDark
              ? "rgba(0,0,0,0.42)"
              : "rgba(255,250,247,0.72)"
            : c.modeBubbleBg,
          ...(Platform.OS === "web" ? { cursor: "pointer" as const } : {}),
        },
        iconWrap: {
          marginRight: embedInHero ? 18 : 12,
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        },
        rowText: {
          flex: 1,
          minWidth: 0,
          paddingRight: embedInHero ? 6 : 0,
        },
        rowTitle: {
          fontSize: 17,
          fontWeight: "800",
          color: embedInHero
            ? isDark
              ? "#fff"
              : c.homeHeroInk
            : c.modeBubbleInk,
          letterSpacing: -0.2,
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
            size={26}
          />
        </Box>
        <Box style={styles.rowText}>
          <Text style={styles.rowTitle}>{title}</Text>
        </Box>
        <Box style={styles.chevWrap}>
          <MaterialCommunityIcons
            name="chevron-right"
            size={22}
            color={chevronColor}
          />
        </Box>
      </Pressable>
    </Box>
  );
}
