import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { useWeeklyCountdown } from "../hooks/useWeeklyCountdown";
import { useI18n } from "../i18n/I18nContext";
import { useTheme } from "../theme/ThemeContext";

type Props = { embedded?: boolean };

export function WeeklyResetCountdown({ embedded = false }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { countdown, resetAtLabel, ms } = useWeeklyCountdown();

  const styles = useMemo(
    () =>
      StyleSheet.create({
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
      <Text style={styles.label}>{t.weeklyReset.label}</Text>
      <Text style={styles.countdown}>
        {ms < 2000 ? t.weeklyReset.soon : t.weeklyReset.countdown(countdown)}
      </Text>
      <Text style={styles.sub}>{t.weeklyReset.sub(resetAtLabel)}</Text>
    </>
  );

  if (embedded) {
    return <Box style={styles.embeddedRoot}>{body}</Box>;
  }

  return <Box style={styles.embeddedRoot}>{body}</Box>;
}
