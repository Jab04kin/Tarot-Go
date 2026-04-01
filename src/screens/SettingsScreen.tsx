import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useRegisterHeaderProfileAvatarOnly } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import Slider from "@react-native-community/slider";

import { useDeck } from "@/context/DeckContext";
import { useAuth, isRegisteredEmailUser } from "@/context/AuthContext";
import { useSoundSettings } from "@/context/SoundSettingsContext";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Switch } from "@/components/ui/switch";
import { TextInput } from "@/components/ui/text-input";
import { Text } from "@/components/ui/text";
import { Platform, StyleSheet } from "@/lib/platform";

import { ProfileForm } from "../components/profile/ProfileForm";
import { ScreenScroll } from "../components/ScreenScroll";
import { useI18n } from "../i18n/I18nContext";
import {
  cancelAllScheduled,
  requestNotifPermission,
  scheduleDailyTarot,
} from "../lib/notifications";
import {
  getNotifSettings,
  setNotifSettings,
  getPremiumUntilIso,
  isPremiumActive,
  grantPremiumMonths,
} from "../lib/storage";
import {
  initIAP,
  purchaseProduct,
  type IAPProduct,
} from "../lib/iap";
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

function hmToDigits(h: number, m: number): string {
  return `${String(clampHour(h)).padStart(2, "0")}${String(clampMin(m)).padStart(2, "0")}`;
}

