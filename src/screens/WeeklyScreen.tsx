import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Box } from "@/components/ui/box";
import { ScrollView, type ScrollViewRef } from "@/components/ui/ScrollView";
import { StyleSheet } from "@/lib/platform";

import { HeaderRightSoundShare } from "../components/HeaderRightSoundShare";
import { CardSpreadAddButton } from "../components/CardSpreadAddButton";
import { DateBadges } from "../components/DateBadges";
import { WeeklyResetCountdown } from "../components/WeeklyResetCountdown";
import { ScreenScroll } from "../components/ScreenScroll";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { cardByIndex, CARDS } from "../data/deck";
import { useCardImage } from "@/context/DeckContext";
import { Text } from "@/components/ui/text";

import { useI18n } from "../i18n/I18nContext";
import { shareMessages } from "../i18n/ru";
import { isoWeekKey } from "../lib/dates";
import { seededShuffleIndices } from "../lib/hash";
import { shareMessage } from "../lib/shareMessage";
import { resolveCardText } from "../lib/cardLocale";
import { positionLabelsRu } from "../lib/positions";
import {
  getOrCreateInstallId,
  getWeeklyCardCount,
  pushHistory,
  setWeeklyCardCount,
} from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Weekly">;

export function WeeklyScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const cardImage = useCardImage();
  const panelStyles = useMemo(
    () =>
      StyleSheet.create({
        panel: {
          marginBottom: 16,
          borderRadius: 14,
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
  const [indices, setIndices] = useState<number[]>([]);
  const [weekLine, setWeekLine] = useState("");
  const [loaded, setLoaded] = useState(false);
  const lastPushKey = useRef<string>("");
  const scrollRef = useRef<ScrollViewRef>(null);

  useEffect(() => {
    void (async () => {
      const saved = await getWeeklyCardCount();
      setN(saved);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    void (async () => {
      await setWeeklyCardCount(n);
      const installId = await getOrCreateInstallId();
      const now = new Date();
      const wk = isoWeekKey(now);
      setWeekLine(wk);
      const order = seededShuffleIndices(`${wk}:${installId}`, CARDS.length);
      setIndices(order.slice(0, n));
    })();
  }, [loaded, n]);

  useEffect(() => {
    if (!loaded || indices.length === 0) return;
    const wk = isoWeekKey(new Date());
    const key = `${wk}-${n}-${indices.join(",")}`;
    if (lastPushKey.current === key) return;
    lastPushKey.current = key;
    void pushHistory({
      mode: "weekly",
      n,
      indices,
      label: wk,
    });
  }, [loaded, indices, n]);

  const labels = positionLabelsRu(n);
  const cards = indices.map((i) => cardByIndex(i));

  const onShare = useCallback(async () => {
    const names = indices.map((i) => cardByIndex(i).displayName).join(", ");
    await shareMessage(shareMessages.weekly({ weekLine, n, names }));
  }, [indices, weekLine, n]);

  const addCard = useCallback(() => {
    setN((prev) => (prev >= 3 ? prev : ((prev + 1) as 1 | 2 | 3)));
  }, []);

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
          shareA11y={t.weekly.shareLabel}
        />
      ),
    });
  }, [
    navigation,
    loaded,
    cards.length,
    onShare,
    t.weekly.shareLabel,
    t.common.soundSettingsA11y,
  ]);

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <Box style={[panelStyles.panel, theme.shadows.cardPanel]}>
        {weekLine ? (
          <>
            <Box style={panelStyles.section}>
              <DateBadges
                mode="weekly"
                line={weekLine}
                embeddedInPanel
              />
            </Box>
            <Box style={panelStyles.divider} />
          </>
        ) : null}
        <Box style={panelStyles.section}>
          <WeeklyResetCountdown embedded />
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
              <Box key={`${card.img}-${i}`} style={styles.row3Cell}>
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
              key={`${card.img}-${i}`}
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
