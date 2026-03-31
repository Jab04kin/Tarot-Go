import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Text } from "@/components/ui/text";

import { useTheme } from "../../theme/ThemeContext";

type Props = { children: string };

export function ScreenSectionTitle({ children }: Props) {
  const { theme } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        sectionLabel: {
          fontSize: 13,
          fontWeight: "600",
          color: theme.colors.inkMuted,
          marginBottom: 12,
          marginLeft: 2,
          letterSpacing: 0.5,
        },
      }),
    [theme.colors]
  );

  return <Text style={styles.sectionLabel}>{children}</Text>;
}
