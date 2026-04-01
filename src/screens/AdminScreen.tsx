import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";

import { useRegisterHeaderSoundSettingsButton } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Box } from "@/components/ui/box";
import { ScreenScroll } from "../components/ScreenScroll";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nContext";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Admin">;

type ProfileRow = {
  id: string;
  email: string | null;
  display_name: string | null;
  install_id: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  is_admin: boolean;
};

type InstallRow = {
  install_id: string;
  first_open_at: string;
  last_open_at: string;
  platform: string | null;
  linked_user_id: string | null;
};

function fmtIso(s: string | null): string {
  if (!s) return "—";
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleString("ru-RU");
}

export function AdminScreen({ navigation }: Props) {
  useRegisterHeaderSoundSettingsButton(navigation);
  const { t } = useI18n();
  const { theme } = useTheme();
  const { isAppAdmin, appProfileLoading, configured } = useAuth();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [installs, setInstalls] = useState<InstallRow[]>([]);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    if (!configured || !isSupabaseConfigured) {
      navigation.goBack();
      return;
    }
    if (appProfileLoading) return;
    if (!isAppAdmin) navigation.goBack();
  }, [navigation, configured, appProfileLoading, isAppAdmin]);

  const reload = useCallback(async () => {
    if (!isSupabaseConfigured || !isAppAdmin) return;
    setLoading(true);
    setLoadErr(null);
    const [pr, ins] = await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id, email, display_name, install_id, created_at, last_sign_in_at, is_admin",
        )
        .order("created_at", { ascending: false })
        .limit(500),
      supabase
        .from("app_install_stats")
        .select(
          "install_id, first_open_at, last_open_at, platform, linked_user_id",
        )
        .order("last_open_at", { ascending: false })
        .limit(500),
    ]);
    setLoading(false);
    if (pr.error) {
      setLoadErr(pr.error.message);
      return;
    }
    if (ins.error) {
      setLoadErr(ins.error.message);
      return;
    }
    setProfiles((pr.data ?? []) as ProfileRow[]);
    setInstalls((ins.data ?? []) as InstallRow[]);
  }, [isAppAdmin]);

  useEffect(() => {
    if (!isAppAdmin || appProfileLoading) return;
    void reload();
  }, [isAppAdmin, appProfileLoading, reload]);

  if (!configured || !isSupabaseConfigured || appProfileLoading || !isAppAdmin) {
    return null;
  }

  return (
    <ScreenScroll
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 40,
        gap: 16,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "800", color: theme.colors.ink }}>
        {t.admin.title}
      </Text>
      {loadErr ? (
        <Text style={{ fontSize: 13, color: theme.colors.inkMuted }}>
          {t.admin.loadError}: {loadErr}
        </Text>
      ) : null}
      <Button onPress={() => void reload()} className="self-start" disabled={loading}>
        <ButtonText>{t.admin.refresh}</ButtonText>
      </Button>

      <Text style={{ fontSize: 15, fontWeight: "800", color: theme.colors.ink }}>
        {t.admin.accountsSection} ({profiles.length})
      </Text>
      {profiles.map((p) => (
        <Box
          key={p.id}
          style={{
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.bgElevated,
            gap: 4,
          }}
        >
          <Text style={{ fontSize: 13, color: theme.colors.ink, fontWeight: "700" }}>
            {p.email?.trim() || t.admin.anon}
            {p.is_admin ? ` · ${t.admin.adminBadge}` : ""}
          </Text>
          {p.display_name?.trim() ? (
            <Text style={{ fontSize: 12, color: theme.colors.inkMuted }}>
              {p.display_name}
            </Text>
          ) : null}
          <Text style={{ fontSize: 11, color: theme.colors.inkMuted }}>
            {t.admin.registered}: {fmtIso(p.created_at)}
          </Text>
          <Text style={{ fontSize: 11, color: theme.colors.inkMuted }}>
            {t.admin.lastLogin}: {fmtIso(p.last_sign_in_at)}
          </Text>
          {p.install_id ? (
            <Text style={{ fontSize: 11, color: theme.colors.inkMuted }}>
              {t.admin.installId}: {p.install_id}
            </Text>
          ) : null}
        </Box>
      ))}

      <Text style={{ fontSize: 15, fontWeight: "800", color: theme.colors.ink }}>
        {t.admin.installsSection} ({installs.length})
      </Text>
      <Text style={{ fontSize: 12, color: theme.colors.inkMuted }}>
        {t.admin.totalInstalls(installs.length)}
      </Text>
      {installs.map((row) => (
        <Box
          key={row.install_id}
          style={{
            padding: 10,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: theme.colors.border,
            gap: 4,
          }}
        >
          <Text
            style={{ fontSize: 12, color: theme.colors.ink, fontFamily: "monospace" }}
            selectable
          >
            {row.install_id}
          </Text>
          <Text style={{ fontSize: 11, color: theme.colors.inkMuted }}>
            {t.admin.platform}: {row.platform ?? "—"}
          </Text>
          <Text style={{ fontSize: 11, color: theme.colors.inkMuted }}>
            {t.admin.firstOpen}: {fmtIso(row.first_open_at)}
          </Text>
          <Text style={{ fontSize: 11, color: theme.colors.inkMuted }}>
            {t.admin.lastOpen}: {fmtIso(row.last_open_at)}
          </Text>
          {row.linked_user_id ? (
            <Text style={{ fontSize: 11, color: theme.colors.inkMuted }} selectable>
              {t.admin.linkedUser}: {row.linked_user_id}
            </Text>
          ) : null}
        </Box>
      ))}
    </ScreenScroll>
  );
}
