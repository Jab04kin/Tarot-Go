import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
  type TextStyle,
} from "react-native";

import { lgColors, lgLocations } from "../../lib/linearGradientProps";
import { useTheme } from "../../theme/ThemeContext";

type Props = {
  title: string;
  lead: string;
  children?: ReactNode;
};

function HeroGradientTitle({
  children,
  style,
  isDark,
}: {
  children: string;
  style: TextStyle;
  isDark: boolean;
}) {
  const shift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(shift, {
        toValue: 1,
        duration: 5200,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [shift]);

  const color = shift.interpolate({
    inputRange: [0, 0.2, 0.45, 0.7, 1],
    outputRange: isDark
      ? ["#fdf4ff", "#e9d5ff", "#d8b4fe", "#c4b5ff", "#fdf4ff"]
      : ["#fff8f4", "#e8c4b0", "#c49478", "#a87860", "#fff8f4"],
  });

  return (
    <Animated.Text
      accessibilityRole="header"
      style={[style, { color }]}
    >
      {children}
    </Animated.Text>
  );
}

export function HomeHeroText({ title, lead, children }: Props) {
  const { theme } = useTheme();
  const isDark = theme.mode === "dark";
  const hero = theme.grad.hero;
  const gloss = theme.grad.heroGloss;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        heroWrap: {
          borderRadius: 24,
          overflow: "hidden",
          marginBottom: 18,
          marginTop: 4,
        },
        hero: {
          padding: 24,
          paddingBottom: 20,
          borderRadius: 24,
          overflow: "hidden",
          borderTopWidth: 2,
          borderTopColor: isDark
            ? "rgba(255,255,255,0.12)"
            : "rgba(255,255,255,0.7)",
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderBottomWidth: 1,
          borderLeftColor: isDark
            ? "rgba(255,255,255,0.08)"
            : "rgba(90,48,32,0.14)",
          borderRightColor: isDark
            ? "rgba(255,255,255,0.06)"
            : "rgba(90,48,32,0.1)",
          borderBottomColor: isDark
            ? "rgba(0,0,0,0.35)"
            : "rgba(120,72,56,0.22)",
        },
        gloss: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: 24,
          pointerEvents: "none",
        },
        heroHead: {
          marginBottom: 12,
        },
        heroTitle: {
          fontSize: 32,
          fontWeight: "900",
          marginBottom: 8,
          letterSpacing: -0.6,
          ...(Platform.OS === "web"
            ? {
                textShadow: isDark
                  ? "0 2px 10px rgba(0,0,0,0.35)"
                  : "0 1px 6px rgba(74,38,24,0.18)",
              }
            : {
                textShadowColor: isDark
                  ? "rgba(0,0,0,0.35)"
                  : "rgba(74,38,24,0.2)",
                textShadowOffset: { width: 0, height: isDark ? 2 : 1 },
                textShadowRadius: isDark ? 8 : 5,
              }),
        },
        heroLead: {
          color: isDark
            ? "rgba(255,255,255,0.94)"
            : theme.colors.homeHeroInkMuted,
          fontSize: 16,
          lineHeight: 24,
          fontWeight: "600",
          marginBottom: 0,
        },
        heroModes: {
          marginTop: 14,
          paddingTop: 0,
          gap: 10,
        },
      }),
    [isDark, theme.colors]
  );

  const webTitleGradient =
    Platform.OS === "web"
      ? isDark
        ? ({
            backgroundImage:
              "linear-gradient(95deg, #fff7ed, #fce7f3, #e9d5ff, #c4b5ff, #a5b4fc, #fce7f3)",
            backgroundSize: "260% 100%",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            animation: "homeHeroTitleShift 6s ease-in-out infinite",
          } as TextStyle)
        : ({
            backgroundImage:
              "linear-gradient(95deg, #3d2216, #5c3224, #7a4838, #5c3224, #4a2618, #3d2216)",
            backgroundSize: "240% 100%",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            animation: "homeHeroTitleShift 6s ease-in-out infinite",
          } as TextStyle)
      : null;

  return (
    <View style={[styles.heroWrap, theme.shadows.cardFloat]}>
      <LinearGradient
        colors={lgColors(hero.colors)}
        start={hero.start}
        end={hero.end}
        style={styles.hero}
      >
        <LinearGradient
          colors={lgColors(gloss.colors)}
          locations={lgLocations(gloss.locations)}
          start={gloss.start}
          end={gloss.end}
          style={styles.gloss}
        />
        <View style={styles.heroHead}>
          {webTitleGradient ? (
            <Text
              accessibilityRole="header"
              style={[styles.heroTitle, webTitleGradient]}
            >
              {title}
            </Text>
          ) : (
            <HeroGradientTitle isDark={isDark} style={styles.heroTitle}>
              {title}
            </HeroGradientTitle>
          )}
          <Text style={styles.heroLead}>{lead}</Text>
        </View>
        {children != null ? (
          <View style={styles.heroModes}>{children}</View>
        ) : null}
      </LinearGradient>
    </View>
  );
}
