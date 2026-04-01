import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Alert } from "react-native";
import { Box } from "@/components/ui/box";
import { ScrollView, type ScrollViewRef } from "@/components/ui/ScrollView";
import { TextInput } from "@/components/ui/text-input";
import { Platform, StyleSheet } from "@/lib/platform";

import { HeaderRightSoundShare } from "../components/HeaderRightSoundShare";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { CardSpreadAddButton } from "../components/CardSpreadAddButton";
import { ScreenScroll } from "../components/ScreenScroll";
import { TextPanel } from "../components/text/TextPanel";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { cardByIndex } from "../data/deck";
import { useCardImage } from "@/context/DeckContext";
import { useSoundSettings } from "@/context/SoundSettingsContext";
import { useI18n } from "../i18n/I18nContext";
import { shareMessages } from "../i18n/ru";
import { tagsFromIndices } from "../lib/cardTags";
import {
  drawAdditionalCards,
  drawWithoutReplacement,
} from "../lib/drawRandom";
import { hapticFlip } from "../lib/haptics";
import { shareMessage } from "../lib/shareMessage";
import { resolveCardText } from "../lib/cardLocale";
import { interpretTarotReadingRu } from "../lib/tarotInterpretGemini";
import { positionLabelsRu } from "../lib/positions";
import {
  getQuestionAttemptsRemaining,
  isPremiumActive,
  pushHistory,
  tryConsumeQuestionAttempt,
  updateHistoryQuestionAi,
} from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { appFontFamily } from "../theme/applyTextDefaults";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Question">;

