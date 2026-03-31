import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useState } from "react";

import { useRegisterHeaderSoundSettingsButton } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { ScreenScroll } from "../components/ScreenScroll";
import { useI18n } from "../i18n/I18nContext";
import {
  addQuestionAttempts,
  getOrCreateInstallId,
  getPremiumUntilIso,
  getQuestionAttemptsRemaining,
  grantPremiumMonths,
  isPremiumActive,
  revokePremium,
} from "../lib/storage";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Admin">;

export function AdminScreen({ navigation }: Props) {
  useRegisterHeaderSoundSettingsButton(navigation);
  const { t } = useI18n();
  const { theme } = useTheme();
  const [installId, setInstallId] = useState("");
  const [premium, setPremium] = useState(false);
  const [until, setUntil] = useState<string | null>(null);
  const [qLeft, setQLeft] = useState(0);

  const reload = useCallback(async () => {
    setInstallId(await getOrCreateInstallId());
    setPremium(await isPremiumActive());
    setUntil(await getPremiumUntilIso());
    setQLeft(await getQuestionAttemptsRemaining());
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <ScreenScroll
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 40,
        gap: 12,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "800", color: theme.colors.ink }}>
        {t.admin.title}
      </Text>
      <Text style={{ fontSize: 13, color: theme.colors.inkMuted }}>
        {t.admin.installId}: {installId}
      </Text>
      <Text style={{ fontSize: 13, color: theme.colors.inkMuted }}>
        {t.admin.premium}: {premium ? "yes" : "no"}{" "}
        {until ? `(${until})` : ""}
      </Text>
      <Text style={{ fontSize: 13, color: theme.colors.inkMuted }}>
        {t.admin.questions}: {qLeft}
      </Text>
      <Button onPress={() => void reload()} className="self-start">
        <ButtonText>{t.admin.refresh}</ButtonText>
      </Button>
      <Button
        onPress={() => {
          void (async () => {
            await grantPremiumMonths(1);
            await reload();
          })();
        }}
        className="self-start"
      >
        <ButtonText>{t.admin.grantMonth}</ButtonText>
      </Button>
      <Button
        onPress={() => {
          void (async () => {
            await revokePremium();
            await reload();
          })();
        }}
        className="self-start"
      >
        <ButtonText>{t.admin.revokePremium}</ButtonText>
      </Button>
      <Button
        onPress={() => {
          void (async () => {
            await addQuestionAttempts(10);
            await reload();
          })();
        }}
        className="self-start"
      >
        <ButtonText>{t.admin.addQuestions}</ButtonText>
      </Button>
    </ScreenScroll>
  );
}
