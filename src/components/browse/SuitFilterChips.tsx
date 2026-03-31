import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { useI18n } from "../../i18n/I18nContext";
import { useTheme } from "../../theme/ThemeContext";
import { FilterChipButton } from "../ui/FilterChipButton";

type SuitKey = "Wands" | "Cups" | "Swords" | "Pentacles";

export type SuitFilterValue = SuitKey | null;

const SUIT_KEYS = ["Wands", "Cups", "Swords", "Pentacles"] as const;

type Props = {
  value: SuitFilterValue;
  onChange: (next: SuitFilterValue) => void;
};

export function SuitFilterChips({ value, onChange }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();

  const chips = useMemo(
    () => [
      { key: null as SuitFilterValue, label: t.browse.suitAll },
      ...SUIT_KEYS.map((k) => ({
        key: k as SuitFilterValue,
        label: t.browse.suitLabels[k],
      })),
    ],
    [t.browse]
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        caption: {
          fontSize: 12,
          fontWeight: "700",
          color: theme.colors.inkMuted,
          marginBottom: 8,
        },
        row: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 8,
          alignItems: "flex-start",
        },
      }),
    [theme.colors]
  );

  return (
    <>
      <Text style={styles.caption}>{t.browse.suitFilterCaption}</Text>
      <Box style={styles.row}>
        {chips.map((x) => {
          const selected =
            x.key === null ? value === null : value === x.key;
          return (
            <FilterChipButton
              key={x.label}
              label={x.label}
              selected={selected}
              onPress={() => onChange(x.key)}
              accessibilityLabel={t.browse.suitA11y(x.label)}
            />
          );
        })}
      </Box>
    </>
  );
}
