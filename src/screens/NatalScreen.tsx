import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Box } from "@/components/ui/box";
import type { ScrollViewRef } from "@/components/ui/ScrollView";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { StyleSheet } from "@/lib/platform";

import { HeaderRightSoundShare } from "../components/HeaderRightSoundShare";
import { AnimatedTarotCard } from "../components/cards/AnimatedTarotCard";
import { ScreenScroll } from "../components/ScreenScroll";
import { cardByIndex } from "../data/deck";
import { useCardImage } from "@/context/DeckContext";
import type { ZodiacSign } from "../data/zodiacMajorArcana";
import { useI18n } from "../i18n/I18nContext";
import { shareMessages } from "../i18n/ru";
import { resolveCardText } from "../lib/cardLocale";
import {
  buildNatalHouseSpread,
  computeLifePathArcanaNumber,
  drawNatalTwelveHouseIndices,
  getZodiacMajorDeckIndex,
  getZodiacSignFromBirthISO,
  lifePathArcanaToDeckIndex,
  parseBirthDateISO,
} from "../lib/natal";
import { useUser } from "../context/UserContext";
import { pushHistory } from "../lib/storage";
import { shareMessage } from "../lib/shareMessage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Natal">;

export function NatalScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const cardImage = useCardImage();
  const { profile, refresh } = useUser();
  const scrollRef = useRef<ScrollViewRef>(null);
  const [houseIndices, setHouseIndices] = useState<number[]>([]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const birthIso = profile?.birthDateISO?.trim() ?? "";
  const parsed = useMemo(() => parseBirthDateISO(birthIso), [birthIso]);
  const gender = profile?.gender ?? null;

  const lifePathNumber = useMemo(() => {
    if (!parsed || !birthIso) return null;
    return computeLifePathArcanaNumber(birthIso);
  }, [birthIso, parsed]);

  const lifePathDeckIndex =
    lifePathNumber !== null ? lifePathArcanaToDeckIndex(lifePathNumber) : null;
  const lifePathCard = lifePathDeckIndex !== null ? cardByIndex(lifePathDeckIndex) : null;

  const zodiacSign: ZodiacSign | null = useMemo(() => {
    if (!parsed || !birthIso) return null;
    return getZodiacSignFromBirthISO(birthIso);
  }, [birthIso, parsed]);

  const zodiacDeckIndex =
    zodiacSign !== null ? getZodiacMajorDeckIndex(zodiacSign) : null;
  const zodiacCard = zodiacDeckIndex !== null ? cardByIndex(zodiacDeckIndex) : null;

  const significatorText =
    gender !== null ? t.natal.significatorHint[gender] : null;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingBottom: 40 },
        sub: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          marginBottom: 12,
          lineHeight: 20,
        },
        h: {
          fontSize: 16,
          fontWeight: "700",
          color: theme.colors.ink,
          marginBottom: 8,
          marginTop: 12,
        },
        label: { fontSize: 14, color: theme.colors.ink, marginBottom: 6 },
        hint: { fontSize: 12, color: theme.colors.inkMuted, marginBottom: 8 },
        houseRow: { marginBottom: 16 },
      }),
    [theme.colors]
  );

  const drawHouses = useCallback(() => {
    const next = drawNatalTwelveHouseIndices();
    setHouseIndices(next);
    void pushHistory({
      mode: "natal",
      n: 12,
      indices: next,
      label: t.natal.historyLabel,
    });
  }, [t.natal.historyLabel]);

  const houseSpread = useMemo(
    () => (houseIndices.length === 12 ? buildNatalHouseSpread(houseIndices) : []),
    [houseIndices]
  );

  const onShare = useCallback(async () => {
    if (houseIndices.length !== 12) return;
    const names = houseIndices.map((i) => cardByIndex(i).displayName).join(", ");
    await shareMessage(shareMessages.natal({ names }));
  }, [houseIndices]);

  useLayoutEffect(() => {
    if (houseIndices.length !== 12) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderRightSoundShare
          onOpenSoundSettings={() => navigation.navigate("Settings")}
          settingsA11y={t.common.soundSettingsA11y}
          onShare={() => void onShare()}
          shareA11y={t.natal.share}
        />
      ),
    });
  }, [
    navigation,
    houseIndices.length,
    onShare,
    t.natal.share,
    t.common.soundSettingsA11y,
  ]);

  const zodiacNameRu = (s: ZodiacSign): string => t.natal.zodiacNames[s];

  const profileReady = profile !== null && parsed !== null;

  return (
    <ScreenScroll ref={scrollRef} contentContainerStyle={styles.scroll}>
      <Text style={styles.sub}>{t.natal.intro}</Text>

      {!profileReady ? (
        <Box style={{ marginBottom: 16 }}>
          <Text style={styles.sub}>{t.natal.profileMissingCta}</Text>
          <Button
            onPress={() => navigation.navigate("Settings")}
            className="self-start"
          >
            <ButtonText>{t.nav.Settings}</ButtonText>
          </Button>
        </Box>
      ) : null}

      {significatorText && profileReady ? (
        <Text style={[styles.sub, { marginBottom: 12 }]}>{significatorText}</Text>
      ) : null}

      {profileReady && lifePathNumber !== null && lifePathCard && (
        <Box style={{ marginBottom: 16 }}>
          <Text style={styles.h}>{t.natal.lifePathTitle}</Text>
          <Text style={styles.label}>{t.natal.lifePathCaption(lifePathNumber)}</Text>
          {lifePathNumber === 22 ? (
            <Text style={styles.hint}>{t.natal.lifePathFoolNote}</Text>
          ) : null}
          {(() => {
            const ct = resolveCardText(lifePathCard);
            const snippet =
              ct.fortune_telling[0] ??
              (ct.keywords.length > 0 ? ct.keywords.slice(0, 4).join(" · ") : undefined);
            return (
              <AnimatedTarotCard
                compact
                scrollViewRef={scrollRef}
                label=""
                faceSource={cardImage(lifePathCard.img)}
                cardName={lifePathCard.displayName}
                snippet={snippet}
                onOpenDetail={() =>
                  navigation.navigate("CardDetail", { cardIndex: lifePathDeckIndex! })
                }
              />
            );
          })()}
        </Box>
      )}

      {profileReady && zodiacSign && zodiacCard && (
        <Box style={{ marginBottom: 16 }}>
          <Text style={styles.h}>{t.natal.zodiacTitle}</Text>
          <Text style={styles.label}>{t.natal.zodiacSignLabel(zodiacNameRu(zodiacSign))}</Text>
          {(() => {
            const ct = resolveCardText(zodiacCard);
            const snippet =
              ct.fortune_telling[0] ??
              (ct.keywords.length > 0 ? ct.keywords.slice(0, 4).join(" · ") : undefined);
            return (
              <AnimatedTarotCard
                compact
                scrollViewRef={scrollRef}
                label=""
                faceSource={cardImage(zodiacCard.img)}
                cardName={zodiacCard.displayName}
                snippet={snippet}
                onOpenDetail={() =>
                  navigation.navigate("CardDetail", { cardIndex: zodiacDeckIndex! })
                }
              />
            );
          })()}
        </Box>
      )}

      <Text style={styles.h}>{t.natal.housesSectionTitle}</Text>
      <Button onPress={drawHouses} className="mb-4 self-center">
        <ButtonText>{t.natal.drawHouses}</ButtonText>
      </Button>

      {houseSpread.map((slot) => {
        const card = cardByIndex(slot.cardIndex);
        const ct = resolveCardText(card);
        const snippet =
          ct.fortune_telling[0] ??
          (ct.keywords.length > 0 ? ct.keywords.slice(0, 4).join(" · ") : undefined);
        const label = t.natal.houses[slot.house - 1] ?? "";
        return (
          <Box key={`${slot.house}-${slot.cardIndex}`} style={styles.houseRow}>
            <AnimatedTarotCard
              compact
              scrollViewRef={scrollRef}
              label={label}
              faceSource={cardImage(card.img)}
              cardName={card.displayName}
              snippet={snippet}
              onOpenDetail={() =>
                navigation.navigate("CardDetail", { cardIndex: slot.cardIndex })
              }
            />
          </Box>
        );
      })}
    </ScreenScroll>
  );
}
