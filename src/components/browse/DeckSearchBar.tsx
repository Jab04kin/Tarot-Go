import { useMemo } from "react";
import { TextInput } from "@/components/ui/text-input";
import { Platform, StyleSheet } from "@/lib/platform";
import type { TextStyle } from "@/lib/platform";

import { Box } from "@/components/ui/box";

import { appFontFamily } from "../../theme/applyTextDefaults";
import { useTheme } from "../../theme/ThemeContext";

type Props = {
  value: string;
  onChangeText: (t: string) => void;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  placeholder: string;
  accessibilityLabel: string;
};

export function DeckSearchBar({
  value,
  onChangeText,
  focused,
  onFocus,
  onBlur,
  placeholder,
  accessibilityLabel,
}: Props) {
  const { theme } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        shellOuter: {
          marginHorizontal: 16,
          marginTop: 8,
          borderRadius: 18,
          padding: 3,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: focused ? theme.colors.accent : theme.colors.border,
          backgroundColor: theme.colors.bgElevated,
          ...Platform.select({
            web: focused
              ? {
                  boxShadow: `0 0 0 3px ${theme.colors.focusRing}`,
                }
              : {},
            default: {},
          }),
        },
        input: {
          borderRadius: 14,
          paddingVertical: 13,
          paddingHorizontal: 14,
          fontSize: 16,
          fontFamily: appFontFamily(),
          fontWeight: "500",
          color: theme.colors.ink,
          backgroundColor: theme.colors.inputBg,
          borderWidth: 1,
          borderColor: theme.colors.inputBorder,
          ...(Platform.OS === "web"
            ? ({ outlineStyle: "none" } as unknown as TextStyle)
            : {}),
        },
      }),
    [focused, theme.colors]
  );

  return (
    <Box style={[styles.shellOuter, theme.shadows.input]}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.inkMuted}
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        accessibilityLabel={accessibilityLabel}
        autoCorrect={false}
        autoCapitalize="none"
      />
    </Box>
  );
}
