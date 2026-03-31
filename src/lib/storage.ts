import AsyncStorage from "@react-native-async-storage/async-storage";

import type { DeckId } from "../data/deckConfig";
import { DEFAULT_DECK_ID } from "../data/deckConfig";

const KEY_INSTALL = "tarot_go_install_id";
const KEY_DAILY_N = "tarot_go_daily_n";
const KEY_WEEKLY_N = "tarot_go_weekly_n";
const KEY_NOTIF = "tarot_go_notif_enabled";
const KEY_NOTIF_HOUR = "tarot_go_notif_hour";
const KEY_NOTIF_MIN = "tarot_go_notif_min";
const KEY_HISTORY = "tarot_go_history_v1";
const KEY_THEME = "tarot_go_theme";
const KEY_DECK = "tarot_go_deck_v1";
const KEY_USER_PROFILE = "tarot_go_user_profile_v1";
const KEY_QUESTION_REMAINING = "tarot_go_question_remaining_v1";
const KEY_PREMIUM_UNTIL = "tarot_go_premium_until_v1";
const KEY_SOUND = "tarot_go_sound_v1";

export type SoundTheme = "meditation" | "mystic";

export type StoredSoundSettings = {
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  vibrationEnabled: boolean;
  soundTheme: SoundTheme;
};

const DEFAULT_SOUND: StoredSoundSettings = {
  musicEnabled: true,
  musicVolume: 0.35,
  sfxEnabled: true,
  vibrationEnabled: true,
  soundTheme: "mystic",
};

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_SOUND.musicVolume;
  return Math.max(0, Math.min(1, n));
}

function isSoundTheme(x: unknown): x is SoundTheme {
  return x === "meditation" || x === "mystic";
}

function parseSoundSettings(raw: string | null): StoredSoundSettings {
  if (!raw) return DEFAULT_SOUND;
  try {
    const p = JSON.parse(raw) as unknown;
    if (!p || typeof p !== "object") return DEFAULT_SOUND;
    const o = p as Record<string, unknown>;
    return {
      musicEnabled: o.musicEnabled === false ? false : true,
      musicVolume: clamp01(
        typeof o.musicVolume === "number" ? o.musicVolume : DEFAULT_SOUND.musicVolume
      ),
      sfxEnabled: o.sfxEnabled === false ? false : true,
      vibrationEnabled: o.vibrationEnabled === false ? false : true,
      soundTheme: isSoundTheme(o.soundTheme)
        ? o.soundTheme
        : DEFAULT_SOUND.soundTheme,
    };
  } catch {
    return DEFAULT_SOUND;
  }
}

export async function getSoundSettings(): Promise<StoredSoundSettings> {
  const raw = await AsyncStorage.getItem(KEY_SOUND);
  return parseSoundSettings(raw);
}

export async function setSoundSettings(s: StoredSoundSettings): Promise<void> {
  await AsyncStorage.setItem(
    KEY_SOUND,
    JSON.stringify({
      musicEnabled: s.musicEnabled,
      musicVolume: clamp01(s.musicVolume),
      sfxEnabled: s.sfxEnabled,
      vibrationEnabled: s.vibrationEnabled,
      soundTheme: s.soundTheme,
    })
  );
}

export const QUESTION_ATTEMPTS_INITIAL = 7;

export type StoredThemeMode = "light" | "dark";

export type UserGender = "female" | "male" | "nonbinary" | "prefer_not_to_say";

export type UserProfile = {
  birthDateISO: string;
  gender: UserGender;
  displayName?: string;
  avatarUri?: string;
};

export type HistoryEntry = {
  id: string;
  at: string;
  mode: "daily" | "weekly" | "question" | "spread" | "natal";
  n: 1 | 2 | 3 | 12;
  indices: number[];
  label?: string;
  tags?: string[];
  aiText?: string;
};

function randomId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function getThemeMode(): Promise<StoredThemeMode> {
  const x = await AsyncStorage.getItem(KEY_THEME);
  return x === "dark" ? "dark" : "light";
}

