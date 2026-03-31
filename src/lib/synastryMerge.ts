import { cardByIndex } from "../data/deck";

import type { SynastryPayloadV1 } from "./synastryPayload";

export type SynastryMergeResult = {
  sameCards: number[];
  suitOverlap: string[];
};

export function mergeSynastry(
  a: SynastryPayloadV1,
  b: SynastryPayloadV1
): SynastryMergeResult {
  const setA = new Set(a.indices);
  const sameCards = b.indices.filter((i) => setA.has(i));
  const suitCount = new Map<string, number>();
  for (const idx of [...a.indices, ...b.indices]) {
    const c = cardByIndex(idx);
    if (c.arcana === "Minor Arcana") {
      const s = c.suit;
      suitCount.set(s, (suitCount.get(s) ?? 0) + 1);
    }
  }
  const suitOverlap = [...suitCount.entries()]
    .filter(([, n]) => n >= 2)
    .map(([s]) => s);
  return { sameCards, suitOverlap };
}
