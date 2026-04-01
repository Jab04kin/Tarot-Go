import { CameraView, useCameraPermissions } from "expo-camera";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import QRCode from "react-native-qrcode-svg";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { TextInput } from "@/components/ui/text-input";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Platform, StyleSheet } from "@/lib/platform";

import { ScreenScroll } from "../components/ScreenScroll";
import { useAuth } from "../context/AuthContext";
import { useUser } from "../context/UserContext";
import { useI18n } from "../i18n/I18nContext";
import {
  copyText,
  readClipboardText,
  sharePlainText,
} from "../lib/clipboardShare";
import { hapticLight } from "../lib/haptics";
import {
  analyzeKarmicBridge,
  analyzeKarmicBridgeFromShared,
  decodeKarmicPayload,
  encodeKarmicPayload,
  payloadFromHistory,
  type KarmicBridgeResult,
} from "../lib/karmicBridge";
import { loadHistory, type HistoryEntry } from "../lib/storage";
import { isSupabaseConfigured } from "../lib/supabase";
import {
  createPairInvite,
  acceptPairInvite,
  getActivePair,
  getPendingInvite,
  dissolvePair,
  fetchPairHistory,
  getSessionUserId,
  signUpAnon,
  type PairRow,
} from "../lib/sync";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { pressScale } from "../theme/pressFeedback";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "KarmicBridge">;

type Tab = "online" | "qr";

