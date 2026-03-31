export type DeckId = "riderWaite" | "marseille";

export const DEFAULT_DECK_ID: DeckId = "riderWaite";

export function deckFacePlateColor(
  deckId: DeckId,
  themeElevated: string
): string {
  return deckId === "marseille" ? "#FFFFFF" : themeElevated;
}
