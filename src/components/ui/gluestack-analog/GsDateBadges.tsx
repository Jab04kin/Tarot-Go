import { useMemo, useState } from "react";
import { Platform, StyleSheet } from "react-native";

import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { copyToClipboard } from "../../../lib/clipboardCopy";
import {
  formatDateKeyRu,
  formatDateShortRu,
  formatIsoWeekBadge,
} from "../../../lib/formatRu";
import { useI18n } from "../../../i18n/I18nContext";
import { useTheme } from "../../../theme/ThemeContext";
import { pressScale } from "../../../theme/pressFeedback";

type Props =
  | { mode: "daily"; line: string; embeddedInPanel?: boolean }
  | { mode: "weekly"; line: string; embeddedInPanel?: boolean };

export function GsDateBadges(props: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const [flash, setFlash] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        block: { marginBottom: 12 },
        row: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "stretch",
        },
        badge: {
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 14,
          borderWidth: 1,
          maxWidth: "100%",
        },
        badgeBrand: {
          backgroundColor: theme.colors.accent,
          borderColor: theme.colors.accentDark,
          justifyContent: "center",
        },
        badgeBrandTxt: {
          color: theme.colors.white,
          fontSize: 13,
          fontWeight: "700",
        },
        badgeMain: {
          flex: 1,
          minWidth: 200,
          backgroundColor: theme.colors.bgElevated,
          borderColor: theme.colors.accent,
          borderWidth: 2,
          paddingVertical: 10,
          paddingHorizontal: 14,
        },
        mainDate: {
          fontSize: 15,
          fontWeight: "700",
          color: theme.colors.ink,
          lineHeight: 22,
        },
        mainDateEmbedded: {
          fontSize: 22,
          fontWeight: "800",
          letterSpacing: -0.5,
          lineHeight: 28,
        },
        hint: {
          marginTop: 8,
          fontSize: 15,
          fontWeight: "500",
          color: theme.colors.inkMuted,
          lineHeight: 22,
        },
        hintEmbedded: {
          marginTop: 6,
        },
        dailyPressFull: {
          alignSelf: "stretch",
          width: "100%",
          minWidth: 0,
        },
        weeklyMeta: {
          marginTop: 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          gap: 6,
        },
        weeklyMetaEmbedded: {
          gap: 8,
        },
        weeklyMetaLine: {
          fontSize: 12,
          lineHeight: 17,
          color: theme.colors.inkMuted,
        },
        weeklyMetaLineLarge: {
          fontSize: 15,
          fontWeight: "500",
          lineHeight: 22,
          color: theme.colors.inkMuted,
        },
        weeklyPress: {
          width: "100%",
          alignSelf: "stretch",
          borderRadius: 14,
          paddingVertical: 10,
          paddingHorizontal: 14,
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 2,
          borderColor: theme.colors.accent,
        },
        weeklyPressEmbedded: {
          borderWidth: 0,
          backgroundColor: "transparent",
          paddingVertical: 2,
          paddingHorizontal: 0,
        },
        flash: {
          marginTop: 8,
          fontSize: 15,
          color: theme.colors.ink,
          fontWeight: "600",
          lineHeight: 22,
        },
      }),
    [theme.colors]
  );

  const onCopy = async (value: string) => {
    const ok = await copyToClipboard(value);
    if (ok && Platform.OS === "web") {
      setFlash(true);
      setTimeout(() => setFlash(false), 1600);
    }
  };

  if (props.mode === "daily") {
    const long = formatDateKeyRu(props.line);
    const short = formatDateShortRu(props.line);
    const embedded = props.embeddedInPanel === true;
    return (
      <Box style={[styles.block, embedded && { marginBottom: 0 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.badge,
            styles.badgeMain,
            styles.dailyPressFull,
            embedded && {
              borderWidth: 0,
              backgroundColor: "transparent",
              paddingHorizontal: 0,
              paddingVertical: 4,
            },
            pressed && pressScale,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${t.dateBadges.a11yDailyCopy(long, short)}. ${t.dateBadges.dailyHint}`}
          onPress={() => void onCopy(props.line)}
        >
          <Text style={[styles.mainDate, embedded && styles.mainDateEmbedded]}>
            {long}
          </Text>
          {flash ? (
            <Text style={styles.flash}>{t.dateBadges.copyFlash}</Text>
          ) : (
            <Text style={[styles.hint, embedded && styles.hintEmbedded]}>
              {t.dateBadges.dailyHint}
            </Text>
          )}
        </Pressable>
      </Box>
    );
  }

  const { title, sub } = formatIsoWeekBadge(props.line);
  const embedded = props.embeddedInPanel === true;
  return (
    <Box style={[styles.block, embedded && { marginBottom: 0 }]}>
      <Pressable
        style={({ pressed }) => [
          styles.weeklyPress,
          embedded && styles.weeklyPressEmbedded,
          pressed && pressScale,
        ]}
        accessibilityRole="button"
        accessibilityLabel={t.dateBadges.a11yWeeklyCopy(title)}
        onPress={() => void onCopy(props.line)}
      >
        <Text style={[styles.mainDate, embedded && styles.mainDateEmbedded]}>
          {title}
        </Text>
        {flash ? (
          <Text style={styles.flash}>{t.dateBadges.copyFlash}</Text>
        ) : (
          <Box
            style={[
              styles.weeklyMeta,
              embedded && styles.weeklyMetaEmbedded,
              embedded && {
                marginTop: 6,
                paddingTop: 0,
                borderTopWidth: 0,
              },
            ]}
          >
            {sub ? (
              <Text
                style={[
                  styles.weeklyMetaLine,
                  embedded && styles.weeklyMetaLineLarge,
                ]}
              >
                {sub}
              </Text>
            ) : null}
            <Text
              style={[
                styles.weeklyMetaLine,
                embedded && styles.weeklyMetaLineLarge,
              ]}
            >
              {t.dateBadges.weeklyHint}
            </Text>
          </Box>
        )}
      </Pressable>
    </Box>
  );
}
