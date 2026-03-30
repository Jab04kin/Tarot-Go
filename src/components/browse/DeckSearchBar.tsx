import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import {
  Platform,
  StyleSheet,
  TextInput,
  View,
  type TextStyle,
} from "react-native";

import { lgColors } from "../../lib/linearGradientProps";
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
  const shell = theme.grad.searchShell;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        shellOuter: {
          marginHorizontal: 16,
          marginTop: 8,
          borderRadius: 18,
          padding: 3,
          overflow: "hidden",
          borderTopWidth: 2,
          borderTopColor: theme.colors.rimTop,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.rimBottom,
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderLeftColor: theme.colors.border,
          borderRightColor: theme.colors.border,
        },
        shellFocused: {
          borderTopColor: theme.colors.accent,
          borderBottomColor: theme.colors.accent,
          borderLeftColor: theme.colors.accent,
          borderRightColor: theme.colors.accent,
          ...Platform.select({
            web: {
              boxShadow: `0 0 0 3px ${theme.colors.focusRing}`,
            },
            default: {},
          }),
        },
        shellGrad: {
          borderRadius: 15,
          overflow: "hidden",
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
    [theme.colors]
  );

  const gradColors = focused
    ? ([theme.colors.bgElevated, theme.colors.searchFocusedTail] as const)
    : shell.colors;

  return (
    <View
      style={[
        styles.shellOuter,
        theme.shadows.input,
        focused && styles.shellFocused,
      ]}
    >
      <LinearGradient
        colors={lgColors([...gradColors])}
        start={shell.start}
        end={shell.end}
        style={styles.shellGrad}
      >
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
      </LinearGradient>
    </View>
  );
}
