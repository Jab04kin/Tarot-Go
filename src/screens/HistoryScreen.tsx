import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Pressable } from "@/components/ui/pressable";

import { cardByIndex } from "../data/deck";
import { useI18n } from "../i18n/I18nContext";
import { screen, webContentMax } from "../theme/layout";
import { loadHistory, type HistoryEntry } from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

export function HistoryScreen(_props: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const [items, setItems] = useState<HistoryEntry[]>([]);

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
        cards: { fontSize: 15, color: theme.colors.ink, lineHeight: 22 },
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
      }),
    [theme.colors]
  );

  const refresh = useCallback(() => {
    void (async () => {
      setItems(await loadHistory());
    })();
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SafeAreaView style={screen.safe} edges={["bottom"]}>
      <FlatList
        style={screen.scroll}
        {...(Platform.OS === "web" ? { disableVirtualization: true } : {})}
        data={items}
        keyExtractor={(it) => it.id}
        contentContainerStyle={[styles.list, screen.scrollContent, webContentMax]}
        ListEmptyComponent={
          <Text style={styles.empty}>{t.history.empty}</Text>
        }
        renderItem={({ item }) => {
          const names = item.indices
            .map((i) => cardByIndex(i).displayName)
            .join(", ");
          const modeLabel =
            t.history.mode[item.mode as keyof typeof t.history.mode];
          return (
            <View style={[styles.row, theme.shadows.cardPanel]}>
              <Text style={styles.meta}>
                {t.history.metaLine(
                  modeLabel,
                  item.n,
                  item.label ?? "",
                )}
              </Text>
              <Text style={styles.cards}>{names}</Text>
              <Text style={styles.time}>{item.at}</Text>
            </View>
          );
        }}
      />
      <Pressable
        style={({ pressed }) => [styles.refBtn, theme.shadows.button, pressed && { opacity: 0.92 }]}
        onPress={refresh}
      >
        <Text style={styles.refTxt}>{t.history.refresh}</Text>
      </Pressable>
    </SafeAreaView>
  );
}
