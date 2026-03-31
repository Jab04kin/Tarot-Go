import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { SUIT_GUIDE_ROWS } from "../../data/suitGuide";
import { useI18n } from "../../i18n/I18nContext";
import { appFontFamily } from "../../theme/applyTextDefaults";
import { useTheme } from "../../theme/ThemeContext";

export function SuitGuideTable() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const ff = appFontFamily();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        guideTitle: {
          fontFamily: ff,
          fontSize: 14,
          fontWeight: "800",
          color: theme.colors.accent,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          marginBottom: 10,
        },
        table: {
          width: "100%",
          marginBottom: 14,
          borderRadius: 14,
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
        tr: {
          flexDirection: "row",
          alignItems: "stretch",
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
        },
        trHead: {
          borderTopWidth: 0,
          backgroundColor: theme.colors.accentSoft,
        },
        th: {
          paddingVertical: 10,
          paddingHorizontal: 10,
          fontFamily: ff,
          fontSize: 13,
          fontWeight: "800",
          color: theme.colors.ink,
        },
        td: {
          paddingVertical: 10,
          paddingHorizontal: 10,
          fontFamily: ff,
          fontSize: 15,
          fontWeight: "500",
          color: theme.colors.ink,
          lineHeight: 21,
        },
        colSuit: { flex: 1.05, minWidth: 0 },
        colEl: { flex: 0.72, minWidth: 0 },
        colAbout: { flex: 1.15, minWidth: 0 },
      }),
    [theme.colors, ff]
  );

  return (
    <>
      <Text style={styles.guideTitle}>{t.suitGuide.title}</Text>
      <Box style={[styles.table, theme.shadows.cardPanel]}>
        <Box style={[styles.tr, styles.trHead]}>
          <Text style={[styles.th, styles.colSuit]}>{t.suitGuide.colSuit}</Text>
          <Text style={[styles.th, styles.colEl]}>{t.suitGuide.colElement}</Text>
          <Text style={[styles.th, styles.colAbout]}>{t.suitGuide.colAbout}</Text>
        </Box>
        {SUIT_GUIDE_ROWS.map((row) => (
          <Box key={row.suitKey} style={styles.tr}>
            <Text style={[styles.td, styles.colSuit]}>
              {row.nameRu} ({row.nameEn})
            </Text>
            <Text style={[styles.td, styles.colEl]}>{row.element}</Text>
            <Text style={[styles.td, styles.colAbout]}>{row.about}</Text>
          </Box>
        ))}
      </Box>
    </>
  );
}
