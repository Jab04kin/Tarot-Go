import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";
import { Image } from "@/components/ui/image";
import type { ImageSourcePropType } from "@/components/ui/image";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { useI18n } from "../../i18n/I18nContext";
import { appFontFamily } from "../../theme/applyTextDefaults";
import { useTheme } from "../../theme/ThemeContext";
import { pressScale } from "../../theme/pressFeedback";

const CARD_ASPECT = 338 / 212;

export type DeckProfileHighlight = "none" | "path" | "zodiac" | "both";

type Props = {
  width: number;
  faceSource: ImageSourcePropType;
  title: string;
  meta: string;
  onPress: () => void;
  accessibilityLabel: string;
  profileHighlight?: DeckProfileHighlight;
};

export function DeckCardGridItem({
  width,
  faceSource,
  title,
  meta,
  onPress,
  accessibilityLabel,
  profileHighlight = "none",
}: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const ff = appFontFamily();
  const backH = width * CARD_ASPECT;
  const titleSize = Math.round(Math.max(13, Math.min(16, width * 0.085)));
  const metaSize = Math.round(Math.max(12, Math.min(15, width * 0.076)));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        cell: { width },
        faceWrap: {
          width,
          height: backH,
          borderRadius: 10,
          overflow: "hidden",
          borderWidth: profileHighlight !== "none" ? 3 : 2,
          borderColor:
            profileHighlight !== "none"
              ? theme.colors.accent
              : theme.colors.border,
          backgroundColor: theme.colors.bgElevated,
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
        badge: {
          marginTop: 4,
          fontFamily: ff,
          fontSize: Math.max(10, metaSize - 1),
          fontWeight: "800",
          color: theme.colors.accent,
          textAlign: "center",
        },
      }),
    [theme.colors, width, backH, ff, titleSize, metaSize, profileHighlight]
  );

  const badgeLabel =
    profileHighlight === "both"
      ? t.browse.profileBoth
      : profileHighlight === "path"
        ? t.browse.profilePath
        : profileHighlight === "zodiac"
          ? t.browse.profileZodiac
          : null;

  return (
    <Box style={styles.cell}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [pressed && pressScale]}
      >
        <Box style={styles.faceWrap} accessible={false}>
          <Image
            source={faceSource}
            style={{ width, height: backH }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        </Box>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
        {badgeLabel ? (
          <Text style={styles.badge} numberOfLines={1}>
            {badgeLabel}
          </Text>
        ) : null}
      </Pressable>
    </Box>
  );
}
