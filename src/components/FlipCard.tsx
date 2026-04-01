import type { RefObject } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";

import { Box } from "@/components/ui/box";
import { Image } from "@/components/ui/image";
import type { ImageSourcePropType } from "@/components/ui/image";
import { Image as RNImage } from "react-native";
import type { ImageStyle } from "react-native";
import {
  ScrollView,
  type ScrollViewRef,
} from "@/components/ui/ScrollView";
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from "@/lib/platform";
import type { ViewStyle } from "@/lib/platform";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { useDeck } from "@/context/DeckContext";
import { useSoundSettings } from "@/context/SoundSettingsContext";
import { deckBackByDeckId } from "../data/deckImageMaps";
import { hapticFlip } from "../lib/haptics";
import { scrollCardBlockIntoView } from "../lib/scrollCardIntoView";
import { useI18n } from "../i18n/I18nContext";
import { WEB_APP_MAX_WIDTH } from "../theme/layout";
import { useTheme } from "../theme/ThemeContext";
import { pressScale } from "../theme/pressFeedback";

type Props = {
  label: string;
  faceSource: ImageSourcePropType;
  cardName: string;
  onOpenDetail: () => void;
  snippet?: string;
  compact?: boolean;
  /** Ряд из 3 карт: одинаковая высота колонок, «Подробнее» внизу в одну линию */
  columnStretch?: boolean;
  scrollViewRef?: RefObject<ScrollViewRef | null>;
};

const CARD_W = 212;
const CARD_H = 338;
const DURATION = 420;
const webPerspective: ViewStyle | null =
  Platform.OS === "web"
    ? ({ perspective: 1200 } as unknown as ViewStyle)
    : null;

function flipCardSourceUri(source: ImageSourcePropType): string | undefined {
  if (typeof source === "number") {
    return RNImage.resolveAssetSource(source)?.uri;
  }
  if (
    typeof source === "object" &&
    source !== null &&
    !Array.isArray(source) &&
    "uri" in source
  ) {
    const u = (source as { uri?: string }).uri;
    if (typeof u === "string") return u;
  }
  return undefined;
}

