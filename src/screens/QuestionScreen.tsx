import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, TextInput, View } from "react-native";

import { HeaderShareIconButton } from "../components/HeaderShareIconButton";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { CardCountPicker } from "../components/CardCountPicker";
import { ScreenScroll } from "../components/ScreenScroll";
import { TextPanel } from "../components/text/TextPanel";
import { AppButton } from "../components/ui/AppButton";
import { cardByIndex } from "../data/deck";
import { getCardImageSource } from "../data/cardImages";
import { useI18n } from "../i18n/I18nContext";
import { shareMessages } from "../i18n/ru";
import { drawWithoutReplacement } from "../lib/drawRandom";
import { shareMessage } from "../lib/shareMessage";
import { resolveCardText } from "../lib/cardLocale";
import { positionLabelsRu } from "../lib/positions";
import { pushHistory } from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { appFontFamily } from "../theme/applyTextDefaults";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Question">;

export function QuestionScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const [n, setN] = useState<1 | 2 | 3>(1);
  const [q, setQ] = useState("");
  const [indices, setIndices] = useState<number[]>([]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingTop: 12, paddingBottom: 40 },
        topRule: {
          height: 4,
          borderRadius: 3,
          backgroundColor: theme.colors.accent,
          marginBottom: 14,
          width: 48,
          alignSelf: "center",
        },
        input: {
          minHeight: 104,
          borderWidth: 0,
          borderRadius: 12,
          paddingHorizontal: 4,
          paddingVertical: 10,
          fontSize: 16,
          lineHeight: 24,
          fontFamily: appFontFamily(),
          fontWeight: "500",
          color: theme.colors.ink,
          backgroundColor: "transparent",
          ...(Platform.OS === "web"
            ? ({ outlineStyle: "none" } as object)
            : {}),
        },
        btnSpacing: { marginBottom: 8 },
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
      mode: "question",
      n,
      indices: next,
      label: q.trim() || t.question.historyFallback,
    });
  };

  const labels = positionLabelsRu(n);
  const cards = indices.map((i) => cardByIndex(i));

  const onShare = useCallback(async () => {
    if (indices.length === 0) return;
    const names = indices.map((i) => cardByIndex(i).displayName).join(", ");
    await shareMessage(shareMessages.question({ q, n, names }));
  }, [indices, q, n]);

  useLayoutEffect(() => {
    if (cards.length === 0) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderShareIconButton
          onPress={() => void onShare()}
          accessibilityLabel={t.question.shareA11y}
        />
      ),
    });
  }, [navigation, cards.length, onShare, t.question.shareA11y]);

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <View style={styles.topRule} />

      <TextPanel
        title={t.question.panelTitle}
        hint={t.question.panelHint}
      >
        <TextInput
          style={styles.input}
          placeholder={t.question.placeholder}
          placeholderTextColor={theme.colors.inkMuted}
          value={q}
          onChangeText={setQ}
          multiline
          textAlignVertical="top"
        />
      </TextPanel>

      <CardCountPicker
        value={n}
        onChange={setN}
        choices={[1, 3] as const}
      />

      <AppButton
        label={t.question.draw}
        onPress={draw}
        accessibilityLabel={t.question.drawA11y}
        style={styles.btnSpacing}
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
