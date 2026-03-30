import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useI18n } from "../../i18n/I18nContext";
import { lgColors, lgLocations } from "../../lib/linearGradientProps";
import { appFontFamily } from "../../theme/applyTextDefaults";
import { useTheme } from "../../theme/ThemeContext";
import { pressScale } from "../../theme/pressFeedback";

const CARD_ASPECT = 338 / 212;

type Props = {
  width: number;
  title: string;
  meta: string;
  onPress: () => void;
  accessibilityLabel: string;
};

export function DeckCardGridItem({
  width,
  title,
  meta,
  onPress,
  accessibilityLabel,
}: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const ff = appFontFamily();
  const gloss = theme.grad.surfaceGloss;
  const backH = width * CARD_ASPECT;
  const titleSize = Math.round(Math.max(13, Math.min(16, width * 0.085)));
  const metaSize = Math.round(Math.max(12, Math.min(15, width * 0.076)));

  const backGrad = useMemo(
    () =>
      theme.mode === "dark"
        ? (["#403060", theme.colors.cardBack, "#0a0610"] as const)
        : (["#8a5044", theme.colors.cardBack, "#140c0a"] as const),
    [theme.mode, theme.colors.cardBack]
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        cell: { width },
        back: {
          width,
          height: backH,
          borderRadius: 10,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 2,
          borderColor: theme.colors.gold,
          borderTopColor: "rgba(255,220,140,0.95)",
          borderBottomColor: "rgba(160,120,40,0.9)",
        },
        backGloss: {
          ...StyleSheet.absoluteFillObject,
          opacity: 0.5,
          pointerEvents: "none",
        },
        backFrame: {
          position: "absolute",
          left: "8%",
          right: "8%",
          top: "10%",
          bottom: "10%",
          borderRadius: 6,
          borderWidth: 1.5,
          borderColor: "rgba(228,192,74,0.55)",
          zIndex: 1,
        },
        backMark: {
          fontFamily: ff,
          fontSize: Math.max(14, width * 0.1),
          color: theme.colors.gold,
          opacity: 0.45,
          marginBottom: 2,
          zIndex: 1,
        },
        backWord: {
          fontFamily: ff,
          fontSize: Math.max(8, width * 0.07),
          fontWeight: "700",
          letterSpacing: 2,
          color: "rgba(255,255,255,0.6)",
          textTransform: "uppercase",
          zIndex: 1,
        },
        title: {
          marginTop: 10,
          fontFamily: ff,
          fontSize: titleSize,
          fontWeight: "700",
          color: theme.colors.ink,
          textAlign: "center",
          lineHeight: titleSize + 4,
        },
        meta: {
          marginTop: 5,
          fontFamily: ff,
          fontSize: metaSize,
          fontWeight: "600",
          color: theme.colors.accent,
          textAlign: "center",
          lineHeight: metaSize + 3,
          opacity: 0.92,
        },
      }),
    [theme.colors, width, backH, ff, titleSize, metaSize]
  );

  return (
    <View style={styles.cell}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [pressed && pressScale]}
      >
        <View style={styles.back} accessible={false}>
          <LinearGradient
            colors={lgColors([...backGrad])}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <LinearGradient
            colors={lgColors(gloss.colors)}
            locations={lgLocations(gloss.locations)}
            start={gloss.start}
            end={gloss.end}
            style={styles.backGloss}
          />
          <View style={styles.backFrame} />
          <Text style={styles.backMark}>✦</Text>
          <Text style={styles.backWord}>{t.flipCard.backWord}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </Pressable>
    </View>
  );
}