function normalizeSnippet(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function FlipCardFaceImg({
  source,
  style,
  resizeMode,
}: {
  source: ImageSourcePropType;
  style: ImageStyle;
  resizeMode: "cover" | "contain";
}) {
  if (Platform.OS === "web") {
    const uri = flipCardSourceUri(source);
    if (uri) {
      const flat = StyleSheet.flatten(style) as ImageStyle;
      return (
        <img
          alt=""
          draggable={false}
          src={uri}
          style={{
            display: "block",
            width: flat.width as number,
            height: flat.height as number,
            borderRadius: flat.borderRadius as number | undefined,
            objectFit: resizeMode,
            objectPosition: "center",
            ...(typeof flat.borderWidth === "number" &&
              flat.borderColor != null && {
                borderWidth: flat.borderWidth,
                borderStyle: "solid",
                borderColor: String(flat.borderColor),
              }),
          }}
        />
      );
    }
  }
  return <Image source={source} resizeMode={resizeMode} style={style} />;
}

export function FlipCard({
  label,
  faceSource,
  cardName,
  onOpenDetail,
  snippet,
  compact = false,
  columnStretch = false,
  scrollViewRef,
}: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { deckId } = useDeck();
  const { playFlipSound, vibrationEnabled } = useSoundSettings();
  const { width: winW, height: winH } = useWindowDimensions();
  const wrapRef = useRef<ComponentRef<typeof Box>>(null);
  const spin = useRef(new Animated.Value(0)).current;
  const [faceUp, setFaceUp] = useState(false);

  const scale = useMemo(() => {
    if (!compact) return 1;
    const maxContent = Math.min(winW, WEB_APP_MAX_WIDTH);
    const inner = maxContent - 32 - 16;
    const cell = inner / 3;
    return Math.max(0.36, Math.min(0.9, (cell / CARD_W) * 0.94));
  }, [compact, winW]);

  const cw = Math.round(CARD_W * scale);
  const ch = Math.round(CARD_H * scale);
  const faceR = compact ? Math.max(10, Math.round(14 * scale)) : 16;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          marginBottom: compact ? 10 : 22,
          width: "100%",
          maxWidth: compact ? undefined : 360,
          alignSelf:
            compact && columnStretch ? "stretch" : compact ? "flex-start" : "center",
          minWidth: compact ? 0 : undefined,
          flexDirection: "column",
          ...(compact && columnStretch
            ? { flex: 1, minHeight: 0, alignSelf: "stretch" as const }
            : {}),
        },
        compactFaceUp: {
          width: "100%",
          minWidth: 0,
          flexShrink: 0,
          alignItems: "stretch",
        },
        compactFaceUpStretch: {
          width: "100%",
          flex: 1,
          minHeight: 0,
          alignItems: "stretch",
          justifyContent: "flex-start",
        },
        snippetGrow: {
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          width: "100%",
        },
        snippetScroll: {
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          width: "100%",
          maxWidth: "100%",
        },
        snippetScrollContent: {
          flexGrow: 1,
          paddingBottom: 4,
        },
        snippetStretch: {
          marginTop: 6,
          fontSize: 13,
          fontWeight: "600",
          color: theme.colors.inkMuted,
          lineHeight: 19,
          textAlign: "left",
          paddingHorizontal: 2,
          width: "100%",
          maxWidth: "100%",
          ...(Platform.OS === "web"
            ? ({ wordBreak: "break-word", hyphens: "none" } as const)
            : {}),
        },
        labelPill: {
          alignSelf: "center",
          paddingHorizontal: compact ? 6 : 14,
          paddingVertical: compact ? 4 : 6,
          borderRadius: 999,
          backgroundColor: theme.colors.accentSoft,
          borderWidth: 1,
          borderColor: theme.colors.accent,
          marginBottom: compact ? 6 : 10,
          maxWidth: "100%",
        },
        labelTxt: {
          fontSize: compact ? 11 : 12,
          fontWeight: "800",
          color: theme.colors.accent,
          textTransform: "uppercase",
          letterSpacing: compact ? 0.45 : 0.8,
          textAlign: "center",
        },
        hit: {
          borderRadius: 14,
          alignSelf: "center",
          width: compact ? "100%" : undefined,
          flexShrink: 0,
          ...(Platform.OS === "web"
            ? { overflow: "visible" as const }
            : {}),
        },
        perspective: {
          alignSelf: "center",
          alignItems: "center",
          overflow: Platform.OS === "web" ? "visible" : "hidden",
        },
        cube: {
          position: "relative",
          ...(Platform.OS === "web"
            ? ({ transformStyle: "preserve-3d" } as ViewStyle)
            : {}),
        },
        face: {
          position: "absolute",
          left: 0,
          top: 0,
          overflow: "hidden",
          backfaceVisibility: "hidden",
        },
        back: {
          borderWidth: compact ? 2 : 3,
          borderColor: theme.colors.border,
        },
        front: {
          transform: [{ rotateY: "180deg" }],
        },
        faceTitle: {
          marginTop: compact ? 8 : 14,
          fontSize: compact ? 15 : 19,
          fontWeight: "800",
          color: theme.colors.ink,
          textAlign: "center",
          paddingHorizontal: compact ? 4 : 12,
          letterSpacing: 0.2,
        },
        snippet: {
          marginTop: compact ? 6 : 8,
          fontSize: compact ? 15 : 14,
          fontWeight: compact ? "600" : "500",
          color: theme.colors.inkMuted,
          lineHeight: compact ? 22 : 21,
          textAlign: "center",
          paddingHorizontal: compact ? 4 : 8,
          ...(compact && columnStretch ? { flexShrink: 1 } : {}),
        },
        more: {
          marginTop: compact && columnStretch ? 8 : compact ? 8 : 12,
          alignSelf: "center",
          flexShrink: 0,
          paddingHorizontal: compact ? 14 : 22,
          paddingVertical: compact ? 10 : 12,
          backgroundColor: theme.colors.bgElevated,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: theme.colors.accent,
        },
        moreTxt: {
          color: theme.colors.ink,
          fontWeight: "700",
          fontSize: compact ? 14 : 15,
          textAlign: "center",
        },
      }),
    [columnStretch, compact, theme.colors]
  );

  const faceBox = { width: cw, height: ch, borderRadius: faceR };
  const backSource = deckBackByDeckId[deckId];
  const cardImgRect = useMemo(
    () => ({
      width: cw,
      height: ch,
      borderRadius: faceR,
    }),
    [cw, ch, faceR]
  );
  const backUri =
    Platform.OS === "web" ? flipCardSourceUri(backSource) : undefined;

  const rotateFront = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });
  const rotateBack = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const prevFaceUp = useRef(faceUp);
  useLayoutEffect(() => {
    if (faceUp && !prevFaceUp.current && scrollViewRef?.current) {
      scrollCardBlockIntoView(scrollViewRef, wrapRef, winH);
    }
    prevFaceUp.current = faceUp;
  }, [faceUp, scrollViewRef, winH]);

  const flip = () => {
    if (vibrationEnabled) void hapticFlip();
    playFlipSound();
    const next = faceUp ? 0 : 1;
    Animated.timing(spin, {
      toValue: next,
      duration: DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      if (finished) setFaceUp(next === 1);
    });
  };

  return (
    <Box
      ref={wrapRef}
      style={styles.wrap}
      {...(Platform.OS !== "web" ? { collapsable: false } : {})}
    >
      {label.trim().length > 0 ? (
        <Box style={[styles.labelPill, theme.shadows.chipOn]}>
          <Text style={styles.labelTxt} numberOfLines={compact ? 2 : undefined}>
            {label}
          </Text>
        </Box>
      ) : null}

      <Pressable
        onPress={flip}
        accessibilityRole="button"
        accessibilityLabel={
          faceUp ? t.flipCard.a11yFlipFaceDown : t.flipCard.a11yFlipFaceUp
        }
        style={({ pressed }) => [
          styles.hit,
          !compact && theme.shadows.cardSoft,
          pressed && pressScale,
        ]}
      >
        <View
          style={[styles.perspective, { width: cw, height: ch }, webPerspective]}
        >
          {Platform.OS === "web" ? (
            <Animated.View
              style={[styles.cube, faceBox, { transform: [{ rotateY: rotateBack }] }]}
            >
              {backUri ? (
                <img
                  alt=""
                  draggable={false}
                  src={backUri}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    display: "block",
                    width: cw,
                    height: ch,
                    borderRadius: faceR,
                    borderWidth: compact ? 2 : 3,
                    borderStyle: "solid",
                    borderColor: theme.colors.border,
                    objectFit: "cover",
                    objectPosition: "center",
                    backfaceVisibility: "hidden",
                    overflow: "hidden",
                  }}
                />
              ) : (
                <Image
                  accessible={false}
                  source={backSource}
                  resizeMode="cover"
                  style={[styles.face, styles.back, faceBox]}
                />
              )}
              <View style={[styles.face, styles.front, faceBox]}>
                <FlipCardFaceImg
                  source={faceSource}
                  resizeMode="contain"
                  style={cardImgRect}
                />
              </View>
            </Animated.View>
          ) : (
            <View style={[{ position: "relative" }, faceBox]}>
              <Animated.View
                style={[
                  styles.face,
                  styles.back,
                  faceBox,
                  { backfaceVisibility: "hidden", transform: [{ rotateY: rotateBack }] },
                ]}
              >
                <Image
                  accessible={false}
                  source={backSource}
                  resizeMode="cover"
                  style={[{ width: cw, height: ch, borderRadius: faceR }]}
                />
              </Animated.View>
              <Animated.View
                style={[
                  styles.face,
                  faceBox,
                  { backfaceVisibility: "hidden", transform: [{ rotateY: rotateFront }] },
                ]}
              >
                <FlipCardFaceImg
                  source={faceSource}
                  resizeMode="contain"
                  style={cardImgRect}
                />
              </Animated.View>
            </View>
          )}
        </View>
      </Pressable>

      {faceUp ? (
        <Box
          style={
            compact && columnStretch
              ? styles.compactFaceUpStretch
              : compact
                ? styles.compactFaceUp
                : undefined
          }
        >
          <Text style={styles.faceTitle} accessibilityRole="header">
            {cardName}
          </Text>
          {snippet ? (
            compact && columnStretch ? (
              <ScrollView
                style={styles.snippetScroll}
                contentContainerStyle={styles.snippetScrollContent}
                showsVerticalScrollIndicator
                nestedScrollEnabled
              >
                <Text style={styles.snippetStretch}>
                  {normalizeSnippet(snippet)}
                </Text>
              </ScrollView>
            ) : (
              <Text
                style={styles.snippet}
                numberOfLines={compact ? 4 : undefined}
              >
                {normalizeSnippet(snippet)}
              </Text>
            )
          ) : compact && columnStretch ? (
            <Box style={styles.snippetGrow} />
          ) : null}
          <Pressable
            style={({ pressed }) => [
              styles.more,
              pressed && pressScale,
            ]}
            onPress={onOpenDetail}
            accessibilityRole="button"
            accessibilityLabel={t.flipCard.moreA11y}
          >
            <Text style={styles.moreTxt}>{t.flipCard.more}</Text>
          </Pressable>
        </Box>
      ) : null}
    </Box>
  );
}
