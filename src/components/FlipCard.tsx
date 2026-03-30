import { LinearGradient } from "expo-linear-gradient";
import type { RefObject } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type ViewStyle,
} from "react-native";

import { lgColors, lgLocations } from "../lib/linearGradientProps";
import { scrollCardBlockIntoView } from "../lib/scrollCardIntoView";
import { useI18n } from "../i18n/I18nContext";
import { useTheme } from "../theme/ThemeContext";
import { pressScale } from "../theme/pressFeedback";

type Props = {
  label: string;
  faceSource: ImageSourcePropType;
  cardName: string;
  onOpenDetail: () => void;
  snippet?: string;
  compact?: boolean;
  scrollViewRef?: RefObject<ScrollView | null>;
};

const CARD_W = 212;
const CARD_H = 338;
const DURATION = 420;
const ROW3_MAX_W = 560;

const webPerspective: ViewStyle | null =
  Platform.OS === "web"
    ? ({ perspective: 1200 } as unknown as ViewStyle)
    : null;

export function FlipCard({
  label,
  faceSource,
  cardName,
  onOpenDetail,
  snippet,
  compact = false,
  scrollViewRef,
}: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { width: winW, height: winH } = useWindowDimensions();
  const wrapRef = useRef<View>(null);
  const gloss = theme.grad.surfaceGloss;
  const spin = useRef(new Animated.Value(0)).current;
  const [faceUp, setFaceUp] = useState(false);

  const scale = useMemo(() => {
    if (!compact) return 1;
    const maxContent = Math.min(winW, ROW3_MAX_W);
    const inner = maxContent - 32 - 16;
    const cell = inner / 3;
    return Math.max(0.36, Math.min(0.9, (cell / CARD_W) * 0.94));
  }, [compact, winW]);

  const cw = Math.round(CARD_W * scale);
  const ch = Math.round(CARD_H * scale);
  const imgW = Math.round(CARD_W * 0.82 * scale);
  const imgH = Math.round(CARD_H * 0.72 * scale);
  const faceR = compact ? Math.max(10, Math.round(14 * scale)) : 16;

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
        wrap: {
          marginBottom: compact ? 10 : 22,
          width: "100%",
          maxWidth: compact ? undefined : 360,
          alignSelf: compact ? "stretch" : "center",
          minWidth: compact ? 0 : undefined,
          flexDirection: "column",
        },
        compactFaceUp: {
          width: "100%",
          minWidth: 0,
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
          borderRadius: 16,
          alignSelf: compact ? "stretch" : "center",
          width: compact ? "100%" : undefined,
        },
        perspective: {
          alignSelf: "center",
          alignItems: "center",
        },
        cube: {
          position: "relative",
        },
        face: {
          position: "absolute",
          left: 0,
          top: 0,
          overflow: "hidden",
          backfaceVisibility: "hidden",
        },
        back: {
          alignItems: "center",
          justifyContent: "center",
          borderWidth: compact ? 2 : 3,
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
          borderRadius: 10,
          borderWidth: 2,
          borderColor: "rgba(228,192,74,0.55)",
          zIndex: 1,
        },
        backMark: {
          color: theme.colors.gold,
          opacity: 0.45,
          marginBottom: 6,
          zIndex: 1,
        },
        backWord: {
          fontWeight: "700",
          letterSpacing: 4,
          color: "rgba(255,255,255,0.6)",
          textTransform: "uppercase",
          zIndex: 1,
        },
        front: {
          backgroundColor: theme.colors.bgElevated,
          borderWidth: compact ? 1 : 2,
          borderColor: theme.colors.border,
          borderTopColor: theme.colors.rimTop,
          borderBottomColor: theme.colors.rimBottom,
          transform: [{ rotateY: "180deg" }],
        },
        frontInner: {
          flex: 1,
          alignItems: "center",
          justifyContent: "flex-start",
          paddingVertical: compact ? 6 : 10,
          paddingHorizontal: compact ? 4 : 6,
        },
        frontGloss: {
          ...StyleSheet.absoluteFillObject,
          opacity: 0.35,
          pointerEvents: "none",
        },
        name: {
          marginTop: compact ? 4 : 6,
          fontSize: compact ? 13 : 15,
          fontWeight: "700",
          color: theme.colors.ink,
          textAlign: "center",
          paddingHorizontal: compact ? 2 : 6,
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
        },
        more: {
          marginTop: compact ? 8 : 12,
          alignSelf: "center",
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
    [compact, theme.colors]
  );

  const faceBox = { width: cw, height: ch, borderRadius: faceR };
  const backMarkSize = Math.round(40 * scale);
  const backWordSize = Math.max(8, Math.round(13 * scale));

  const rotate = spin.interpolate({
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
    <View ref={wrapRef} style={styles.wrap} collapsable={false}>
      <View style={[styles.labelPill, theme.shadows.chipOn]}>
        <Text style={styles.labelTxt} numberOfLines={compact ? 2 : undefined}>
          {label}
        </Text>
      </View>

      <Pressable
        onPress={flip}
        accessibilityRole="button"
        accessibilityLabel={
          faceUp ? t.flipCard.a11yFlipFaceDown : t.flipCard.a11yFlipFaceUp
        }
        style={({ pressed }) => [
          styles.hit,
          theme.shadows.cardSoft,
          pressed && pressScale,
        ]}
      >
        <View style={[styles.perspective, { width: cw }, webPerspective]}>
          <Animated.View
            style={[styles.cube, faceBox, { transform: [{ rotateY: rotate }] }]}
          >
            <View
              style={[styles.face, styles.back, faceBox]}
              accessible={false}
            >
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
              <Text style={[styles.backMark, { fontSize: backMarkSize }]}>✦</Text>
              <Text style={[styles.backWord, { fontSize: backWordSize }]}>
                {t.flipCard.backWord}
              </Text>
            </View>
            <View style={[styles.face, styles.front, faceBox]}>
              <LinearGradient
                colors={lgColors(gloss.colors)}
                locations={lgLocations(gloss.locations)}
                start={gloss.start}
                end={gloss.end}
                style={styles.frontGloss}
              />
              <View style={styles.frontInner}>
                <Image
                  source={faceSource}
                  style={{ width: imgW, height: imgH }}
                  resizeMode="contain"
                />
                <Text style={styles.name} numberOfLines={compact ? 3 : 2}>
                  {cardName}
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>
      </Pressable>

      {faceUp ? (
        <View
          style={compact ? styles.compactFaceUp : undefined}
        >
          <Text style={styles.faceTitle} accessibilityRole="header">
            {cardName}
          </Text>
          {snippet ? (
            <Text style={styles.snippet} numberOfLines={compact ? 4 : undefined}>
              {snippet}
            </Text>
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
        </View>
      ) : null}
    </View>
  );
}
