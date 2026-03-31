import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useMemo, useState } from "react";

import { useRegisterHeaderSoundSettingsButton } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import { FlatList } from "@/components/ui/FlatList";
import { Box } from "@/components/ui/box";
import { Platform, StyleSheet, useWindowDimensions } from "@/lib/platform";
import { Text } from "@/components/ui/text";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrowseListHeader } from "../components/browse/BrowseListHeader";
import {
  DeckCardGridItem,
  type DeckProfileHighlight,
} from "../components/browse/DeckCardGridItem";
import { DeckSearchBar } from "../components/browse/DeckSearchBar";
import type { SuitFilterValue } from "../components/browse/SuitFilterChips";

const SUIT_ORDER = ["Wands", "Cups", "Swords", "Pentacles"] as const;
const ELEMENT_ORDER = ["Fire", "Water", "Air", "Earth"] as const;
const ELEMENT_TO_SUIT: Record<
  (typeof ELEMENT_ORDER)[number],
  (typeof SUIT_ORDER)[number]
> = {
  Fire: "Wands",
  Water: "Cups",
  Air: "Swords",
  Earth: "Pentacles",
};
import { FilterChipButton } from "../components/ui/FilterChipButton";
import { CARDS } from "../data/deck";
import { useCardImage } from "../context/DeckContext";
import { useI18n } from "../i18n/I18nContext";
import {
  browseGridMetaRu,
  cardMatchesKeywordOrTag,
  resolveCardText,
} from "../lib/cardLocale";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { appFontFamily } from "../theme/applyTextDefaults";
import { screen, webContentMax, WEB_APP_MAX_WIDTH } from "../theme/layout";
import { useUser } from "../context/UserContext";
import { useTheme } from "../theme/ThemeContext";

function deckProfileHighlight(
  index: number,
  lifePath: number | null,
  zodiac: number | null
): DeckProfileHighlight {
  const lp = lifePath !== null && lifePath === index;
  const zd = zodiac !== null && zodiac === index;
  if (lp && zd) return "both";
  if (lp) return "path";
  if (zd) return "zodiac";
  return "none";
}

type Props = NativeStackScreenProps<RootStackParamList, "Browse">;

