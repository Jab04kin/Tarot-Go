import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Platform, StyleSheet, Switch, Text, TextInput, View } from "react-native";

import { Pressable } from "@/components/ui/pressable";

import { ScreenScroll } from "../components/ScreenScroll";
import { useI18n } from "../i18n/I18nContext";
import {
  cancelAllScheduled,
  requestNotifPermission,
  scheduleDailyTarot,
} from "../lib/notifications";
import { getNotifSettings, setNotifSettings } from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { pressScale } from "../theme/pressFeedback";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

function clampHour(n: number): number {
  if (!Number.isFinite(n)) return 9;
  return Math.max(0, Math.min(23, Math.floor(n)));
}

function clampMin(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(59, Math.floor(n)));
}

export function SettingsScreen(_props: Props) {
  const { t } = useI18n();
  const { theme, mode, setMode } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [hourStr, setHourStr] = useState("9");
  const [minStr, setMinStr] = useState("0");

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingBottom: 40 },
        h: {
          fontSize: 18,
          fontWeight: "700",
          color: theme.colors.ink,
          marginBottom: 12,
          marginTop: 8,
        },
        row: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        },
        label: { fontSize: 15, color: theme.colors.ink },
        hint: { fontSize: 13, color: theme.colors.inkMuted, marginBottom: 12 },
        panel: {
          marginBottom: 20,
          borderRadius: 16,
          overflow: "hidden",
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        panelInner: {
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
        divider: {
          height: StyleSheet.hairlineWidth,
          backgroundColor: theme.colors.border,
        },
        timeBlock: {
          paddingHorizontal: 14,
          paddingBottom: 14,
          paddingTop: 4,
        },
        timeRow: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        },
        input: {
          width: 80,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: 8,
          padding: 10,
          textAlign: "center",
          color: theme.colors.ink,
          backgroundColor: theme.colors.bgElevated,
        },
        disclaimer: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          lineHeight: 22,
        },
        segmentCaption: {
          fontSize: 15,
          color: theme.colors.ink,
          marginBottom: 10,
        },
        segmentTrack: {
          flexDirection: "row",
          backgroundColor: theme.colors.border,
          borderRadius: 12,
          padding: 3,
          gap: 3,
        },
        segmentCell: {
          flex: 1,
          paddingVertical: 10,
          borderRadius: 9,
          alignItems: "center",
          justifyContent: "center",
        },
        segmentCellOn: {
          backgroundColor: theme.colors.bgElevated,
        },
        segmentTxt: {
          fontSize: 14,
          fontWeight: "600",
          color: theme.colors.inkMuted,
        },
        segmentTxtOn: {
          color: theme.colors.ink,
          fontWeight: "800",
        },
      }),
    [theme.colors]
  );

  const load = useCallback(async () => {
    const s = await getNotifSettings();
    setEnabled(s.enabled);
    setHourStr(String(s.hour));
    setMinStr(String(s.minute));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const applySchedule = async (en: boolean, h: number, m: number) => {
    await setNotifSettings(en, h, m);
    if (Platform.OS === "web") return;
    if (!en) {
      await cancelAllScheduled();
      return;
    }
    const ok = await requestNotifPermission();
    if (!ok) {
      setEnabled(false);
      await setNotifSettings(false, h, m);
      return;
    }
    await scheduleDailyTarot(h, m);
  };

  const onToggle = async (v: boolean) => {
    setEnabled(v);
    const h = clampHour(parseInt(hourStr, 10));
    const m = clampMin(parseInt(minStr, 10));
    setHourStr(String(h));
    setMinStr(String(m));
    await applySchedule(v, h, m);
  };

  const onSaveTime = async () => {
    const h = clampHour(parseInt(hourStr, 10));
    const m = clampMin(parseInt(minStr, 10));
    setHourStr(String(h));
    setMinStr(String(m));
    await applySchedule(enabled, h, m);
  };

  return (
    <ScreenScroll contentContainerStyle={styles.scroll}>
      <Text style={styles.h}>{t.settings.appearance}</Text>
      <View style={[styles.panel, theme.shadows.cardPanel]}>
        <View style={styles.panelInner}>
          <Text style={styles.segmentCaption}>{t.settings.themeCaption}</Text>
          <View style={styles.segmentTrack}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: mode === "light" }}
              accessibilityLabel={t.settings.themeLight}
              onPress={() => setMode("light")}
              style={({ pressed }) => [
                styles.segmentCell,
                mode === "light" && [styles.segmentCellOn, theme.shadows.chipOn],
                pressed && pressScale,
              ]}
            >
              <Text
                style={[
                  styles.segmentTxt,
                  mode === "light" && styles.segmentTxtOn,
                ]}
              >
                {t.settings.themeLight}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: mode === "dark" }}
              accessibilityLabel={t.settings.themeDark}
              onPress={() => setMode("dark")}
              style={({ pressed }) => [
                styles.segmentCell,
                mode === "dark" && [styles.segmentCellOn, theme.shadows.chipOn],
                pressed && pressScale,
              ]}
            >
              <Text
                style={[
                  styles.segmentTxt,
                  mode === "dark" && styles.segmentTxtOn,
                ]}
              >
                {t.settings.themeDark}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <Text style={styles.h}>{t.settings.reminder}</Text>
      <View style={[styles.panel, theme.shadows.cardPanel]}>
        <View style={styles.panelInner}>
          <View style={styles.row}>
            <Text style={styles.label}>{t.settings.notifEnable}</Text>
            <Switch
              value={enabled}
              onValueChange={(v) => void onToggle(v)}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.accent,
              }}
              thumbColor={
                enabled ? theme.colors.accentLight : theme.colors.white
              }
              ios_backgroundColor={theme.colors.border}
              {...(Platform.OS === "web"
                ? {
                    activeThumbColor: theme.colors.accentLight,
                  }
                : {})}
            />
          </View>
          {Platform.OS === "web" ? (
            <Text style={styles.hint}>{t.settings.webPushHint}</Text>
          ) : null}
        </View>
        <View style={styles.divider} />
        <View style={styles.timeBlock}>
          <View style={[styles.timeRow, { marginBottom: 12 }]}>
            <Text style={styles.label}>{t.settings.hourLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              value={hourStr}
              onChangeText={setHourStr}
              onBlur={() => void onSaveTime()}
            />
          </View>
          <View style={[styles.timeRow, { marginBottom: 0 }]}>
            <Text style={styles.label}>{t.settings.minuteLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              value={minStr}
              onChangeText={setMinStr}
              onBlur={() => void onSaveTime()}
            />
          </View>
        </View>
      </View>

      <Text style={styles.h}>{t.settings.about}</Text>
      <Text style={styles.disclaimer}>{t.settings.disclaimer}</Text>
    </ScreenScroll>
  );
}
