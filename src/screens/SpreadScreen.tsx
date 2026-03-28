import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { HeaderShareIconButton } from "../components/HeaderShareIconButton";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { CardCountPicker } from "../components/CardCountPicker";
import { ScreenScroll } from "../components/ScreenScroll";
import { AppButton } from "../components/ui/AppButton";
import { cardByIndex } from "../data/deck";
import { useI18n } from "../i18n/I18nContext";
import { shareMessages } from "../i18n/ru";
import { getCardImageSource } from "../data/cardImages";
import { drawWithoutReplacement } from "../lib/drawRandom";
import { shareMessage } from "../lib/shareMessage";
import { positionLabelsRu } from "../lib/positions";
import { resolveCardText } from "../lib/cardLocale";
import { pushHistory } from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Spread">;

export function SpreadScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const [n, setN] = useState<1 | 2 | 3>(3);
  const [indices, setIndices] = useState<number[]>([]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingBottom: 40 },
        sub: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          marginBottom: 8,
          lineHeight: 20,
        },
        primaryBtn: { marginBottom: 8 },
        row3: {
          flexDirection: "row",
          gap: 8,
          alignItems: "flex-start",
          width: "100%",
        },
        row3Cell: { flex: 1, minWidth: 0, alignSelf: "flex-start" },
      }),
    [theme.colors]
  );

  const draw = () => {
    const next = drawWithoutReplacement(n);
    setIndices(next);
    void pushHistory({
      mode: "spread",
      n,
      indices: next,
      label: t.spread.historyLabel,
    });
  };

  const labels = positionLabelsRu(n);
  const cards = indices.map((i) => cardByIndex(i));

  const onShare = useCallback(async () => {
    if (indices.length === 0) return;
    const names = indices.map((i) => cardByIndex(i).displayName).join(", ");
    await shareMessage(shareMessages.spread({ n, names }));
  }, [indices, n]);

  useLayoutEffect(() => {
    if (cards.length === 0) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderShareIconButton
          onPress={() => void onShare()}
          accessibilityLabel={t.spread.share}
        />
      ),
    });
  }, [navigation, cards.length, onShare, t.spread.share]);

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <Text style={styles.sub}>{t.spread.intro}</Text>
      <CardCountPicker value={n} onChange={setN} />
      <AppButton
        label={t.spread.newSpread}
        onPress={draw}
        style={styles.primaryBtn}
      />
      {n === 3 ? (
        <View style={styles.row3}>
          {cards.map((card, i) => {
            const ct = resolveCardText(card);
            const snippet =
              ct.fortune_telling[0] ??
              (ct.keywords.length > 0
                ? ct.keywords.slice(0, 4).join(" · ")
                : undefined);
            return (
              <View key={`${card.img}-${i}-${indices[i]}`} style={styles.row3Cell}>
                <AnimatedTarotCard
                  compact
                  scrollViewRef={scrollRef}
                  label={labels[i] ?? ""}
                  faceSource={getCardImageSource(card.img)}
                  cardName={card.displayName}
                  snippet={snippet}
                  onOpenDetail={() =>
                    navigation.navigate("CardDetail", { cardIndex: indices[i]! })
                  }
                />
              </View>
            );
          })}
        </View>
      ) : (
        cards.map((card, i) => {
          const ct = resolveCardText(card);
          const snippet =
            ct.fortune_telling[0] ??
            (ct.keywords.length > 0
              ? ct.keywords.slice(0, 4).join(" · ")
              : undefined);
          return (
            <AnimatedTarotCard
              key={`${card.img}-${i}-${indices[i]}`}
              scrollViewRef={scrollRef}
              label={labels[i] ?? ""}
              faceSource={getCardImageSource(card.img)}
              cardName={card.displayName}
              snippet={snippet}
              onOpenDetail={() =>
                navigation.navigate("CardDetail", { cardIndex: indices[i]! })
              }
            />
          );
        })
      )}
    </ScreenScroll>
  );
}
