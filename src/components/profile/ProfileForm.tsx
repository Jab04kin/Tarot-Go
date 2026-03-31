import { useCallback, useEffect, useMemo, useState } from "react";
import { Box } from "@/components/ui/box";
import { Image } from "@/components/ui/image";
import { TextInput } from "@/components/ui/text-input";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Platform, StyleSheet } from "@/lib/platform";

import { FilterChipButton } from "@/components/ui/FilterChipButton";
import { useUser } from "@/context/UserContext";
import { useI18n } from "@/i18n/I18nContext";
import {
  digitsDdMmYyyyToIso,
  formatBirthDigitsDdMmYyyy,
  isoToBirthDigitsDdMmYyyy,
  parseBirthDateISO,
} from "@/lib/natal";
import { getUserProfile, setUserProfile, type UserGender } from "@/lib/storage";
import { useTheme } from "@/theme/ThemeContext";

export function ProfileForm() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { refresh } = useUser();
  const [name, setName] = useState("");
  const [birthDigits, setBirthDigits] = useState("");
  const [gender, setGender] = useState<UserGender | null>(null);
  const [avatar, setAvatar] = useState("");
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const p = await getUserProfile();
    if (p) {
      setName(p.displayName ?? "");
      setBirthDigits(isoToBirthDigitsDdMmYyyy(p.birthDateISO));
      setGender(p.gender);
      setAvatar(p.avatarUri ?? "");
    } else {
      setName("");
      setBirthDigits("");
      setGender(null);
      setAvatar("");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const birthIso = useMemo(() => digitsDdMmYyyyToIso(birthDigits), [birthDigits]);
  const parsedBirth = useMemo(
    () => (birthIso ? parseBirthDateISO(birthIso) : null),
    [birthIso]
  );

  const save = useCallback(async () => {
    if (!parsedBirth || gender === null || !birthIso) return;
    await setUserProfile({
      birthDateISO: birthIso,
      gender,
      displayName: name.trim() || undefined,
      avatarUri: avatar.trim() || undefined,
    });
    await refresh();
    void load();
  }, [parsedBirth, gender, birthIso, name, avatar, refresh, load]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        h: {
          fontSize: 14,
          fontWeight: "700",
          color: theme.colors.inkMuted,
          marginBottom: 8,
          marginTop: 12,
        },
        hFirst: { marginTop: 0 },
        input: {
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: 10,
          padding: 12,
          color: theme.colors.ink,
          backgroundColor: theme.colors.bgElevated,
          marginBottom: 10,
        },
        hint: { fontSize: 12, color: theme.colors.inkMuted, marginBottom: 10 },
        chipRow: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 12,
          alignItems: "flex-start",
        },
        avatarWrap: {
          alignSelf: "flex-start",
          marginBottom: 10,
          width: 72,
          height: 72,
          borderRadius: 36,
          overflow: "hidden",
          backgroundColor: theme.colors.bgElevated,
          borderWidth: 2,
          borderColor: theme.colors.border,
          alignItems: "center",
          justifyContent: "center",
        },
        avatarImg: { width: 72, height: 72 },
        avatarPlaceholder: {
          fontSize: 28,
          color: theme.colors.inkMuted,
        },
      }),
    [theme.colors]
  );

  if (!ready) {
    return null;
  }

  return (
    <Box>
      <Text style={[styles.h, styles.hFirst]}>{t.settings.profileSection}</Text>
      <Text style={[styles.h, { marginTop: 0, color: theme.colors.ink, fontSize: 15 }]}>
        {t.profile.nameLabel}
      </Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder={t.profile.namePlaceholder}
        placeholderTextColor={theme.colors.inkMuted}
      />

      <Text style={[styles.h, { marginTop: 4, color: theme.colors.ink, fontSize: 15 }]}>
        {t.natal.genderLabel}
      </Text>
      <Box style={styles.chipRow}>
        <FilterChipButton
          label={t.natal.genderMale}
          selected={gender === "male"}
          onPress={() => setGender("male")}
          accessibilityLabel={t.natal.genderMale}
        />
        <FilterChipButton
          label={t.natal.genderFemale}
          selected={gender === "female"}
          onPress={() => setGender("female")}
          accessibilityLabel={t.natal.genderFemale}
        />
        <FilterChipButton
          label={t.natal.genderNonbinary}
          selected={gender === "nonbinary"}
          onPress={() => setGender("nonbinary")}
          accessibilityLabel={t.natal.genderNonbinary}
        />
        <FilterChipButton
          label={t.natal.genderSkip}
          selected={gender === "prefer_not_to_say"}
          onPress={() => setGender("prefer_not_to_say")}
          accessibilityLabel={t.natal.genderSkip}
        />
      </Box>

      <Text style={[styles.h, { marginTop: 4, color: theme.colors.ink, fontSize: 15 }]}>
        {t.natal.birthLabel}
      </Text>
      <TextInput
        value={formatBirthDigitsDdMmYyyy(birthDigits)}
        onChangeText={(x) => setBirthDigits(x.replace(/\D/g, "").slice(0, 8))}
        placeholder={t.natal.birthPlaceholder}
        placeholderTextColor={theme.colors.inkMuted}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="number-pad"
        maxLength={10}
        {...(Platform.OS === "web" ? { inputMode: "numeric" as const } : {})}
      />

      <Text style={[styles.h, { marginTop: 4, color: theme.colors.ink, fontSize: 15 }]}>
        {t.profile.avatarLabel}
      </Text>
      <Text style={styles.hint}>{t.profile.avatarHint}</Text>
      <Box style={styles.avatarWrap}>
        {avatar.trim() ? (
          <Image
            source={{ uri: avatar.trim() }}
            style={styles.avatarImg}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.avatarPlaceholder}>?</Text>
        )}
      </Box>
      <TextInput
        style={styles.input}
        value={avatar}
        onChangeText={setAvatar}
        placeholder="https://"
        placeholderTextColor={theme.colors.inkMuted}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Button
        onPress={() => void save()}
        className="self-start mb-1"
        disabled={!parsedBirth || gender === null}
      >
        <ButtonText>{t.profile.save}</ButtonText>
      </Button>
    </Box>
  );
}