function formatHmDigits(digitsRaw: string): string {
  const d = digitsRaw.replace(/\D/g, "").slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}:${d.slice(2)}`;
}

function parseHmDigits(digitsRaw: string): { h: number; m: number } {
  const d = digitsRaw.replace(/\D/g, "");
  if (d.length === 0) return { h: 9, m: 0 };
  if (d.length <= 2) {
    return { h: clampHour(parseInt(d, 10)), m: 0 };
  }
  return {
    h: clampHour(parseInt(d.slice(0, 2), 10)),
    m: clampMin(parseInt(d.slice(2, 4), 10)),
  };
}

export function SettingsScreen({ navigation }: Props) {
  useRegisterHeaderProfileAvatarOnly(navigation);
  const { t } = useI18n();
  const {
    user,
    loading: authLoading,
    configured: authConfigured,
    signOut,
    isAppAdmin,
    appProfileLoading,
  } = useAuth();
  const { theme, mode, setMode } = useTheme();
  const { deckId, setDeckId: setDeck } = useDeck();
  const {
    musicEnabled,
    musicVolume,
    sfxEnabled,
    vibrationEnabled,
    soundTheme,
    setMusicEnabled,
    setMusicVolume,
    setSfxEnabled,
    setVibrationEnabled,
    setSoundTheme,
  } = useSoundSettings();
  const [volDrag, setVolDrag] = useState<number | null>(null);
  const volShown = volDrag ?? musicVolume;

  useEffect(() => {
    setVolDrag(null);
  }, [musicVolume]);
  const [enabled, setEnabled] = useState(false);
  const [timeDigits, setTimeDigits] = useState("0900");
  const [premiumUntil, setPremiumUntil] = useState<string | null>(null);
  const [iapProducts, setIapProducts] = useState<IAPProduct[]>([]);
  const [notifSavedFlash, setNotifSavedFlash] = useState(false);
  const notifFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashNotifSaved = useCallback(() => {
    if (notifFlashTimerRef.current != null) {
      clearTimeout(notifFlashTimerRef.current);
    }
    setNotifSavedFlash(true);
    notifFlashTimerRef.current = setTimeout(() => {
      notifFlashTimerRef.current = null;
      setNotifSavedFlash(false);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (notifFlashTimerRef.current != null) {
        clearTimeout(notifFlashTimerRef.current);
      }
    };
  }, []);

  const loadPremium = useCallback(async () => {
    const active = await isPremiumActive();
    const iso = await getPremiumUntilIso();
    setPremiumUntil(active && iso ? iso : null);
  }, []);

  useEffect(() => {
    void loadPremium();
    void initIAP().then(setIapProducts);
  }, [loadPremium]);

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
          borderRadius: 14,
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
        timeInput: {
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: 10,
          paddingVertical: 12,
          paddingHorizontal: 14,
          fontSize: 18,
          letterSpacing: 1,
          textAlign: "center",
          color: theme.colors.ink,
          backgroundColor: theme.colors.bgElevated,
          marginBottom: 4,
        },
        disclaimer: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          lineHeight: 22,
        },
        linkRow: {
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.border,
        },
        linkTxt: { fontSize: 15, color: theme.colors.accent, fontWeight: "700" },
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
        sliderRow: {
          marginBottom: 8,
          opacity: musicEnabled ? 1 : 0.45,
        },
        soundH: {
          fontSize: 14,
          fontWeight: "700",
          color: theme.colors.inkMuted,
          marginBottom: 8,
          marginTop: 12,
        },
        soundHFirst: { marginTop: 0 },
        notifSaved: {
          fontSize: 13,
          fontWeight: "700",
          color: theme.colors.accent,
          marginTop: 6,
        },
      }),
    [theme.colors, musicEnabled]
  );

  const load = useCallback(async () => {
    const s = await getNotifSettings();
    setEnabled(s.enabled);
    setTimeDigits(hmToDigits(s.hour, s.minute));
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
    const { h, m } = parseHmDigits(timeDigits);
    setTimeDigits(hmToDigits(h, m));
    await applySchedule(v, h, m);
    flashNotifSaved();
  };

  const onSaveTime = async () => {
    const { h, m } = parseHmDigits(timeDigits);
    setTimeDigits(hmToDigits(h, m));
    await applySchedule(enabled, h, m);
    flashNotifSaved();
  };

  return (
    <ScreenScroll contentContainerStyle={styles.scroll}>
      <Box style={[styles.panel, theme.shadows.cardPanel]}>
        <Box style={styles.panelInner}>
          <Text style={styles.h}>{t.auth.accountSection}</Text>
          {!authConfigured ? (
            <Text style={styles.disclaimer}>{t.auth.cloudDisabled}</Text>
          ) : authLoading ? (
            <Text style={styles.hint}>{t.auth.loading}</Text>
          ) : isRegisteredEmailUser(user) ? (
            <>
              <Text style={styles.label}>
                {t.auth.signedInAs}: {user?.email}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void signOut()}
                style={({ pressed }) => [
                  styles.linkRow,
                  { marginTop: 8 },
                  pressed && pressScale,
                ]}
              >
                <Text style={styles.linkTxt}>{t.auth.signOut}</Text>
              </Pressable>
            </>
          ) : user ? (
            <>
              <Text style={styles.label}>{t.auth.guestMode}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate("Auth")}
                style={({ pressed }) => [styles.linkRow, pressed && pressScale]}
              >
                <Text style={styles.linkTxt}>{t.auth.openAuth}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void signOut()}
                style={({ pressed }) => [styles.linkRow, pressed && pressScale]}
              >
                <Text style={styles.linkTxt}>{t.auth.signOut}</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate("Auth")}
              style={({ pressed }) => [styles.linkRow, pressed && pressScale]}
            >
              <Text style={styles.linkTxt}>{t.auth.openAuth}</Text>
            </Pressable>
          )}
        </Box>
        <Box style={styles.divider} />
        <Box style={styles.panelInner}>
          <ProfileForm />
        </Box>

        <Box style={styles.divider} />
        <Box style={styles.panelInner}>
          <Text style={[styles.segmentCaption]}>{t.settings.appearance}</Text>
          <Text style={[styles.segmentCaption, { marginBottom: 8, fontSize: 14 }]}>
            {t.settings.themeCaption}
          </Text>
          <Box style={styles.segmentTrack}>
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
          </Box>
        </Box>

        <Box style={styles.divider} />
        <Box style={styles.panelInner}>
          <Text style={[styles.segmentCaption]}>{t.soundSettings.title}</Text>
          <Text style={[styles.soundH, styles.soundHFirst]}>
            {t.soundSettings.themeSection}
          </Text>
          <Box style={styles.segmentTrack}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: soundTheme === "meditation" }}
              accessibilityLabel={t.soundSettings.themeMeditation}
              onPress={() => setSoundTheme("meditation")}
              style={({ pressed }) => [
                styles.segmentCell,
                soundTheme === "meditation" && [
                  styles.segmentCellOn,
                  theme.shadows.chipOn,
                ],
                pressed && pressScale,
              ]}
            >
              <Text
                style={[
                  styles.segmentTxt,
                  soundTheme === "meditation" && styles.segmentTxtOn,
                ]}
              >
                {t.soundSettings.themeMeditation}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: soundTheme === "mystic" }}
              accessibilityLabel={t.soundSettings.themeMystic}
              onPress={() => setSoundTheme("mystic")}
              style={({ pressed }) => [
                styles.segmentCell,
                soundTheme === "mystic" && [
                  styles.segmentCellOn,
                  theme.shadows.chipOn,
                ],
                pressed && pressScale,
              ]}
            >
              <Text
                style={[
                  styles.segmentTxt,
                  soundTheme === "mystic" && styles.segmentTxtOn,
                ]}
              >
                {t.soundSettings.themeMystic}
              </Text>
            </Pressable>
          </Box>

          <Text style={styles.soundH}>{t.soundSettings.musicSection}</Text>
          <Box style={styles.row}>
            <Text style={styles.label}>{t.soundSettings.musicEnable}</Text>
            <Switch
              value={musicEnabled}
              onValueChange={setMusicEnabled}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.accent,
              }}
              thumbColor={
                musicEnabled ? theme.colors.accentLight : theme.colors.white
              }
              ios_backgroundColor={theme.colors.border}
              {...(Platform.OS === "web"
                ? { activeThumbColor: theme.colors.accentLight }
                : {})}
            />
          </Box>
          <Box style={styles.sliderRow}>
            <Text style={[styles.label, { marginBottom: 6 }]}>
              {t.soundSettings.musicVolume}
            </Text>
            <Slider
              minimumValue={0}
              maximumValue={1}
              value={volShown}
              onValueChange={setVolDrag}
              onSlidingComplete={(v) => {
                setMusicVolume(v);
                setVolDrag(null);
              }}
              minimumTrackTintColor={theme.colors.accent}
              maximumTrackTintColor={theme.colors.border}
              thumbTintColor={theme.colors.accent}
              disabled={!musicEnabled}
            />
          </Box>

          <Text style={styles.soundH}>{t.soundSettings.togglesSection}</Text>
          <Box style={styles.row}>
            <Text style={styles.label}>{t.soundSettings.vibration}</Text>
            <Switch
              value={vibrationEnabled}
              onValueChange={setVibrationEnabled}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.accent,
              }}
              thumbColor={
                vibrationEnabled
                  ? theme.colors.accentLight
                  : theme.colors.white
              }
              ios_backgroundColor={theme.colors.border}
              {...(Platform.OS === "web"
                ? { activeThumbColor: theme.colors.accentLight }
                : {})}
            />
          </Box>
          <Box style={[styles.row, { marginBottom: 0 }]}>
            <Text style={styles.label}>{t.soundSettings.sfx}</Text>
            <Switch
              value={sfxEnabled}
              onValueChange={setSfxEnabled}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.accent,
              }}
              thumbColor={
                sfxEnabled ? theme.colors.accentLight : theme.colors.white
              }
              ios_backgroundColor={theme.colors.border}
              {...(Platform.OS === "web"
                ? { activeThumbColor: theme.colors.accentLight }
                : {})}
            />
          </Box>
        </Box>

        <Box style={styles.divider} />
        <Box style={styles.panelInner}>
          <Text style={styles.segmentCaption}>{t.settings.deckCaption}</Text>
          <Box style={styles.segmentTrack}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: deckId === "riderWaite" }}
              accessibilityLabel={t.settings.deckRiderWaite}
              onPress={() => setDeck("riderWaite")}
              style={({ pressed }) => [
                styles.segmentCell,
                deckId === "riderWaite" && [
                  styles.segmentCellOn,
                  theme.shadows.chipOn,
                ],
                pressed && pressScale,
              ]}
            >
              <Text
                style={[
                  styles.segmentTxt,
                  deckId === "riderWaite" && styles.segmentTxtOn,
                ]}
              >
                {t.settings.deckRiderWaite}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: deckId === "marseille" }}
              accessibilityLabel={t.settings.deckMarseille}
              onPress={() => setDeck("marseille")}
              style={({ pressed }) => [
                styles.segmentCell,
                deckId === "marseille" && [
                  styles.segmentCellOn,
                  theme.shadows.chipOn,
                ],
                pressed && pressScale,
              ]}
            >
              <Text
                style={[
                  styles.segmentTxt,
                  deckId === "marseille" && styles.segmentTxtOn,
                ]}
              >
                {t.settings.deckMarseille}
              </Text>
            </Pressable>
          </Box>
        </Box>

        <Box style={styles.divider} />
        <Box style={styles.panelInner}>
          <Text style={styles.segmentCaption}>{t.settings.reminder}</Text>
          <Box style={styles.row}>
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
          </Box>
          {Platform.OS === "web" ? (
            <Text style={styles.hint}>{t.settings.webPushHint}</Text>
          ) : null}
          <Text style={[styles.label, { marginBottom: 8 }]}>
            {t.settings.reminderTimeLabel}
          </Text>
          <TextInput
            style={styles.timeInput}
            keyboardType="number-pad"
            maxLength={5}
            value={formatHmDigits(timeDigits)}
            onChangeText={(x) => setTimeDigits(x.replace(/\D/g, "").slice(0, 4))}
            onBlur={() => void onSaveTime()}
            placeholder="09:00"
            placeholderTextColor={theme.colors.inkMuted}
            {...(Platform.OS === "web" ? { inputMode: "numeric" as const } : {})}
          />
          {notifSavedFlash ? (
            <Text style={styles.notifSaved} accessibilityLiveRegion="polite">
              {t.settings.notifSaved}
            </Text>
          ) : null}
        </Box>

        <Box style={styles.divider} />
        <Pressable
          style={({ pressed }) => [styles.linkRow, pressed && pressScale]}
          onPress={() => navigation.navigate("Synastry")}
        >
          <Text style={styles.linkTxt}>{t.settings.openSynastry}</Text>
        </Pressable>
        <Box style={styles.divider} />
        <Pressable
          style={({ pressed }) => [styles.linkRow, pressed && pressScale]}
          onPress={() => navigation.navigate("KarmicBridge")}
        >
          <Text style={styles.linkTxt}>{t.settings.openKarmicBridge}</Text>
        </Pressable>
        {authConfigured && isAppAdmin && !appProfileLoading ? (
          <>
            <Box style={styles.divider} />
            <Pressable
              style={({ pressed }) => [styles.linkRow, pressed && pressScale]}
              onPress={() => navigation.navigate("Admin")}
            >
              <Text style={styles.linkTxt}>{t.settings.openAdmin}</Text>
            </Pressable>
          </>
        ) : null}
        <Text
          style={[
            styles.label,
            {
              fontSize: 13,
              color: theme.colors.inkMuted,
              marginTop: 12,
              textAlign: "center",
            },
          ]}
        >
          Tarot Go v1.0
        </Text>
        <Box style={styles.panelInner}>
          <Text style={styles.label}>
            {t.settings.premiumLine(!!premiumUntil, premiumUntil ?? "—")}
          </Text>
          {iapProducts.length > 0 ? (
            iapProducts.map((p) => (
              <Pressable
                key={p.productId}
                style={({ pressed }) => [pressed && pressScale, { marginTop: 10 }]}
                onPress={() =>
                  void (async () => {
                    await purchaseProduct(p.productId);
                    await loadPremium();
                  })()
                }
              >
                <Text style={styles.linkTxt}>
                  {p.title} — {p.price}
                </Text>
              </Pressable>
            ))
          ) : (
            <Pressable
              style={({ pressed }) => [pressed && pressScale, { marginTop: 10 }]}
              onPress={() =>
                void (async () => {
                  await grantPremiumMonths(1);
                  await loadPremium();
                })()
              }
            >
              <Text style={styles.linkTxt}>{t.settings.getPremium}</Text>
            </Pressable>
          )}
        </Box>
      </Box>

      <Text style={styles.h}>{t.settings.about}</Text>
      <Text style={styles.disclaimer}>{t.settings.disclaimer}</Text>
    </ScreenScroll>
  );
}