export async function setThemeMode(mode: StoredThemeMode): Promise<void> {
  await AsyncStorage.setItem(KEY_THEME, mode);
}

export async function getDeckId(): Promise<DeckId> {
  const x = await AsyncStorage.getItem(KEY_DECK);
  if (x === "marseille") return "marseille";
  return DEFAULT_DECK_ID;
}

export async function setDeckId(id: DeckId): Promise<void> {
  await AsyncStorage.setItem(KEY_DECK, id);
}

function isUserGender(x: unknown): x is UserGender {
  return (
    x === "female" ||
    x === "male" ||
    x === "nonbinary" ||
    x === "prefer_not_to_say"
  );
}

function parseUserProfile(raw: string | null): UserProfile | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as unknown;
    if (!p || typeof p !== "object") return null;
    const o = p as Record<string, unknown>;
    const birth = o.birthDateISO;
    const gender = o.gender;
    if (typeof birth !== "string" || !isUserGender(gender)) return null;
    const displayName =
      typeof o.displayName === "string" ? o.displayName : undefined;
    const avatarUri =
      typeof o.avatarUri === "string" ? o.avatarUri : undefined;
    return { birthDateISO: birth, gender, displayName, avatarUri };
  } catch {
    return null;
  }
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const raw = await AsyncStorage.getItem(KEY_USER_PROFILE);
  return parseUserProfile(raw);
}

export async function setUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEY_USER_PROFILE, JSON.stringify(profile));
}

export async function getOrCreateInstallId(): Promise<string> {
  const x = await AsyncStorage.getItem(KEY_INSTALL);
  if (x) return x;
  const id = randomId();
  await AsyncStorage.setItem(KEY_INSTALL, id);
  return id;
}

export async function getDailyCardCount(): Promise<1 | 2 | 3> {
  const x = await AsyncStorage.getItem(KEY_DAILY_N);
  if (x === "2") return 2;
  if (x === "3") return 3;
  return 1;
}

export async function setDailyCardCount(n: 1 | 2 | 3): Promise<void> {
  await AsyncStorage.setItem(KEY_DAILY_N, String(n));
}

export async function getWeeklyCardCount(): Promise<1 | 2 | 3> {
  const x = await AsyncStorage.getItem(KEY_WEEKLY_N);
  if (x === "2") return 2;
  if (x === "3") return 3;
  return 1;
}

export async function setWeeklyCardCount(n: 1 | 2 | 3): Promise<void> {
  await AsyncStorage.setItem(KEY_WEEKLY_N, String(n));
}

export async function getQuestionAttemptsRemaining(): Promise<number> {
  const x = await AsyncStorage.getItem(KEY_QUESTION_REMAINING);
  if (x === null) return QUESTION_ATTEMPTS_INITIAL;
  const n = parseInt(x, 10);
  if (!Number.isFinite(n) || n < 0) return QUESTION_ATTEMPTS_INITIAL;
  return n;
}

export async function tryConsumeQuestionAttempt(): Promise<boolean> {
  if (await isPremiumActive()) return true;
  const r = await getQuestionAttemptsRemaining();
  if (r <= 0) return false;
  await AsyncStorage.setItem(KEY_QUESTION_REMAINING, String(r - 1));
  return true;
}

export async function getPremiumUntilIso(): Promise<string | null> {
  return AsyncStorage.getItem(KEY_PREMIUM_UNTIL);
}

export async function isPremiumActive(): Promise<boolean> {
  const iso = await getPremiumUntilIso();
  if (!iso) return false;
  const t = Date.parse(iso);
  return Number.isFinite(t) && t > Date.now();
}

export async function grantPremiumMonths(months: number): Promise<void> {
  const now = Date.now();
  const cur = await getPremiumUntilIso();
  const prevEnd = cur ? Date.parse(cur) : NaN;
  const base =
    Number.isFinite(prevEnd) && prevEnd > now ? prevEnd : now;
  const d = new Date(base);
  d.setMonth(d.getMonth() + months);
  await AsyncStorage.setItem(KEY_PREMIUM_UNTIL, d.toISOString());
}