export function QuestionScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { vibrationEnabled } = useSoundSettings();
  const { theme } = useTheme();
  const cardImage = useCardImage();
  const scrollRef = useRef<ScrollViewRef>(null);
  const lastQuestionHistoryIdRef = useRef<string | null>(null);
  const [n, setN] = useState<1 | 2 | 3>(1);
  const [q, setQ] = useState("");
  const [indices, setIndices] = useState<number[]>([]);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [premium, setPremium] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const [r, p] = await Promise.all([
        getQuestionAttemptsRemaining(),
        isPremiumActive(),
      ]);
      setAttemptsLeft(r);
      setPremium(p);
    })();
  }, []);

  useEffect(() => {
    if (indices.length === 0) return;
    setN(indices.length as 1 | 2 | 3);
  }, [indices.length]);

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
        row3: {
          flexDirection: "row",
          gap: 8,
          alignItems: "stretch",
          width: "100%",
        },
        row3Cell: { flex: 1, minWidth: 0, minHeight: 0, alignSelf: "stretch" },
        attempts: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          marginBottom: 10,
          textAlign: "center",
        },
        exhausted: {
          fontSize: 14,
          color: theme.colors.accent,
          marginBottom: 10,
          textAlign: "center",
        },
        aiBlock: {
          marginTop: 16,
          padding: 14,
          borderRadius: 12,
          backgroundColor: theme.colors.bgElevated,
        },
        aiText: {
          fontSize: 15,
          lineHeight: 22,
          color: theme.colors.ink,
        },
      }),
    [theme.colors]
  );

  const draw = () => {
    if (vibrationEnabled) void hapticFlip();
    void (async () => {
      const ok = await tryConsumeQuestionAttempt();
      if (!ok) {
        setAttemptsLeft(0);
        return;
      }
      const [remaining, p] = await Promise.all([
        getQuestionAttemptsRemaining(),
        isPremiumActive(),
      ]);
      setAttemptsLeft(remaining);
      setPremium(p);
      const drawCount = (indices.length > 0 ? indices.length : n) as 1 | 2 | 3;
      const next = drawWithoutReplacement(drawCount);
      setIndices(next);
      setAiText(null);
      const hid = await pushHistory({
        mode: "question",
        n: next.length as 1 | 2 | 3,
        indices: next,
        label: q.trim() || t.question.historyFallback,
        tags: tagsFromIndices(next),
      });
      lastQuestionHistoryIdRef.current = hid;
    })();
  };

  const spreadCount =
    indices.length > 0 ? indices.length : n;
  const labels = positionLabelsRu(
    (spreadCount >= 1 && spreadCount <= 3 ? spreadCount : 1) as 1 | 2 | 3
  );
  const cards = indices.map((i) => cardByIndex(i));

  const onAiInterpret = useCallback(() => {
    if (cards.length === 0) return;
    const historyId = lastQuestionHistoryIdRef.current;
    void (async () => {
      setAiLoading(true);
      try {
        const payload = cards.map((card, i) => {
          const ct = resolveCardText(card);
          const fortune =
            ct.fortune_telling[0] ??
            (ct.keywords.length > 0
              ? ct.keywords.slice(0, 4).join(" · ")
              : undefined);
          return {
            positionLabel: labels[i] ?? "",
            displayName: card.displayName,
            keywords: ct.keywords,
            fortuneLine: fortune,
          };
        });
        const text = await interpretTarotReadingRu({
          question: q,
          cards: payload,
        });
        setAiText(text);
        if (historyId) void updateHistoryQuestionAi(historyId, text);
      } catch (e) {
        const msg =
          e instanceof Error && e.message === "NO_GEMINI_KEY"
            ? t.question.aiNeedKey
            : e instanceof Error && e.message === "GEMINI_GEO_BLOCKED"
              ? t.question.aiGeoBlocked
              : `${t.question.aiFail}${e instanceof Error ? `: ${e.message}` : ""}`;
        Alert.alert("", msg);
      } finally {
        setAiLoading(false);
      }
    })();
  }, [cards, labels, q, t.question]);

  const onShare = useCallback(async () => {
    if (indices.length === 0) return;
    const names = indices.map((i) => cardByIndex(i).displayName).join(", ");
    await shareMessage(
      shareMessages.question({ q, n: indices.length, names })
    );
  }, [indices, q]);

  const addCard = useCallback(() => {
    if (vibrationEnabled) void hapticFlip();
    setIndices((prev) => {
      if (prev.length === 0 || prev.length >= 3) return prev;
      return [...prev, ...drawAdditionalCards(prev, 1)];
    });
    setAiText(null);
  }, [vibrationEnabled]);

  useLayoutEffect(() => {
    if (cards.length === 0) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderRightSoundShare
          onOpenSoundSettings={() => navigation.navigate("Settings")}
          settingsA11y={t.common.soundSettingsA11y}
          onShare={() => void onShare()}
          shareA11y={t.question.shareA11y}
        />
      ),
    });
  }, [
    navigation,
    cards.length,
    onShare,
    t.question.shareA11y,
    t.common.soundSettingsA11y,
  ]);

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <Box style={styles.topRule} />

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

      <Text
        style={{
          fontSize: 13,
          color: theme.colors.inkMuted,
          lineHeight: 20,
          marginBottom: 8,
          paddingHorizontal: 4,
        }}
      >
        {t.pickers.cardSpreadHint}
      </Text>
      <CardSpreadAddButton
        visible={indices.length > 0 && indices.length < 3}
        onPress={addCard}
      />

      {premium ? (
        <Text style={styles.attempts}>{t.question.attemptsPremium}</Text>
      ) : attemptsLeft !== null && attemptsLeft > 0 ? (
        <Text style={styles.attempts}>{t.question.attemptsLeft(attemptsLeft)}</Text>
      ) : attemptsLeft === 0 ? (
        <Text style={styles.exhausted}>{t.question.attemptsExhausted}</Text>
      ) : null}

      <Button
        onPress={draw}
        accessibilityLabel={t.question.drawA11y}
        className="mb-2 self-center"
        disabled={
          !premium && (attemptsLeft === null || attemptsLeft <= 0)
        }
      >
        <ButtonText>{t.question.draw}</ButtonText>
      </Button>

      {indices.length >= 2 ? (
        <Box style={styles.row3}>
          {cards.map((card, i) => {
            const ct = resolveCardText(card);
            const snippet =
              ct.fortune_telling[0] ??
              (ct.keywords.length > 0
                ? ct.keywords.slice(0, 4).join(" · ")
                : undefined);
            return (
              <Box key={`${card.img}-${i}-${indices[i]}`} style={styles.row3Cell}>
                <AnimatedTarotCard
                  compact
                  columnStretch
                  scrollViewRef={scrollRef}
                  label={labels[i] ?? ""}
                  faceSource={cardImage(card.img)}
                  cardName={card.displayName}
                  snippet={snippet}
                  onOpenDetail={() =>
                    navigation.navigate("CardDetail", { cardIndex: indices[i]! })
                  }
                />
              </Box>
            );
          })}
        </Box>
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
              faceSource={cardImage(card.img)}
              cardName={card.displayName}
              snippet={snippet}
              onOpenDetail={() =>
                navigation.navigate("CardDetail", { cardIndex: indices[i]! })
              }
            />
          );
        })
      )}

      {cards.length > 0 ? (
        <>
          <Button
            onPress={onAiInterpret}
            disabled={aiLoading}
            accessibilityLabel={t.question.aiInterpretA11y}
            className="mt-4 self-center"
          >
            <ButtonText>
              {aiLoading ? t.question.aiLoading : t.question.aiInterpret}
            </ButtonText>
          </Button>
          {aiText ? (
            <Box style={styles.aiBlock}>
              <Text selectable style={styles.aiText}>
                {aiText}
              </Text>
            </Box>
          ) : null}
        </>
      ) : null}
    </ScreenScroll>
  );
}
