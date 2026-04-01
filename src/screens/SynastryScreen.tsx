import { CameraView, useCameraPermissions } from "expo-camera";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useRegisterHeaderSoundSettingsButton } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import QRCode from "react-native-qrcode-svg";
import { Box } from "@/components/ui/box";
import { TextInput } from "@/components/ui/text-input";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Platform, StyleSheet } from "@/lib/platform";

import { ScreenScroll } from "../components/ScreenScroll";
import { cardByIndex } from "../data/deck";
import { useI18n } from "../i18n/I18nContext";
import {
  copyText,
  readClipboardText,
  sharePlainText,
} from "../lib/clipboardShare";
import { hapticLight } from "../lib/haptics";
import { loadHistory } from "../lib/storage";
import { mergeSynastry } from "../lib/synastryMerge";
import {
  decodeSynastryPayload,
  encodeSynastryPayload,
  payloadFromHistoryEntry,
  type SynastryPayloadV1,
} from "../lib/synastryPayload";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Synastry">;

export function SynastryScreen({ navigation }: Props) {
  useRegisterHeaderSoundSettingsButton(navigation);
  const { t } = useI18n();
  const { theme } = useTheme();
  const [mine, setMine] = useState<SynastryPayloadV1 | null>(null);
  const [qrData, setQrData] = useState<string | null>(null);
  const [paste, setPaste] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanOn, setScanOn] = useState(false);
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

  const refreshMine = useCallback(async () => {
    const h = await loadHistory();
    const e = h[0];
    if (!e) {
      setMine(null);
      setQrData(null);
      return;
    }
    const p = payloadFromHistoryEntry(e);
    setMine(p);
    setQrData(encodeSynastryPayload(p));
  }, []);

  useEffect(() => {
    void refreshMine();
  }, [refreshMine]);

  const applyPartner = useCallback(
    (raw: string) => {
      const partner = decodeSynastryPayload(raw.trim());
      if (!partner || !mine) {
        setResult(t.synastry.badPayload);
        return;
      }
      const m = mergeSynastry(mine, partner);
      const sameNames = m.sameCards.map((i) => cardByIndex(i).displayName);
      const suitRu = m.suitOverlap.map((s) => {
        const k = s as keyof typeof t.browse.suitLabels;
        return t.browse.suitLabels[k] ?? s;
      });
      setResult(
        t.synastry.resultLines({
          same: sameNames.length ? sameNames.join(", ") : "—",
          suits: suitRu.length ? suitRu.join(", ") : "—",
        })
      );
    },
    [mine, t]
  );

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
        sub: { fontSize: 14, color: theme.colors.inkMuted, marginBottom: 12 },
        paste: {
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: 10,
          padding: 10,
          color: theme.colors.ink,
          minHeight: 80,
          marginBottom: 8,
        },
        result: {
          fontSize: 14,
          color: theme.colors.ink,
          lineHeight: 22,
          marginTop: 12,
        },
        cam: { height: 220, borderRadius: 12, overflow: "hidden" },
        codeBox: {
          padding: 14,
          borderRadius: 12,
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 1,
          borderColor: theme.colors.border,
          marginBottom: 12,
          alignItems: "stretch",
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
    [theme.colors]
  );

  return (
    <ScreenScroll contentContainerStyle={styles.scroll}>
      <Text style={styles.h}>{t.synastry.title}</Text>
      <Text style={styles.sub}>{t.synastry.intro}</Text>

      {mine ? (
        <Text style={styles.sub}>
          {t.synastry.mineSummary(
            mine.indices.map((i) => cardByIndex(i).displayName).join(", ")
          )}
        </Text>
      ) : (
        <Text style={styles.sub}>{t.synastry.noHistory}</Text>
      )}

      {qrData ? (
        <Box className="mb-4 w-full items-stretch">
          <Box className="mb-3 items-center">
            <QRCode value={qrData} size={200} />
          </Box>
          <Text style={styles.sub}>{t.synastry.qrPayloadHint}</Text>
          <Box style={styles.codeBox}>
            <Text selectable style={styles.qrPayload}>
              {qrData}
            </Text>
            <Box style={styles.actionRow}>
              <Button
                onPress={() => void onCopyText(qrData)}
                className="self-start"
              >
                <ButtonText>{t.synastry.copyCode}</ButtonText>
              </Button>
              <Button
                onPress={() =>
                  void sharePlainText(qrData, t.synastry.shareTitle)
                }
                className="self-start"
              >
                <ButtonText>{t.synastry.shareCode}</ButtonText>
              </Button>
            </Box>
            {copiedBanner ? (
              <Text style={styles.copiedHint}>{t.synastry.copied}</Text>
            ) : null}
          </Box>
        </Box>
      ) : null}

      <Button onPress={() => void refreshMine()} className="mb-4 self-start">
        <ButtonText>{t.synastry.refresh}</ButtonText>
      </Button>

      <Text style={styles.h}>{t.synastry.partnerSection}</Text>
      <Text style={styles.sub}>{t.synastry.addPartnerHint}</Text>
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
          <ButtonText>{t.synastry.pasteFromClipboard}</ButtonText>
        </Button>
      </Box>
      <TextInput
        style={styles.paste}
        value={paste}
        onChangeText={setPaste}
        placeholder={t.synastry.pastePlaceholder}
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
        <ButtonText>{t.synastry.applyPaste}</ButtonText>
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
              {scanOn ? t.synastry.scanStop : t.synastry.scanStart}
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
            <Text style={styles.sub}>{t.synastry.noCameraPerm}</Text>
          ) : null}
        </>
      ) : null}

      {result ? <Text style={styles.result}>{result}</Text> : null}
    </ScreenScroll>
  );
}
