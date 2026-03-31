import { cardByIndex } from "../data/deck";

import type { HistoryEntry } from "./storage";

export function karmicOverlapCardNames(items: HistoryEntry[]): string | null {
  if (items.length < 2) return null;
  const a = items[0]!;
  const b = items[1]!;
  if (a.at.slice(0, 10) !== b.at.slice(0, 10)) return null;
  const inter = a.indices.filter((x) => b.indices.includes(x));
  if (inter.length === 0) return null;
  return inter.map((i) => cardByIndex(i).displayName).join(", ");
}
