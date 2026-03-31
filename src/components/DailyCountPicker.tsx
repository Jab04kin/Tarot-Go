import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { useI18n } from "../i18n/I18nContext";
import { useTheme } from "../theme/ThemeContext";
import { FilterChipButton } from "./ui/FilterChipButton";

type Props = {
  value: 1 | 3;
  onChange: (n: 1 | 3) => void;
  embedded?: boolean;
};

export function DailyCountPicker({ value, onChange, embedded = false }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();

  const options = useMemo(
    (): { n: 1 | 3; label: string; hint: string }[] => [
      { n: 1, label: t.pickers.dailyOpt1, hint: t.pickers.dailyHint1 },
      { n: 3, label: t.pickers.dailyOpt3, hint: t.pickers.dailyHint3 },
    ],
    [t.pickers]
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          marginVertical: 12,
          padding: 16,
          borderRadius: 18,
          overflow: "hidden",
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        embeddedRoot: {
          marginVertical: 0,
          padding: 0,
          borderWidth: 0,
          borderRadius: 0,
          backgroundColor: "transparent",
        },
        caption: {
          fontSize: 13,
          fontWeight: "800",
          color: theme.colors.accent,
          textTransform: "uppercase",
          letterSpacing: 0.55,
          marginBottom: 10,
        },
        lead: {
          fontSize: 15,
          fontWeight: "500",
          color: theme.colors.inkMuted,
          lineHeight: 23,
          marginBottom: 14,
        },
        row: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
          justifyContent: "center",
          alignItems: "flex-start",
        },
        chip: {
          paddingHorizontal: 20,
          paddingVertical: 12,
          minWidth: 120,
        },
      }),
    [theme.colors]
  );

  return (
    <Box
      style={[
        styles.wrap,
        !embedded && theme.shadows.cardPanel,
        embedded && styles.embeddedRoot,
      ]}
    >
      <Text style={styles.caption}>{t.pickers.dailyCaption}</Text>
      <Text style={styles.lead}>{t.pickers.dailyLead}</Text>
      <Box style={styles.row}>
        {options.map((o) => (
          <FilterChipButton
            key={o.n}
            label={o.label}
            selected={value === o.n}
            onPress={() => onChange(o.n)}
            accessibilityLabel={`${o.label}, ${o.hint}`}
            style={styles.chip}
          />
        ))}
      </Box>
    </Box>
  );
}
