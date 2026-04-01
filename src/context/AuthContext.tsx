import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";

import { Platform } from "@/lib/platform";

import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { recordAppOpen } from "../lib/sync";

function mapAuthMessage(code: string | undefined, message: string): string {
  if (!code && !message) return "Ошибка";
  const m = message.toLowerCase();
  if (code === "invalid_credentials" || m.includes("invalid login"))
    return "Неверный email или пароль";
  if (code === "email_not_confirmed" || m.includes("email not confirmed"))
    return "Подтвердите email по ссылке из письма";
  if (m.includes("user already registered") || m.includes("already been registered"))
    return "Этот email уже зарегистрирован";
  if (m.includes("password") && m.includes("least"))
    return "Пароль слишком короткий";
  if (m.includes("invalid email")) return "Некорректный email";
  return message || code || "Ошибка";
}

export type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configured: boolean;
  appProfileLoading: boolean;
  isAppAdmin: boolean;
  signInWithPassword: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signUpWithPassword: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsEmailConfirm: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [appProfileLoading, setAppProfileLoading] = useState(false);
  const [isAppAdmin, setIsAppAdmin] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    void supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user?.id) {
      setIsAppAdmin(false);
      setAppProfileLoading(false);
      return;
    }
    let cancelled = false;
    setAppProfileLoading(true);
    void supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setAppProfileLoading(false);
        if (error || !data) {
          setIsAppAdmin(false);
          return;
        }
        setIsAppAdmin(data.is_admin === true);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void recordAppOpen(Platform.OS === "web" ? "web" : Platform.OS);
  }, [session?.user?.id]);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        return { error: "Supabase не настроен" };
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return { error: mapAuthMessage(error.code, error.message) };
      }
      return { error: null };
    },
    [],
  );

  const signUpWithPassword = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        return { error: "Supabase не настроен", needsEmailConfirm: false };
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) {
        return {
          error: mapAuthMessage(error.code, error.message),
          needsEmailConfirm: false,
        };
      }
      const needsEmailConfirm = Boolean(data.user) && !data.session;
      return { error: null, needsEmailConfirm };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isSupabaseConfigured) {
      return { error: "Supabase не настроен" };
    }
    const redirectTo =
      typeof window !== "undefined" && window.location?.origin
        ? `${window.location.origin}/`
        : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      redirectTo ? { redirectTo } : undefined,
    );
    if (error) {
      return { error: mapAuthMessage(error.code, error.message) };
    }
    return { error: null };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      configured: isSupabaseConfigured,
      appProfileLoading,
      isAppAdmin,
      signInWithPassword,
      signUpWithPassword,
      signOut,
      resetPassword,
    }),
    [
      session,
      loading,
      appProfileLoading,
      isAppAdmin,
      signInWithPassword,
      signUpWithPassword,
      signOut,
      resetPassword,
    ],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export function isRegisteredEmailUser(user: User | null): boolean {
  if (!user) return false;
  const anon =
    "is_anonymous" in user &&
    (user as { is_anonymous?: boolean }).is_anonymous === true;
  if (anon) return false;
  return Boolean(user.email?.trim());
}
