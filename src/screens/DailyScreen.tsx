import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { ScrollView, type ScrollViewRef } from "@/components/ui/ScrollView";
import { StyleSheet } from "@/lib/platform";

import { CardSpreadAddButton } from "../components/CardSpreadAddButton";
import { DailyResetCountdown } from "../components/DailyResetCountdown";
import { DateBadges } from "../components/DateBadges";
import { HeaderRightSoundShare } from "../components/HeaderRightSoundShare";
import { useCardImage } from "@/context/DeckContext";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { ScreenScroll } from "../components/ScreenScroll";
import { cardByIndex, CARDS } from "../data/deck";
import { useI18n } from "../i18n/I18nContext";
import { shareMessages } from "../i18n/ru";
import { localDateKey } from "../lib/dates";
import { seededShuffleIndices } from "../lib/hash";
import { resolveCardText } from "../lib/cardLocale";
import { shareMessage } from "../lib/shareMessage";
import { positionLabelsRu } from "../lib/positions";
import {
  getDailyCardCount,
  getOrCreateInstallId,
  pushHistory,
  setDailyCardCount,
} from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Daily">;

export function DailyScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const cardImage = useCardImage();
  const panelStyles = useMemo(
    () =>
      StyleSheet.create({
        panel: {
          marginBottom: 16,
          borderRadius: 16,
          overflow: "hidden",
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        section: {
          paddingHorizontal: 14,
          paddingVertical: 14,
        },
        divider: {
          height: StyleSheet.hairlineWidth,
          backgroundColor: theme.colors.border,
        },
      }),
    [theme.colors]
  );
  const [n, setN] = useState<1 | 2 | 3>(1);
  const [line, setLine] = useState("");
  const [installId, setInstallId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const lastPushKey = useRef<string>("");
  const scrollRef = useRef<ScrollViewRef>(null);

  useEffect(() => {
    void (async () => {
      const saved = await getDailyCardCount();
      setN(saved);
      const id = await getOrCreateInstallId();
      setInstallId(id);
      setLine(localDateKey(new Date()));
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const dk = localDateKey(new Date());
      setLine((prev) => (dk !== prev ? dk : prev));
    }, 15000);
    return () => clearInterval(id);
  }, []);

  const indices = useMemo(() => {
    if (!loaded || !line || !installId) return [];
    const order = seededShuffleIndices(`${line}:${installId}`, CARDS.length);
    return order.slice(0, n);
  }, [loaded, line, n, installId]);

  useEffect(() => {
    if (!loaded || indices.length === 0) return;
    const key = `${line}-${n}-${indices.join(",")}`;
    if (lastPushKey.current === key) return;
    lastPushKey.current = key;
    void pushHistory({
      mode: "daily",
      n,
      indices,
      label: localDateKey(new Date()),
    });
  }, [loaded, indices, n, line]);

  useEffect(() => {
    if (!loaded) return;
    void setDailyCardCount(n);
  }, [loaded, n]);

  const labels = positionLabelsRu(n);
  const cards = indices.map((i) => cardByIndex(i));

  const addCard = useCallback(() => {
    setN((prev) => (prev >= 3 ? prev : ((prev + 1) as 1 | 2 | 3)));
  }, []);

  const onShare = useCallback(async () => {
    const names = indices.map((i) => cardByIndex(i).displayName).join(", ");
    await shareMessage(shareMessages.daily({ line, n, names }));
  }, [indices, line, n]);

  useLayoutEffect(() => {
    if (!loaded || cards.length === 0) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderRightSoundShare
          onOpenSoundSettings={() => navigation.navigate("Settings")}
          settingsA11y={t.common.soundSettingsA11y}
          onShare={() => void onShare()}
          shareA11y={t.daily.shareLabel}
        />
      ),
    });
  }, [
    navigation,
    loaded,
    cards.length,
    onShare,
    t.daily.shareLabel,
    t.common.soundSettingsA11y,
  ]);

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <Box style={[panelStyles.panel, theme.shadows.cardPanel]}>
        {line ? (
          <>
            <Box style={panelStyles.section}>
              <DateBadges mode="daily" line={line} embeddedInPanel />
            </Box>
            <Box style={panelStyles.divider} />
          </>
        ) : null}
        <Box style={panelStyles.section}>
          <DailyResetCountdown embedded />
        </Box>
        <Box style={panelStyles.divider} />
        <Box style={panelStyles.section}>
          <Text
            style={{
              fontSize: 13,
              color: theme.colors.inkMuted,
              lineHeight: 20,
            }}
          >
            {t.pickers.cardSpreadHint}
          </Text>
        </Box>
      </Box>
      <CardSpreadAddButton visible={n < 3} onPress={addCard} />
      {n >= 2 ? (
        <Box style={styles.row3}>
          {cards.map((card, i) => {
            const ct = resolveCardText(card);
            const snippet =
              ct.fortune_telling[0] ??
              (ct.keywords.length > 0
                ? ct.keywords.slice(0, 4).join(" · ")
                : undefined);
            return (
              <Box key={`${card.img}-${i}-${line}`} style={styles.row3Cell}>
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
              key={`${card.img}-${i}-${line}`}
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
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  row3: {
    flexDirection: "row",
    gap: 8,
    alignItems: "stretch",
    width: "100%",
  },
  row3Cell: { flex: 1, minWidth: 0, minHeight: 0, alignSelf: "stretch" },
});
