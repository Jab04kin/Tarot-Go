import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { useDailyCountdown } from "../hooks/useDailyCountdown";
import { useI18n } from "../i18n/I18nContext";
import { useTheme } from "../theme/ThemeContext";

type Props = { embedded?: boolean };

export function DailyResetCountdown({ embedded = false }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { countdown, resetAtLabel, ms } = useDailyCountdown();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        box: {
          marginBottom: 14,
          padding: 14,
          borderRadius: 16,
          overflow: "hidden",
          backgroundColor: theme.colors.bgElevated,
          borderTopWidth: 2,
          borderTopColor: theme.colors.rimTop,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.rimBottom,
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderLeftColor: theme.colors.border,
          borderRightColor: theme.colors.border,
        },
        embeddedRoot: {
          marginBottom: 0,
          paddingVertical: 0,
          paddingHorizontal: 0,
        },
        label: {
          fontSize: 13,
          fontWeight: "800",
          color: theme.colors.accent,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          marginBottom: 8,
        },
        countdown: {
          fontSize: 22,
          fontWeight: "800",
          color: theme.colors.ink,
          letterSpacing: -0.5,
          marginBottom: 8,
        },
        sub: {
          fontSize: 15,
          fontWeight: "500",
          color: theme.colors.inkMuted,
          lineHeight: 23,
        },
      }),
    [theme.colors]
  );

  const body = (
    <>
      <Text style={styles.label}>{t.dailyReset.label}</Text>
      <Text style={styles.countdown}>
        {ms < 2000
          ? t.dailyReset.soon
          : t.dailyReset.countdown(countdown)}
      </Text>
      <Text style={styles.sub}>{t.dailyReset.sub(resetAtLabel)}</Text>
    </>
  );

  if (embedded) {
    return <Box style={styles.embeddedRoot}>{body}</Box>;
  }

  return (
    <Box style={[styles.box, theme.shadows.cardPanel]}>{body}</Box>
  );
}
