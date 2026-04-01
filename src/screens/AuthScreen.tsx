import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useMemo, useState } from "react";
import { Platform, StyleSheet } from "@/lib/platform";
import { KeyboardAvoidingView } from "react-native";

import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Pressable } from "@/components/ui/pressable";
import { TextInput } from "@/components/ui/text-input";
import { Text } from "@/components/ui/text";

import { ScreenScroll } from "../components/ScreenScroll";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nContext";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { pressScale } from "../theme/pressFeedback";
import { useTheme } from "../theme/ThemeContext";

type Props = NativeStackScreenProps<RootStackParamList, "Auth">;

type Mode = "login" | "register" | "forgot";

export function AuthScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const {
    configured,
    signInWithPassword,
    signUpWithPassword,
    resetPassword,
  } = useAuth();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const c = theme.colors;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingBottom: 40 },
        title: {
          fontSize: 22,
          fontWeight: "800",
          color: c.ink,
          marginBottom: 8,
        },
        hint: { fontSize: 14, color: c.inkMuted, marginBottom: 20 },
        label: {
          fontSize: 13,
          fontWeight: "600",
          color: c.inkMuted,
          marginBottom: 6,
        },
        input: {
          borderWidth: 1,
          borderColor: c.border,
          borderRadius: 12,
          paddingVertical: 14,
          paddingHorizontal: 14,
          fontSize: 16,
          color: c.ink,
          backgroundColor: c.inputBg,
          marginBottom: 14,
        },
        err: {
          fontSize: 14,
          color: "#c44a2e",
          marginBottom: 12,
        },
        ok: {
          fontSize: 14,
          color: c.accentDark,
          marginBottom: 12,
        },
        row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16 },
        link: { fontSize: 15, color: c.accent, fontWeight: "700" },
        disabledHint: { fontSize: 14, color: c.inkMuted, marginTop: 12 },
      }),
    [c],
  );

  const clearFeedback = useCallback(() => {
    setErr(null);
    setMsg(null);
  }, []);

  const onLogin = useCallback(async () => {
    clearFeedback();
    if (!email.trim() || !password) {
      setErr(t.auth.fillAll);
      return;
    }
    setBusy(true);
    const { error } = await signInWithPassword(email, password);
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    navigation.goBack();
  }, [clearFeedback, email, password, navigation, signInWithPassword, t.auth.fillAll]);

  const onRegister = useCallback(async () => {
    clearFeedback();
    if (!email.trim() || !password) {
      setErr(t.auth.fillAll);
      return;
    }
    if (password.length < 6) {
      setErr(t.auth.passwordShort);
      return;
    }
    if (password !== password2) {
      setErr(t.auth.passwordMismatch);
      return;
    }
    setBusy(true);
    const { error, needsEmailConfirm } = await signUpWithPassword(
      email,
      password,
    );
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    if (needsEmailConfirm) {
      setMsg(t.auth.checkEmail);
      return;
    }
    navigation.goBack();
  }, [
    clearFeedback,
    email,
    password,
    password2,
    navigation,
    signUpWithPassword,
    t.auth.checkEmail,
    t.auth.fillAll,
    t.auth.passwordMismatch,
    t.auth.passwordShort,
  ]);

  const onForgot = useCallback(async () => {
    clearFeedback();
    if (!email.trim()) {
      setErr(t.auth.emailRequired);
      return;
    }
    setBusy(true);
    const { error } = await resetPassword(email);
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    setMsg(t.auth.resetSent);
  }, [clearFeedback, email, resetPassword, t.auth.emailRequired, t.auth.resetSent]);

  if (!configured) {
    return (
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t.auth.title}</Text>
        <Text style={styles.disabledHint}>{t.auth.cloudDisabled}</Text>
      </ScreenScroll>
    );
  }

  const body = (
    <>
      <Text style={styles.title}>{t.auth.title}</Text>
      <Text style={styles.hint}>
        {mode === "login"
          ? t.auth.hintLogin
          : mode === "register"
            ? t.auth.hintRegister
            : t.auth.hintForgot}
      </Text>

      <Text style={styles.label}>{t.auth.email}</Text>
      <TextInput
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          clearFeedback();
        }}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        placeholder={t.auth.emailPlaceholder}
        style={styles.input}
      />

      {mode !== "forgot" ? (
        <>
          <Text style={styles.label}>{t.auth.password}</Text>
          <TextInput
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              clearFeedback();
            }}
            secureTextEntry
            placeholder="••••••••"
            style={styles.input}
          />
        </>
      ) : null}

      {mode === "register" ? (
        <>
          <Text style={styles.label}>{t.auth.passwordRepeat}</Text>
          <TextInput
            value={password2}
            onChangeText={(v) => {
              setPassword2(v);
              clearFeedback();
            }}
            secureTextEntry
            placeholder="••••••••"
            style={styles.input}
          />
        </>
      ) : null}

      {err ? <Text style={styles.err}>{err}</Text> : null}
      {msg ? <Text style={styles.ok}>{msg}</Text> : null}

      {mode === "login" ? (
        <Button onPress={() => void onLogin()} disabled={busy}>
          <ButtonText>{t.auth.signIn}</ButtonText>
        </Button>
      ) : null}
      {mode === "register" ? (
        <Button onPress={() => void onRegister()} disabled={busy}>
          <ButtonText>{t.auth.signUp}</ButtonText>
        </Button>
      ) : null}
      {mode === "forgot" ? (
        <Button onPress={() => void onForgot()} disabled={busy}>
          <ButtonText>{t.auth.sendReset}</ButtonText>
        </Button>
      ) : null}

      <Box style={styles.row}>
        {mode !== "login" ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode("login");
              clearFeedback();
            }}
            style={({ pressed }) => [pressed && pressScale]}
          >
            <Text style={styles.link}>{t.auth.toLogin}</Text>
          </Pressable>
        ) : null}
        {mode !== "register" ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode("register");
              clearFeedback();
            }}
            style={({ pressed }) => [pressed && pressScale]}
          >
            <Text style={styles.link}>{t.auth.toRegister}</Text>
          </Pressable>
        ) : null}
        {mode === "login" ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode("forgot");
              clearFeedback();
            }}
            style={({ pressed }) => [pressed && pressScale]}
          >
            <Text style={styles.link}>{t.auth.forgotPassword}</Text>
          </Pressable>
        ) : null}
      </Box>
    </>
  );

  if (Platform.OS === "ios" || Platform.OS === "android") {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScreenScroll contentContainerStyle={styles.scroll}>{body}</ScreenScroll>
      </KeyboardAvoidingView>
    );
  }

  return <ScreenScroll contentContainerStyle={styles.scroll}>{body}</ScreenScroll>;
}