const GRID_GAP = 10;
const GRID_COLS = 3;
const H_PAD = 16;
export function BrowseScreen({ navigation, route }: Props) {
  useRegisterHeaderSoundSettingsButton(navigation);
  const { t } = useI18n();
  const { theme } = useTheme();
  const cardImage = useCardImage();
  const { lifePathDeckIndex, zodiacDeckIndex } = useUser();
  const { width: winW } = useWindowDimensions();
  const cellW = useMemo(() => {
    const contentW =
      Platform.OS === "web" ? Math.min(winW, WEB_APP_MAX_WIDTH) : winW;
    const inner = contentW - H_PAD * 2;
    return (inner - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS;
  }, [winW]);

  const filters = useMemo(
    (): { key: string; label: string; pred: (a: string) => boolean }[] => [
      { key: "all", label: t.browse.filterAll, pred: () => true },
      {
        key: "major",
        label: t.browse.filterMajor,
        pred: (arc) => arc === "Major Arcana",
      },
      {
        key: "minor",
        label: t.browse.filterMinor,
        pred: (arc) => arc === "Minor Arcana",
      },
    ],
    [t.browse]
  );
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [searchFocused, setSearchFocused] = useState(false);
  const [exactToken, setExactToken] = useState<string | null>(null);
  const [suitFilter, setSuitFilter] = useState<SuitFilterValue>(null);

  useEffect(() => {
    const kw = route.params?.keyword;
    if (kw != null && String(kw).length > 0) {
      setQ(String(kw));
      setExactToken(String(kw).toLowerCase().trim());
    }
    const su = route.params?.suit;
    if (
      su === "Wands" ||
      su === "Cups" ||
      su === "Swords" ||
      su === "Pentacles"
    ) {
      setSuitFilter(su);
    }
  }, [route.params?.keyword, route.params?.suit]);

  const data = useMemo(() => {
    const f = filters.find((x) => x.key === filter)?.pred ?? (() => true);
    const qq = q.trim().toLowerCase();
    return CARDS.map((c, index) => ({ c, index })).filter(({ c }) => {
      if (!f(c.arcana)) return false;
      if (suitFilter && c.suit !== suitFilter) return false;
      if (exactToken) {
        return cardMatchesKeywordOrTag(c, exactToken);
      }
      if (!qq) return true;
      const t = resolveCardText(c);
      const kws = t.keywords.join(" ");
      const tags = t.tags.join(" ");
      const blob =
        `${c.displayName} ${c.name} ${c.suit} ${kws} ${tags}`.toLowerCase();
      return blob.includes(qq);
    });
  }, [q, filter, exactToken, suitFilter, filters]);

  return (
    <SafeAreaView style={screen.safe} edges={["bottom"]}>
      <DeckSearchBar
        value={q}
        onChangeText={(t) => {
          setQ(t);
          setExactToken(null);
        }}
        focused={searchFocused}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
        placeholder={t.browse.searchPlaceholder}
        accessibilityLabel={t.browse.searchA11y}
      />
      <Box style={styles.filters}>
        {filters.map((x) => (
          <FilterChipButton
            key={x.key}
            label={x.label}
            selected={filter === x.key}
            onPress={() => setFilter(x.key)}
            accessibilityLabel={t.browse.filterA11y(x.label)}
          />
        ))}
        <FilterChipButton
          label={t.browse.suitAll}
          selected={suitFilter === null}
          onPress={() => setSuitFilter(null)}
          accessibilityLabel={t.browse.suitA11y(t.browse.suitAll)}
        />
        {SUIT_ORDER.map((sk) => (
          <FilterChipButton
            key={sk}
            label={t.browse.suitLabels[sk]}
            selected={suitFilter === sk}
            onPress={() => setSuitFilter(sk)}
            accessibilityLabel={t.browse.suitA11y(t.browse.suitLabels[sk])}
          />
        ))}
        {ELEMENT_ORDER.map((ek) => {
          const sk = ELEMENT_TO_SUIT[ek];
          const elLabel = t.browse.elementLabels[ek];
          return (
            <FilterChipButton
              key={ek}
              label={elLabel}
              selected={suitFilter === sk}
              onPress={() => setSuitFilter(sk)}
              accessibilityLabel={t.browse.elementA11y(elLabel)}
            />
          );
        })}
      </Box>
      <FlatList
        key={data.length > 0 ? `browse-cols-${GRID_COLS}` : "browse-cols-1"}
        style={screen.scroll}
        {...(Platform.OS === "web" ? { disableVirtualization: true } : {})}
        data={data}
        numColumns={data.length > 0 ? GRID_COLS : 1}
        keyExtractor={(it) => it.c.img}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={<BrowseListHeader />}
        ListEmptyComponent={
          <Box style={styles.emptyWrap}>
            <Text
              style={[
                styles.emptyText,
                { color: theme.colors.inkMuted, fontFamily: appFontFamily() },
              ]}
            >
              {t.browse.emptyResults}
            </Text>
          </Box>
        }
        columnWrapperStyle={data.length > 0 ? styles.gridRow : undefined}
        contentContainerStyle={[styles.list, screen.scrollContent, webContentMax]}
        renderItem={({ item: { c, index } }) => {
          const meta = browseGridMetaRu(c);
          return (
            <DeckCardGridItem
              width={cellW}
              faceSource={cardImage(c.img)}
              title={c.displayName}
              meta={meta}
              profileHighlight={deckProfileHighlight(
                index,
                lifePathDeckIndex,
                zodiacDeckIndex
              )}
              accessibilityLabel={`${c.displayName}, ${meta}`}
              onPress={() =>
                navigation.navigate("CardDetail", { cardIndex: index })
              }
            />
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    maxWidth: 320,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "flex-start",
  },
  list: { paddingHorizontal: H_PAD, paddingBottom: 32 },
  gridRow: { gap: GRID_GAP, marginBottom: GRID_GAP },
});
