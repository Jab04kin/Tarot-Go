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
};

export function HomeModeBubble({
  title,
  icon,
  onPress,
}: Props) {
  const { theme } = useTheme();
  const isDark = theme.mode === "dark";
  const c = theme.colors;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        outer: {
          borderRadius: 16,
          borderWidth: 1,
          borderColor: isDark
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.05)",
          backgroundColor: isDark ? c.bgElevated : c.bgElevated,
          overflow: "hidden",
        },
        row: {
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 16,
          paddingHorizontal: 18,
          gap: 14,
          ...(Platform.OS === "web" ? { cursor: "pointer" as const } : {}),
        },
        iconBox: {
          width: 40,
          height: 40,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark
            ? "rgba(212,160,58,0.10)"
            : "rgba(232,100,68,0.07)",
        },
        label: {
          flex: 1,
          fontSize: 16,
          fontWeight: "700",
          color: c.ink,
          letterSpacing: -0.15,
        },
        chevron: {
          width: 28,
          height: 28,
          borderRadius: 8,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark
            ? "rgba(255,255,255,0.04)"
            : "rgba(0,0,0,0.03)",
        },
      }),
    [c, isDark]
  );

  const iconColor = isDark ? c.accent : c.accent;

  return (
    <Box style={styles.outer}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && pressScale]}
      >
        <Box style={styles.iconBox}>
          <ModeBubbleAnimatedIcon name={icon} color={iconColor} size={22} />
        </Box>
        <Text style={styles.label} numberOfLines={1}>
          {title}
        </Text>
        <Box style={styles.chevron}>
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.25)"}
          />
        </Box>
      </Pressable>
    </Box>
  );
}