export function KarmicBridgeScreen(_props: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { session, loading: authLoading } = useAuth();
  const { profile } = useUser();

  /* ─── shared state ─── */
  const [result, setResult] = useState<KarmicBridgeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(isSupabaseConfigured ? "online" : "qr");

  /* ─── QR state ─── */
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [qrData, setQrData] = useState<string | null>(null);
  const [paste, setPaste] = useState("");
  const [permission, requestPermission] = useCameraPermissions();
  const [scanOn, setScanOn] = useState(false);

  /* ─── online state ─── */
  const [pair, setPair] = useState<PairRow | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashCopied = useCallback(() => {
    if (copiedTimerRef.current != null) {
      clearTimeout(copiedTimerRef.current);
    }
    setCopiedBanner(true);
    copiedTimerRef.current = setTimeout(() => {
      copiedTimerRef.current = null;
      setCopiedBanner(false);
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current != null) {
        clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const onCopyText = useCallback(
    async (text: string) => {
      const ok = await copyText(text);
      if (ok) {
        void hapticLight();
        flashCopied();
      }
    },
    [flashCopied],
  );

  /* ─── load local history (for QR tab) ─── */
  const refreshMine = useCallback(async () => {
    const h = await loadHistory();
    setHistory(h);
    if (h.length === 0) {
      setQrData(null);
      return;
    }
    const payload = payloadFromHistory(h, profile?.displayName);
    setQrData(encodeKarmicPayload(payload));
  }, [profile?.displayName]);

  useEffect(() => {
    void refreshMine();
  }, [refreshMine]);

  /* ─── online: сессия (email или аноним) ─── */
  useEffect(() => {
    if (!isSupabaseConfigured || authLoading) return;
    void (async () => {
      let uid = session?.user?.id ?? (await getSessionUserId());
      if (!uid) uid = await signUpAnon();
      setAuthed(!!uid);
    })();
  }, [session?.user?.id, authLoading]);

  /* ─── online: load pair state ─── */
  const refreshPair = useCallback(async () => {
    if (!isSupabaseConfigured || !authed) return;
    const active = await getActivePair();
    setPair(active);
    if (!active) {
      const pending = await getPendingInvite();
      setInviteCode(pending?.invite_code ?? null);
    }
  }, [authed]);

  useEffect(() => {
    void refreshPair();
  }, [refreshPair]);

  /* ─── online: compare with partner ─── */
  const compareOnline = useCallback(async () => {
    if (!pair) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { mine, partner } = await fetchPairHistory(pair.id);
      if (partner.length === 0) {
        setError(t.karmicBridge.partnerNoEntries);
        return;
      }
      setResult(analyzeKarmicBridgeFromShared(mine, partner));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, [pair, t.karmicBridge]);

  /* ─── QR apply ─── */
  const applyPartner = useCallback(
    (raw: string) => {
      setError(null);
      setResult(null);
      const partner = decodeKarmicPayload(raw.trim());
      if (!partner) {
        setError(t.karmicBridge.badPayload);
        return;
      }
      setResult(analyzeKarmicBridge(history, partner));
    },
    [history, t.karmicBridge],
  );

  /* ─── styles ─── */
  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingBottom: 40 },
        h: {
          fontSize: 16,
          fontWeight: "700",
          color: theme.colors.ink,
          marginBottom: 8,
        },
        sub: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          marginBottom: 12,
          lineHeight: 20,
        },
        paste: {
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: 10,
          padding: 10,
          color: theme.colors.ink,
          minHeight: 80,
          marginBottom: 8,
        },
        inviteInput: {
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: 10,
          padding: 12,
          color: theme.colors.ink,
          backgroundColor: theme.colors.bgElevated,
          marginBottom: 8,
        },
        cam: { height: 220, borderRadius: 12, overflow: "hidden" },
        err: { fontSize: 14, color: theme.colors.accent, marginTop: 8 },
        section: { marginTop: 20 },
        partnerName: {
          fontSize: 15,
          fontWeight: "700",
          color: theme.colors.accent,
          marginBottom: 8,
        },
        dayHeader: {
          fontSize: 14,
          fontWeight: "700",
          color: theme.colors.ink,
          marginTop: 12,
        },
        overlap: {
          fontSize: 13,
          color: theme.colors.ink,
          lineHeight: 20,
          marginTop: 2,
        },
        global: {
          fontSize: 14,
          color: theme.colors.ink,
          lineHeight: 20,
          marginTop: 12,
        },
        noOverlap: {
          fontSize: 14,
          color: theme.colors.inkMuted,
          marginTop: 8,
        },
        tabs: {
          flexDirection: "row",
          backgroundColor: theme.colors.border,
          borderRadius: 12,
          padding: 3,
          gap: 3,
          marginBottom: 16,
        },
        tabCell: {
          flex: 1,
          paddingVertical: 10,
          borderRadius: 9,
          alignItems: "center",
        },
        tabCellOn: { backgroundColor: theme.colors.bgElevated },
        tabTxt: { fontSize: 14, fontWeight: "600", color: theme.colors.inkMuted },
        tabTxtOn: { color: theme.colors.ink, fontWeight: "800" },
        codeBox: {
          padding: 14,
          borderRadius: 12,
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
          marginBottom: 12,
          alignItems: "center",
        },
        code: {
          fontSize: 22,
          fontWeight: "800",
          color: theme.colors.accent,
          letterSpacing: 3,
        },
        pairInfo: {
          fontSize: 14,
          color: theme.colors.ink,
          marginBottom: 8,
        },
        actionRow: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginTop: 12,
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
        },
        actionRowStart: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 8,
          alignItems: "center",
        },
        joinInputWrap: {
          flex: 1,
          minWidth: 140,
        },
        qrPayload: {
          fontSize: 11,
          lineHeight: 16,
          color: theme.colors.ink,
          fontFamily:
            Platform.OS === "ios"
              ? "Menlo"
              : Platform.OS === "android"
                ? "monospace"
                : "monospace",
          alignSelf: "stretch",
          textAlign: "left",
        },
        copiedHint: {
          fontSize: 12,
          fontWeight: "600",
          color: theme.colors.accent,
          marginTop: 8,
          textAlign: "center",
        },
      }),
    [theme.colors],
  );

  /* ─── result block (shared between tabs) ─── */
  const resultBlock = result ? (
    <Box style={styles.section}>
      {result.partnerName ? (
        <Text style={styles.partnerName}>
          {t.karmicBridge.partnerLabel(result.partnerName)}
        </Text>
      ) : null}

      {result.overlaps.length > 0 ? (
        result.overlaps.map((o) => (
          <Box key={o.date}>
            <Text style={styles.dayHeader}>{o.date}</Text>
            {o.sameCards.length > 0 ? (
              <Text style={styles.overlap}>
                {t.karmicBridge.sameCards}: {o.sameCards.join(", ")}
              </Text>
            ) : null}
            {o.sameSuits.length > 0 ? (
              <Text style={styles.overlap}>
                {t.karmicBridge.sameSuits}: {o.sameSuits.join(", ")}
              </Text>
            ) : null}
          </Box>
        ))
      ) : (
        <Text style={styles.noOverlap}>{t.karmicBridge.noOverlaps}</Text>
      )}

      {result.globalSameCards.length > 0 ? (
        <Text style={styles.global}>
          {t.karmicBridge.globalCards}: {result.globalSameCards.join(", ")}
        </Text>
      ) : null}
    </Box>
  ) : null;

  return (
    <ScreenScroll contentContainerStyle={styles.scroll}>
      <Text style={styles.h}>{t.karmicBridge.title}</Text>
      <Text style={styles.sub}>{t.karmicBridge.intro}</Text>

      {/* ─── Tab switcher (only if Supabase configured) ─── */}
      {isSupabaseConfigured ? (
        <Box style={styles.tabs}>
          <Pressable
            onPress={() => { setTab("online"); setResult(null); setError(null); }}
            style={({ pressed }) => [
              styles.tabCell,
              tab === "online" && [styles.tabCellOn, theme.shadows.chipOn],
              pressed && pressScale,
            ]}
          >
            <Text style={[styles.tabTxt, tab === "online" && styles.tabTxtOn]}>
              {t.karmicBridge.tabOnline}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => { setTab("qr"); setResult(null); setError(null); }}
            style={({ pressed }) => [
              styles.tabCell,
              tab === "qr" && [styles.tabCellOn, theme.shadows.chipOn],
              pressed && pressScale,
            ]}
          >
            <Text style={[styles.tabTxt, tab === "qr" && styles.tabTxtOn]}>
              {t.karmicBridge.tabQR}
            </Text>
          </Pressable>
        </Box>
      ) : null}

      {/* ─── Online tab ─── */}
      {tab === "online" && isSupabaseConfigured ? (
        <>
          {pair ? (
            <>
              <Text style={styles.pairInfo}>
                {t.karmicBridge.pairActive}
              </Text>
              <Button
                onPress={() => void compareOnline()}
                className="mb-2 self-start"
                disabled={loading}
              >
                <ButtonText>{loading ? "…" : t.karmicBridge.compare}</ButtonText>
              </Button>
              <Button
                onPress={() =>
                  void (async () => {
                    await dissolvePair(pair.id);
                    setPair(null);
                    setResult(null);
                  })()
                }
                className="mb-4 self-start"
              >
                <ButtonText>{t.karmicBridge.dissolve}</ButtonText>
              </Button>
            </>
          ) : inviteCode ? (
            <>
              <Text style={styles.sub}>{t.karmicBridge.inviteSent}</Text>
              <Box style={styles.codeBox}>
                <Text selectable style={styles.code}>
                  {inviteCode}
                </Text>
                <Box style={styles.actionRow}>
                  <Button
                    onPress={() => void onCopyText(inviteCode)}
                    className="self-start"
                  >
                    <ButtonText>{t.karmicBridge.copyCode}</ButtonText>
                  </Button>
                  <Button
                    onPress={() =>
                      void sharePlainText(
                        inviteCode,
                        t.karmicBridge.shareInviteTitle,
                      )
                    }
                    className="self-start"
                  >
                    <ButtonText>{t.karmicBridge.shareCode}</ButtonText>
                  </Button>
                </Box>
                {copiedBanner ? (
                  <Text style={styles.copiedHint}>{t.karmicBridge.copied}</Text>
                ) : null}
              </Box>
              <Text style={styles.sub}>{t.karmicBridge.shareCodeHint}</Text>
              <Button onPress={() => void refreshPair()} className="mb-4 self-start">
                <ButtonText>{t.karmicBridge.checkPartner}</ButtonText>
              </Button>
            </>
          ) : (
            <>
              <Button
                onPress={() =>
                  void (async () => {
                    setLoading(true);
                    try {
                      const code = await createPairInvite();
                      setInviteCode(code);
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "Error");
                    } finally {
                      setLoading(false);
                    }
                  })()
                }
                className="mb-4 self-start"
                disabled={loading}
              >
                <ButtonText>{t.karmicBridge.createInvite}</ButtonText>
              </Button>

              <Text style={styles.h}>{t.karmicBridge.joinSection}</Text>
              <Box style={styles.actionRowStart}>
                <Box style={styles.joinInputWrap}>
                  <TextInput
                    style={[styles.inviteInput, { marginBottom: 0 }]}
                    value={joinCode}
                    onChangeText={setJoinCode}
                    placeholder={t.karmicBridge.joinPlaceholder}
                    placeholderTextColor={theme.colors.inkMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    selectTextOnFocus
                  />
                </Box>
                <Button
                  onPress={() => {
                    void (async () => {
                      const clip = (await readClipboardText()).trim();
                      if (clip) setJoinCode(clip);
                    })();
                  }}
                  className="self-start"
                >
                  <ButtonText>{t.karmicBridge.pasteFromClipboard}</ButtonText>
                </Button>
              </Box>
              <Button
                onPress={() =>
                  void (async () => {
                    setLoading(true);
                    setError(null);
                    try {
                      const p = await acceptPairInvite(joinCode);
                      setPair(p);
                      setInviteCode(null);
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "Error");
                    } finally {
                      setLoading(false);
                    }
                  })()
                }
                className="mb-4 self-start"
                disabled={!joinCode.trim() || loading}
              >
                <ButtonText>{t.karmicBridge.joinPair}</ButtonText>
              </Button>
            </>
          )}
        </>
      ) : null}

      {/* ─── QR tab ─── */}
      {tab === "qr" ? (
        <>
          {history.length > 0 ? (
            <Text style={styles.sub}>
              {t.karmicBridge.entriesCount(history.length)}
            </Text>
          ) : (
            <Text style={styles.sub}>{t.karmicBridge.noHistory}</Text>
          )}

          {qrData ? (
            <Box className="mb-4 w-full items-stretch">
              <Box className="mb-3 items-center">
                <QRCode value={qrData} size={200} />
              </Box>
              <Text style={styles.sub}>{t.karmicBridge.qrPayloadHint}</Text>
              <Box style={styles.codeBox}>
                <Text selectable style={styles.qrPayload}>
                  {qrData}
                </Text>
                <Box style={styles.actionRow}>
                  <Button
                    onPress={() => void onCopyText(qrData)}
                    className="self-start"
                  >
                    <ButtonText>{t.karmicBridge.copyCode}</ButtonText>
                  </Button>
                  <Button
                    onPress={() =>
                      void sharePlainText(
                        qrData,
                        t.karmicBridge.sharePayloadTitle,
                      )
                    }
                    className="self-start"
                  >
                    <ButtonText>{t.karmicBridge.shareCode}</ButtonText>
                  </Button>
                </Box>
                {copiedBanner ? (
                  <Text style={styles.copiedHint}>{t.karmicBridge.copied}</Text>
                ) : null}
              </Box>
            </Box>
          ) : null}

          <Button onPress={() => void refreshMine()} className="mb-4 self-start">
            <ButtonText>{t.karmicBridge.refresh}</ButtonText>
          </Button>

          <Text style={styles.h}>{t.karmicBridge.partnerSection}</Text>
          <Text style={styles.sub}>{t.karmicBridge.addPartnerHint}</Text>
          <Box style={styles.actionRowStart}>
            <Button
              onPress={() => {
                void (async () => {
                  const clip = (await readClipboardText()).trim();
                  if (clip) setPaste(clip);
                })();
              }}
              className="mb-2 self-start"
            >
              <ButtonText>{t.karmicBridge.pasteFromClipboard}</ButtonText>
            </Button>
          </Box>
          <TextInput
            style={styles.paste}
            value={paste}
            onChangeText={setPaste}
            placeholder={t.karmicBridge.pastePlaceholder}
            placeholderTextColor={theme.colors.inkMuted}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            selectTextOnFocus
            textAlignVertical="top"
          />
          <Button
            onPress={() => applyPartner(paste)}
            className="mb-4 self-start"
            disabled={!paste.trim()}
          >
            <ButtonText>{t.karmicBridge.compare}</ButtonText>
          </Button>

          {Platform.OS !== "web" ? (
            <>
              <Button
                onPress={() => {
                  void requestPermission();
                  setScanOn((v) => !v);
                }}
                className="mb-2 self-start"
              >
                <ButtonText>
                  {scanOn ? t.karmicBridge.scanStop : t.karmicBridge.scanStart}
                </ButtonText>
              </Button>
              {scanOn && permission?.granted ? (
                <CameraView
                  style={styles.cam}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                  onBarcodeScanned={(e) => {
                    applyPartner(e.data);
                    setScanOn(false);
                  }}
                />
              ) : scanOn && !permission?.granted ? (
                <Text style={styles.sub}>{t.karmicBridge.noCameraPerm}</Text>
              ) : null}
            </>
          ) : null}
        </>
      ) : null}

      {error ? <Text style={styles.err}>{error}</Text> : null}
      {resultBlock}
    </ScreenScroll>
  );
}
