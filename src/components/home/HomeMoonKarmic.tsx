import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "@/lib/platform";

import { Text } from "@/components/ui/text";

import { useI18n } from "../../i18n/I18nContext";
import { getMoonPhaseFraction, getMoonPhaseKind } from "../../lib/moonPhase";
import { karmicOverlapCardNames } from "../../lib/karmicHint";
import { loadHistory } from "../../lib/storage";
import { MoonPhaseWidget } from "./MoonPhaseWidget";
import { MOON_SKY_GRADIENT } from "@/components/home/moonSkyColors";

export function HomeMoonKarmic() {
  const { t } = useI18n();
  const [karmic, setKarmic] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const items = await loadHistory();
      setKarmic(karmicOverlapCardNames(items));
    })();
  }, []);

  const frac = getMoonPhaseFraction();
  const kind = getMoonPhaseKind(frac);
  const moonLabel = t.home.moonPhase[kind];
  const phaseCopy = t.home.moonPhaseDescription[kind];
  const pct = Math.round(frac * 100);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        grad: {
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 16,
          marginBottom: 2,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.12)",
        },
        moonWidget: { marginBottom: 10 },
        moon: {
          fontSize: 14,
          color: "#ffffff",
          fontWeight: "600",
        },
        sub: {
          fontSize: 12,
          color: "rgba(255,255,255,0.9)",
          marginTop: 6,
          lineHeight: 20,
        },
        karmic: {
          fontSize: 13,
          color: "rgba(255,255,255,0.92)",
          marginTop: 8,
          lineHeight: 18,
        },
      }),
    []
  );

  return (
    <LinearGradient
      colors={[...MOON_SKY_GRADIENT]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.grad}
    >
      <View style={styles.moonWidget}>
        <MoonPhaseWidget phasePercent={pct} />
      </View>
      <Text style={styles.moon}>
        {t.home.moonBlockTitle}: {moonLabel} ({pct}%)
      </Text>
      <Text style={styles.sub}>{phaseCopy}</Text>
      {karmic ? (
        <Text style={styles.karmic}>{t.home.karmicMatch(karmic)}</Text>
      ) : null}
    </LinearGradient>
  );
}
