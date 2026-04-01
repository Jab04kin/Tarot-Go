import { cardByIndex } from "../data/deck";

import type { HistoryEntry } from "./storage";

/* ────────────────────── payload ────────────────────── */

/** Compact history slice for QR exchange. */
export type KarmicPayloadV1 = {
  v: 1;
  /** Display name of sender (optional). */
  name?: string;
  entries: { at: string; mode: string; indices: number[] }[];
};

const PREFIX = "TAROTBR1:";

export function encodeKarmicPayload(p: KarmicPayloadV1): string {
  return PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(p))));
}

export function decodeKarmicPayload(raw: string): KarmicPayloadV1 | null {
  const s = raw.trim();
  if (!s.startsWith(PREFIX)) return null;
  try {
    const json = decodeURIComponent(escape(atob(s.slice(PREFIX.length))));
    const o = JSON.parse(json) as Record<string, unknown>;
    if (o.v !== 1 || !Array.isArray(o.entries)) return null;
    return o as unknown as KarmicPayloadV1;
  } catch {
    return null;
  }
}

export function payloadFromHistory(
  entries: HistoryEntry[],
  name?: string,
): KarmicPayloadV1 {
  return {
    v: 1,
    name,
    entries: entries.slice(0, 14).map((e) => ({
      at: e.at,
      mode: e.mode,
      indices: e.indices,
    })),
  };
}

/* ────────────────────── merge / analysis ────────────── */

export type DayOverlap = {
  date: string;
  sameCards: string[];
  sameSuits: string[];
};

export type KarmicBridgeResult = {
  partnerName: string | undefined;
  overlaps: DayOverlap[];
  /** Cards that appeared for both partners across the whole history. */
  globalSameCards: string[];
};

function dateOf(at: string): string {
  return at.slice(0, 10);
}

export function analyzeKarmicBridge(
  mine: HistoryEntry[],
  partner: KarmicPayloadV1,
): KarmicBridgeResult {
  /* group by date */
  const myByDate = new Map<string, Set<number>>();
  for (const e of mine) {
    const d = dateOf(e.at);
    const set = myByDate.get(d) ?? new Set();
    for (const i of e.indices) set.add(i);
    myByDate.set(d, set);
  }

  const pByDate = new Map<string, Set<number>>();
  for (const e of partner.entries) {
    const d = dateOf(e.at);
    const set = pByDate.get(d) ?? new Set();
    for (const i of e.indices) set.add(i);
    pByDate.set(d, set);
  }

  /* per-day overlaps */
  const overlaps: DayOverlap[] = [];
  const allDates = new Set([...myByDate.keys(), ...pByDate.keys()]);
  for (const d of [...allDates].sort().reverse()) {
    const mySet = myByDate.get(d);
    const pSet = pByDate.get(d);
    if (!mySet || !pSet) continue;

    const sameIdx = [...mySet].filter((i) => pSet.has(i));
    const sameCards = sameIdx.map((i) => cardByIndex(i).displayName);

    const mySuits = new Set(
      [...mySet].map((i) => cardByIndex(i).suit).filter(Boolean),
    );
    const sameSuits = [...mySuits].filter((s) =>
      [...pSet].some((i) => cardByIndex(i).suit === s),
    );

    if (sameCards.length > 0 || sameSuits.length > 0) {
      overlaps.push({ date: d, sameCards, sameSuits });
    }
  }

  /* global same cards */
  const allMine = new Set(mine.flatMap((e) => e.indices));
  const allPartner = new Set(partner.entries.flatMap((e) => e.indices));
  const globalSameCards = [...allMine]
    .filter((i) => allPartner.has(i))
    .map((i) => cardByIndex(i).displayName);

  return { partnerName: partner.name, overlaps, globalSameCards };
}

/* ────────── variant for Supabase SharedEntry rows ────────── */

type SharedLike = { indices: number[]; read_at: string };

export function analyzeKarmicBridgeFromShared(
  mine: SharedLike[],
  partner: SharedLike[],
): KarmicBridgeResult {
  const myByDate = new Map<string, Set<number>>();
  for (const e of mine) {
    const d = e.read_at.slice(0, 10);
    const set = myByDate.get(d) ?? new Set();
    for (const i of e.indices) set.add(i);
    myByDate.set(d, set);
  }

  const pByDate = new Map<string, Set<number>>();
  for (const e of partner) {
    const d = e.read_at.slice(0, 10);
    const set = pByDate.get(d) ?? new Set();
    for (const i of e.indices) set.add(i);
    pByDate.set(d, set);
  }

  const overlaps: DayOverlap[] = [];
  const allDates = new Set([...myByDate.keys(), ...pByDate.keys()]);
  for (const d of [...allDates].sort().reverse()) {
    const mySet = myByDate.get(d);
    const pSet = pByDate.get(d);
    if (!mySet || !pSet) continue;
    const sameIdx = [...mySet].filter((i) => pSet.has(i));
    const sameCards = sameIdx.map((i) => cardByIndex(i).displayName);
    const mySuits = new Set(
      [...mySet].map((i) => cardByIndex(i).suit).filter(Boolean),
    );
    const sameSuits = [...mySuits].filter((s) =>
      [...pSet].some((i) => cardByIndex(i).suit === s),
    );
    if (sameCards.length > 0 || sameSuits.length > 0) {
      overlaps.push({ date: d, sameCards, sameSuits });
    }
  }

  const allMine = new Set(mine.flatMap((e) => e.indices));
  const allPartner = new Set(partner.flatMap((e) => e.indices));
  const globalSameCards = [...allMine]
    .filter((i) => allPartner.has(i))
    .map((i) => cardByIndex(i).displayName);

  return { partnerName: undefined, overlaps, globalSameCards };
}
