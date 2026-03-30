import { useMemo } from "react";
import { Platform, StyleSheet, type ViewStyle } from "react-native";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { useTheme } from "../../../theme/ThemeContext";
import { pressScale } from "../../../theme/pressFeedback";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  style?: ViewStyle;
};

export function GsFilterChipButton({
  label,
  selected,
  onPress,
  accessibilityLabel,
  style,
}: Props) {
  const { theme } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        chip: {
          minWidth: 44,
          minHeight: 40,
          paddingHorizontal: 14,
          paddingVertical: 0,
          borderRadius: 20,
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 2,
          borderColor: theme.colors.border,
          alignItems: "center",
          justifyContent: "center",
        },
        chipOn: {
          backgroundColor: theme.colors.accentSoft,
          borderColor: theme.colors.accent,
        },
        txt: {
          fontSize: 15,
          lineHeight: 15,
          color: theme.colors.ink,
          textAlign: "center",
          ...(Platform.OS === "android"
            ? ({ includeFontPadding: false } as object)
            : {}),
        },
        txtOn: { fontWeight: "700", color: theme.colors.accent },
      }),
    [theme.colors]
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipOn,
        selected && theme.shadows.chipOn,
        style,
        pressed && pressScale,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.txt, selected && styles.txtOn]}>{label}</Text>
    </Pressable>
  );
}