export async function revokePremium(): Promise<void> {
  await AsyncStorage.removeItem(KEY_PREMIUM_UNTIL);
}

export async function addQuestionAttempts(delta: number): Promise<number> {
  const r = await getQuestionAttemptsRemaining();
  const next = Math.max(0, r + delta);
  await AsyncStorage.setItem(KEY_QUESTION_REMAINING, String(next));
  return next;
}

export async function getNotifSettings(): Promise<{
  enabled: boolean;
  hour: number;
  minute: number;
}> {
  const en = (await AsyncStorage.getItem(KEY_NOTIF)) === "1";
  const h = parseInt((await AsyncStorage.getItem(KEY_NOTIF_HOUR)) ?? "9", 10);
  const m = parseInt((await AsyncStorage.getItem(KEY_NOTIF_MIN)) ?? "0", 10);
  return {
    enabled: en,
    hour: Number.isFinite(h) ? h : 9,
    minute: Number.isFinite(m) ? m : 0,
  };
}

export async function setNotifSettings(
  enabled: boolean,
  hour: number,
  minute: number
): Promise<void> {
  await AsyncStorage.setItem(KEY_NOTIF, enabled ? "1" : "0");
  await AsyncStorage.setItem(KEY_NOTIF_HOUR, String(hour));
  await AsyncStorage.setItem(KEY_NOTIF_MIN, String(minute));
}

function normalizeHistoryEntry(x: unknown): HistoryEntry | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const id = o.id;
  const at = o.at;
  const mode = o.mode;
  const n = o.n;
  const indices = o.indices;
  if (typeof id !== "string" || typeof at !== "string") return null;
  if (
    mode !== "daily" &&
    mode !== "weekly" &&
    mode !== "question" &&
    mode !== "spread" &&
    mode !== "natal"
  ) {
    return null;
  }
  if (n !== 1 && n !== 2 && n !== 3 && n !== 12) return null;
  if (!Array.isArray(indices) || !indices.every((i) => typeof i === "number")) {
    return null;
  }
  const label = typeof o.label === "string" ? o.label : undefined;
  const tags = Array.isArray(o.tags)
    ? o.tags.filter((t): t is string => typeof t === "string")
    : undefined;
  const aiText =
    typeof o.aiText === "string" && o.aiText.trim().length > 0
      ? o.aiText.trim()
      : undefined;
  return {
    id,
    at,
    mode,
    n: n as HistoryEntry["n"],
    indices,
    label,
    tags: tags && tags.length > 0 ? tags : undefined,
    aiText,
  };
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  const raw = await AsyncStorage.getItem(KEY_HISTORY);
  if (!raw) return [];
  try {
    const p = JSON.parse(raw) as unknown;
    if (!Array.isArray(p)) return [];
    const out: HistoryEntry[] = [];
    for (const item of p) {
      const e = normalizeHistoryEntry(item);
      if (e) out.push(e);
    }
    return out.slice(0, 30);
  } catch {
    return [];
  }
}

export async function pushHistory(
  entry: Omit<HistoryEntry, "id" | "at">
): Promise<string> {
  const list = await loadHistory();
  const full: HistoryEntry = {
    ...entry,
    id: randomId(),
    at: new Date().toISOString(),
  };
  const next = [full, ...list].slice(0, 30);
  await AsyncStorage.setItem(KEY_HISTORY, JSON.stringify(next));
  return full.id;
}

export async function updateHistoryQuestionAi(
  id: string,
  aiText: string
): Promise<void> {
  const trimmed = aiText.trim();
  if (!trimmed) return;
  const list = await loadHistory();
  const idx = list.findIndex((e) => e.id === id);
  if (idx < 0) return;
  const e = list[idx];
  if (e.mode !== "question") return;
  const next = [...list];
  next[idx] = { ...e, aiText: trimmed };
  await AsyncStorage.setItem(KEY_HISTORY, JSON.stringify(next));
}
