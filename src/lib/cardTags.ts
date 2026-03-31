import { cardByIndex } from "../data/deck";

export function tagsFromIndices(indices: number[]): string[] {
  const suits = new Set<string>();
  for (const i of indices) {
    const c = cardByIndex(i);
    if (c.arcana === "Minor Arcana") suits.add(c.suit);
  }
  return [...suits];
}
