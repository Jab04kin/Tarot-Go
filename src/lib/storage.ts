import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY_INSTALL = "tarot_go_install_id";
const KEY_DAILY_N = "tarot_go_daily_n";
const KEY_WEEKLY_N = "tarot_go_weekly_n";
const KEY_NOTIF = "tarot_go_notif_enabled";
const KEY_NOTIF_HOUR = "tarot_go_notif_hour";
const KEY_NOTIF_MIN = "tarot_go_notif_min";
const KEY_HISTORY = "tarot_go_history_v1";
const KEY_THEME = "tarot_go_theme";

export type StoredThemeMode = "light" | "dark";

export type HistoryEntry = {
  id: string;
  at: string;
  mode: "daily" | "weekly" | "question" | "spread";
  n: 1 | 2 | 3;
  indices: number[];
  label?: string;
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

export async function loadHistory(): Promise<HistoryEntry[]> {
  const raw = await AsyncStorage.getItem(KEY_HISTORY);
  if (!raw) return [];
  try {
    const p = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(p) ? p.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export async function pushHistory(entry: Omit<HistoryEntry, "id" | "at">): Promise<void> {
  const list = await loadHistory();
  const full: HistoryEntry = {
    ...entry,
    id: randomId(),
    at: new Date().toISOString(),
  };
  const next = [full, ...list].slice(0, 30);
  await AsyncStorage.setItem(KEY_HISTORY, JSON.stringify(next));
}
