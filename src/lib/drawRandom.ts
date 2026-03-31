import { getRandomValues } from "expo-crypto";

function randomUint32(): number {
  const bytes = new Uint8Array(4);
  getRandomValues(bytes);
  return (
    bytes[0]! | (bytes[1]! << 8) | (bytes[2]! << 16) | (bytes[3]! << 24)
  ) >>> 0;
}

export function drawWithoutReplacementN(n: number, deckSize = 78): number[] {
  if (n < 1 || n > deckSize) throw new Error("invalid n");
  const pool = Array.from({ length: deckSize }, (_, i) => i);
  const out: number[] = [];
  for (let k = 0; k < n; k++) {
    const j = randomUint32() % pool.length;
    out.push(pool.splice(j, 1)[0]!);
  }
  return out;
}

export function drawWithoutReplacement(n: 1 | 2 | 3, deckSize = 78): number[] {
  return drawWithoutReplacementN(n, deckSize);
}

export function drawAdditionalCards(
  existing: readonly number[],
  additionalCount: number,
  deckSize = 78
): number[] {
  if (additionalCount < 1) return [];
  if (existing.length + additionalCount > deckSize) {
    throw new Error("drawAdditionalCards: not enough cards in deck");
  }
  const forbidden = new Set(existing);
  const pool: number[] = [];
  for (let i = 0; i < deckSize; i++) {
    if (!forbidden.has(i)) pool.push(i);
  }
  const out: number[] = [];
  for (let k = 0; k < additionalCount; k++) {
    const j = randomUint32() % pool.length;
    out.push(pool.splice(j, 1)[0]!);
  }
  return out;
}
