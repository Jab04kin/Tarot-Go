import type { ReactNode } from "react";
import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { appFontFamily } from "../../theme/applyTextDefaults";
import { useTheme } from "../../theme/ThemeContext";

type Props = {
  title: string;
  hint: string;
  children: ReactNode;
};

export function TextPanel({ title, hint, children }: Props) {
  const { theme } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        panel: {
          backgroundColor: theme.colors.bgElevated,
          borderRadius: 14,
          overflow: "hidden",
          borderTopWidth: 2,
          borderTopColor: theme.colors.rimTop,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.rimBottom,
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderLeftColor: theme.colors.border,
          borderRightColor: theme.colors.border,
          padding: 16,
          marginBottom: 16,
        },
        panelTitle: {
          fontFamily: appFontFamily(),
          fontSize: 16,
          fontWeight: "800",
          color: theme.colors.ink,
          lineHeight: 24,
          marginBottom: 8,
        },
        panelHint: {
          fontFamily: appFontFamily(),
          fontSize: 16,
          fontWeight: "500",
          color: theme.colors.inkMuted,
          lineHeight: 24,
          marginBottom: 12,
        },
      }),
    [theme.colors]
  );

  return (
    <Box style={[styles.panel, theme.shadows.cardPanel]}>
      <Text style={styles.panelTitle}>{title}</Text>
      <Text style={styles.panelHint}>{hint}</Text>
      {children}
    </Box>
  );
}
