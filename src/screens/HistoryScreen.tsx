import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useRegisterHeaderSoundSettingsButton } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import { Alert, Modal } from "react-native";
import { FlatList } from "@/components/ui/FlatList";
import { Box } from "@/components/ui/box";
import { Platform, StyleSheet } from "@/lib/platform";
import { Text } from "@/components/ui/text";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView } from "@/components/ui/ScrollView";
import { Pressable } from "@/components/ui/pressable";
import { Button, ButtonText } from "@/components/ui/button";

import { Image } from "@/components/ui/image";

import { TagCloud } from "../components/TagCloud";
import { cardByIndex } from "../data/deck";
import { useCardImage } from "../context/DeckContext";
import { useI18n } from "../i18n/I18nContext";
import { resolveCardText } from "../lib/cardLocale";
import { synthesizeHistoryRu } from "../lib/aiSynthesize";
import { screen, webContentMax } from "../theme/layout";
import { loadHistory, type HistoryEntry } from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

const THUMB_W = 56;
const THUMB_H = Math.round(THUMB_W * (338 / 212));

export function HistoryScreen({ navigation }: Props) {
  useRegisterHeaderSoundSettingsButton(navigation);
  const { t } = useI18n();
  const { theme } = useTheme();
  const cardImage = useCardImage();
  const [items, setItems] = useState<HistoryEntry[]>([]);
  const [synthOpen, setSynthOpen] = useState(false);
  const [synthBody, setSynthBody] = useState("");
  const [synthLoading, setSynthLoading] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        list: { padding: 16, paddingBottom: 88 },
        empty: {
          color: theme.colors.inkMuted,
          textAlign: "center",
          marginTop: 24,
        },
        row: {
          marginBottom: 16,
          padding: 12,
          backgroundColor: theme.colors.bgElevated,
          borderRadius: 14,
          overflow: "hidden",
          borderTopWidth: 2,
          borderTopColor: theme.colors.rimTop,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.rimBottom,
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderLeftColor: theme.colors.border,
          borderRightColor: theme.colors.border,
        },
        meta: { fontSize: 13, color: theme.colors.accent, marginBottom: 6 },
        thumbRow: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 8,
          alignItems: "flex-start",
        },
        thumbPress: { borderRadius: 10, overflow: "hidden" },
        thumbImg: {
          width: THUMB_W,
          height: THUMB_H,
          borderRadius: 10,
          backgroundColor: theme.colors.bgElevated,
        },
        cards: { fontSize: 15, color: theme.colors.ink, lineHeight: 22 },
        fortune: {
          fontSize: 13,
          color: theme.colors.inkMuted,
          lineHeight: 19,
          marginTop: 6,
        },
        fortuneName: {
          fontWeight: "700",
          color: theme.colors.ink,
        },
        aiCaption: {
          fontSize: 12,
          fontWeight: "700",
          color: theme.colors.accent,
          marginTop: 10,
        },
        aiBody: {
          fontSize: 13,
          color: theme.colors.ink,
          lineHeight: 20,
          marginTop: 4,
        },
        tags: { fontSize: 12, color: theme.colors.inkMuted, marginTop: 4 },
        time: { fontSize: 11, color: theme.colors.inkMuted, marginTop: 8 },
        refBtn: {
          position: "absolute",
          bottom: 24,
          right: 16,
          backgroundColor: theme.colors.accent,
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 20,
          borderTopWidth: 2,
          borderTopColor: "rgba(255,255,255,0.35)",
          borderBottomWidth: 2,
          borderBottomColor: "rgba(0,0,0,0.2)",
        },
        refTxt: { color: "#fff", fontWeight: "600" },
        synthBtn: {
          position: "absolute",
          bottom: 24,
          left: 16,
          backgroundColor: theme.colors.accent,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 20,
        },
        modalWrap: {
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.45)",
          justifyContent: "center",
          padding: 20,
        },
        modalCard: {
          backgroundColor: theme.colors.bgElevated,
          borderRadius: 14,
          padding: 16,
          maxHeight: "80%",
        },
        modalText: {
          fontSize: 15,
          color: theme.colors.ink,
          lineHeight: 22,
        },
      }),
    [theme.colors]
  );

  const allTags = useMemo(
    () => items.flatMap((it) => it.tags ?? []),
    [items],
  );

  const refresh = useCallback(() => {
    void (async () => {
      setItems(await loadHistory());
    })();
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onSynth = useCallback(() => {
    void (async () => {
      setSynthLoading(true);
      try {
        const list = await loadHistory();
        const text = await synthesizeHistoryRu(list);
        setSynthBody(text);
        setSynthOpen(true);
      } catch (e) {
        const msg =
          e instanceof Error && e.message === "NO_KEY"
            ? t.history.synthesizeNeedKey
            : `${t.history.synthesizeFail}${e instanceof Error ? `: ${e.message}` : ""}`;
        Alert.alert("", msg);
      } finally {
        setSynthLoading(false);
      }
    })();
  }, [t.history]);

  return (
    <SafeAreaView style={screen.safe} edges={["bottom"]}>
      <FlatList
        style={screen.scroll}
        {...(Platform.OS === "web" ? { disableVirtualization: true } : {})}
        data={items}
        keyExtractor={(it) => it.id}
        contentContainerStyle={[styles.list, screen.scrollContent, webContentMax]}
        ListHeaderComponent={
          allTags.length > 0 ? <TagCloud tags={allTags} /> : null
        }
        ListEmptyComponent={
          <Text style={styles.empty}>{t.history.empty}</Text>
        }
        renderItem={({ item }) => {
          const names = item.indices
            .map((i) => cardByIndex(i).displayName)
            .join(", ");
          const modeLabel =
            t.history.mode[item.mode as keyof typeof t.history.mode];
          const tagLine =
            item.tags && item.tags.length > 0
              ? `${t.history.tagPrefix} ${item.tags.join(", ")}`
              : null;
          return (
            <Box style={[styles.row, theme.shadows.cardPanel]}>
              <Text style={styles.meta}>
                {t.history.metaLine(
                  modeLabel,
                  item.n,
                  item.label ?? "",
                )}
              </Text>
              <Box style={styles.thumbRow}>
                {item.indices.map((i) => {
                  const card = cardByIndex(i);
                  return (
                    <Pressable
                      key={`${item.id}-t-${i}`}
                      onPress={() =>
                        navigation.navigate("CardDetail", { cardIndex: i })
                      }
                      style={({ pressed }) => [
                        styles.thumbPress,
                        pressed && { opacity: 0.88 },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={card.displayName}
                    >
                      <Image
                        source={cardImage(card.img)}
                        style={styles.thumbImg}
                        resizeMode="cover"
                      />
                    </Pressable>
                  );
                })}
              </Box>
              <Text style={styles.cards}>{names}</Text>
              {item.indices.map((i) => {
                const card = cardByIndex(i);
                const ct = resolveCardText(card);
                const fort = ct.fortune_telling[0];
                if (!fort) return null;
                return (
                  <Text
                    key={`${item.id}-f-${i}`}
                    style={styles.fortune}
                    numberOfLines={4}
                  >
                    <Text style={styles.fortuneName}>{card.displayName}: </Text>
                    {fort.replace(/\s+/g, " ").trim()}
                  </Text>
                );
              })}
              {item.mode === "question" && item.aiText ? (
                <>
                  <Text style={styles.aiCaption}>{t.history.questionAiAnswer}</Text>
                  <Text style={styles.aiBody}>{item.aiText}</Text>
                </>
              ) : null}
              {tagLine ? <Text style={styles.tags}>{tagLine}</Text> : null}
              <Text style={styles.time}>{item.at}</Text>
            </Box>
          );
        }}
      />
      <Pressable
        style={({ pressed }) => [
          styles.synthBtn,
          theme.shadows.button,
          pressed && { opacity: 0.92 },
          synthLoading && { opacity: 0.6 },
        ]}
        onPress={onSynth}
        disabled={synthLoading}
      >
        <Text style={styles.refTxt}>{t.history.synthesize}</Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [styles.refBtn, theme.shadows.button, pressed && { opacity: 0.92 }]}
        onPress={refresh}
      >
        <Text style={styles.refTxt}>{t.history.refresh}</Text>
      </Pressable>

      <Modal visible={synthOpen} transparent animationType="fade">
        <Box style={styles.modalWrap}>
          <Box style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalText}>{synthBody}</Text>
            </ScrollView>
            <Button
              onPress={() => setSynthOpen(false)}
              className="mt-4 self-end"
            >
              <ButtonText>{t.history.synthClose}</ButtonText>
            </Button>
          </Box>
        </Box>
      </Modal>
    </SafeAreaView>
  );
}
