import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { useI18n } from "../i18n/I18nContext";
import { useTheme } from "../theme/ThemeContext";
import { FilterChipButton } from "./ui/FilterChipButton";

const DEFAULT_COUNTS = [1, 2, 3] as const;

type Props = {
  value: 1 | 2 | 3;
  onChange: (n: 1 | 2 | 3) => void;
  embedded?: boolean;
  choices?: readonly (1 | 2 | 3)[];
};

export function CardCountPicker({
  value,
  onChange,
  embedded = false,
  choices = DEFAULT_COUNTS,
}: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          marginVertical: 12,
          padding: 14,
          borderRadius: 16,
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
          fontSize: 12,
          fontWeight: "800",
          color: theme.colors.accent,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          marginBottom: 10,
        },
        row: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          flexWrap: "wrap",
        },
        label: {
          fontSize: 15,
          fontWeight: "600",
          color: theme.colors.ink,
          marginRight: 4,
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
      <Text style={styles.caption}>{t.pickers.cardCountCaption}</Text>
      <Box style={styles.row}>
        <Text style={styles.label}>{t.pickers.cardsPrefix}</Text>
        {choices.map((n) => (
          <FilterChipButton
            key={n}
            label={String(n)}
            selected={value === n}
            onPress={() => onChange(n)}
            accessibilityLabel={t.pickers.cardCountA11y(n)}
          />
        ))}
      </Box>
    </Box>
  );
}
