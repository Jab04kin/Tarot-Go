import type { HistoryEntry } from "./storage";

export type SynastryPayloadV1 = {
  v: 1;
  indices: number[];
  mode: HistoryEntry["mode"];
  at: string;
  label?: string;
};

const PREFIX = "TAROTGO1:";

export function encodeSynastryPayload(p: SynastryPayloadV1): string {
  const json = JSON.stringify(p);
  return PREFIX + btoa(unescape(encodeURIComponent(json)));
}

export function decodeSynastryPayload(raw: string): SynastryPayloadV1 | null {
  const s = raw.trim();
  if (!s.startsWith(PREFIX)) return null;
  const b64 = s.slice(PREFIX.length);
  try {
    const json = decodeURIComponent(escape(atob(b64)));
    const p = JSON.parse(json) as unknown;
    if (!p || typeof p !== "object") return null;
    const o = p as Record<string, unknown>;
    if (o.v !== 1) return null;
    if (!Array.isArray(o.indices) || !o.indices.every((x) => typeof x === "number")) {
      return null;
    }
    const mode = o.mode;
    if (
      mode !== "daily" &&
      mode !== "weekly" &&
      mode !== "question" &&
      mode !== "spread" &&
      mode !== "natal"
    ) {
      return null;
    }
    if (typeof o.at !== "string") return null;
    return {
      v: 1,
      indices: o.indices as number[],
      mode,
      at: o.at,
      label: typeof o.label === "string" ? o.label : undefined,
    };
  } catch {
    return null;
  }
}

export function payloadFromHistoryEntry(e: HistoryEntry): SynastryPayloadV1 {
  return {
    v: 1,
    indices: e.indices,
    mode: e.mode,
    at: e.at,
    label: e.label,
  };
}
