import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { HeaderShareIconButton } from "../components/HeaderShareIconButton";
import { CardCountPicker } from "../components/CardCountPicker";
import { DateBadges } from "../components/DateBadges";
import { ScreenScroll } from "../components/ScreenScroll";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { cardByIndex, CARDS } from "../data/deck";
import { getCardImageSource } from "../data/cardImages";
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
  const [indices, setIndices] = useState<number[]>([]);
  const [weekLine, setWeekLine] = useState("");
  const [loaded, setLoaded] = useState(false);
  const lastPushKey = useRef<string>("");
  const scrollRef = useRef<ScrollView>(null);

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

  useLayoutEffect(() => {
    if (!loaded || cards.length === 0) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderShareIconButton
          onPress={() => void onShare()}
          accessibilityLabel={t.weekly.shareLabel}
        />
      ),
    });
  }, [navigation, loaded, cards.length, onShare, t.weekly.shareLabel]);

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <View style={[panelStyles.panel, theme.shadows.cardPanel]}>
        {weekLine ? (
          <>
            <View style={panelStyles.section}>
              <DateBadges
                mode="weekly"
                line={weekLine}
                embeddedInPanel
              />
            </View>
            <View style={panelStyles.divider} />
          </>
        ) : null}
        <View style={panelStyles.section}>
          <CardCountPicker embedded value={n} onChange={setN} />
        </View>
      </View>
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
              <View key={`${card.img}-${i}`} style={styles.row3Cell}>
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
              key={`${card.img}-${i}`}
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

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  row3: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    width: "100%",
  },
  row3Cell: { flex: 1, minWidth: 0, alignSelf: "flex-start" },
});
