import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import {
  Platform,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

import { lgColors, lgLocations } from "../../../lib/linearGradientProps";
import { useTheme } from "../../../theme/ThemeContext";
import { pressScale } from "../../../theme/pressFeedback";

type Props = {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export function GsAppButton({
  label,
  onPress,
  accessibilityLabel,
  style,
  textStyle,
}: Props) {
  const { theme } = useTheme();
  const btn = theme.grad.button;
  const gloss = theme.grad.surfaceGloss;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        grad: {
          position: "relative",
          paddingHorizontal: 28,
          paddingVertical: 14,
          borderRadius: 18,
          overflow: "hidden",
          borderTopWidth: 2,
          borderTopColor: "rgba(255,255,255,0.42)",
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderBottomWidth: 2,
          borderLeftColor: "rgba(255,255,255,0.2)",
          borderRightColor: "rgba(0,0,0,0.12)",
          borderBottomColor: "rgba(0,0,0,0.22)",
        },
        gloss: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: 18,
          pointerEvents: "none",
        },
        btnTxt: {
          color: "#fff",
          fontWeight: "800",
          fontSize: 16,
          textAlign: "center",
          ...(Platform.OS === "web"
            ? { textShadow: "0 1px 3px rgba(0,0,0,0.35)" }
            : {
                textShadowColor: "rgba(0,0,0,0.35)",
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 3,
              }),
          zIndex: 1,
        },
      }),
    []
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        { alignSelf: "center" },
        pressed && pressScale,
        style,
      ]}
    >
      <LinearGradient
        colors={lgColors(btn.colors)}
        start={btn.start}
        end={btn.end}
        style={[styles.grad, theme.shadows.button]}
      >
        <LinearGradient
          colors={lgColors(gloss.colors)}
          locations={lgLocations(gloss.locations)}
          start={gloss.start}
          end={gloss.end}
          style={styles.gloss}
        />
        <Text style={[styles.btnTxt, textStyle]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}
