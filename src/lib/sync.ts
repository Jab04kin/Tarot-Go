/**
 * Supabase sync layer for pairs and shared history.
 * All methods are no-ops when Supabase is not configured (offline-only mode).
 */
import { supabase, isSupabaseConfigured } from "./supabase";
import { getOrCreateInstallId, type HistoryEntry } from "./storage";

/* ───────────────── Auth helpers ───────────────── */

export async function signUpAnon(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data.user?.id ?? null;
}

export async function getSessionUserId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user?.id ?? null;
}

export async function recordAppOpen(platformLabel: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  const installId = await getOrCreateInstallId();
  const { error } = await supabase.rpc("record_app_open", {
    p_install_id: installId,
    p_platform: platformLabel,
  });
  if (error && typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn("[recordAppOpen]", error.message);
  }
}

export async function updateProfile(fields: {
  display_name?: string;
  avatar_url?: string;
  install_id?: string;
}): Promise<void> {
  const uid = await getSessionUserId();
  if (!uid) return;
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: uid, ...fields });
  if (error) throw error;
}

/* ───────────────── Pair management ───────────────── */

export type PairRow = {
  id: string;
  user_a: string;
  user_b: string | null;
  invite_code: string;
  status: string;
};

/** Create a new pair and return the invite code. */
export async function createPairInvite(): Promise<string> {
  const uid = await getSessionUserId();
  if (!uid) throw new Error("Not authenticated");
  const { data, error } = await supabase
    .from("pairs")
    .insert({ user_a: uid })
    .select("invite_code")
    .single();
  if (error) throw error;
  return data.invite_code;
}

/** Accept an invite and join the pair. */
export async function acceptPairInvite(code: string): Promise<PairRow> {
  const uid = await getSessionUserId();
  if (!uid) throw new Error("Not authenticated");
  // Find the pending pair
  const { data: pair, error: findErr } = await supabase
    .from("pairs")
    .select("*")
    .eq("invite_code", code.trim().toLowerCase())
    .eq("status", "pending")
    .single();
  if (findErr || !pair) throw new Error("Invite not found or expired");
  if (pair.user_a === uid) throw new Error("Cannot join own pair");
  // Activate
  const { data: updated, error: upErr } = await supabase
    .from("pairs")
    .update({ user_b: uid, status: "active" })
    .eq("id", pair.id)
    .select("*")
    .single();
  if (upErr) throw upErr;
  return updated as PairRow;
}

/** Get the user's active pair (if any). */
export async function getActivePair(): Promise<PairRow | null> {
  const uid = await getSessionUserId();
  if (!uid) return null;
  const { data, error } = await supabase
    .from("pairs")
    .select("*")
    .eq("status", "active")
    .or(`user_a.eq.${uid},user_b.eq.${uid}`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as PairRow | null;
}

/** Get the user's pending invite (if any). */
export async function getPendingInvite(): Promise<{ invite_code: string } | null> {
  const uid = await getSessionUserId();
  if (!uid) return null;
  const { data, error } = await supabase
    .from("pairs")
    .select("invite_code")
    .eq("user_a", uid)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Dissolve a pair. */
export async function dissolvePair(pairId: string): Promise<void> {
  const { error } = await supabase
    .from("pairs")
    .update({ status: "dissolved" })
    .eq("id", pairId);
  if (error) throw error;
}

/* ───────────────── Shared history ───────────────── */

/** Push a local HistoryEntry to the shared pair history. */
export async function pushSharedEntry(
  pairId: string,
  entry: HistoryEntry,
): Promise<void> {
  const uid = await getSessionUserId();
  if (!uid) return;
  const { error } = await supabase.from("shared_history").insert({
    user_id: uid,
    pair_id: pairId,
    mode: entry.mode,
    n: entry.n,
    indices: entry.indices,
    label: entry.label ?? null,
    tags: entry.tags ?? [],
    read_at: entry.at,
  });
  if (error) throw error;
}

export type SharedEntry = {
  id: string;
  user_id: string;
  mode: string;
  n: number;
  indices: number[];
  label: string | null;
  tags: string[];
  read_at: string;
};

/** Fetch partner's shared history entries for a pair. */
export async function fetchPartnerHistory(
  pairId: string,
): Promise<SharedEntry[]> {
  const uid = await getSessionUserId();
  if (!uid) return [];
  const { data, error } = await supabase
    .from("shared_history")
    .select("*")
    .eq("pair_id", pairId)
    .neq("user_id", uid)
    .order("read_at", { ascending: false })
    .limit(30);
  if (error) throw error;
  return (data ?? []) as SharedEntry[];
}

/** Fetch both users' entries for comparison. */
export async function fetchPairHistory(
  pairId: string,
): Promise<{ mine: SharedEntry[]; partner: SharedEntry[] }> {
  const uid = await getSessionUserId();
  if (!uid) return { mine: [], partner: [] };
  const { data, error } = await supabase
    .from("shared_history")
    .select("*")
    .eq("pair_id", pairId)
    .order("read_at", { ascending: false })
    .limit(60);
  if (error) throw error;
  const all = (data ?? []) as SharedEntry[];
  return {
    mine: all.filter((e) => e.user_id === uid),
    partner: all.filter((e) => e.user_id !== uid),
  };
}

/* ───────────────── Premium check (server) ─────── */

export async function checkPremiumServer(): Promise<Date | null> {
  const uid = await getSessionUserId();
  if (!uid) return null;
  const { data, error } = await supabase
    .from("premium_purchases")
    .select("expires_at")
    .eq("user_id", uid)
    .gte("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return new Date(data.expires_at);
}
