import type { LocalizedCard, RawTarotCard, TarotDeckFile } from "../types/tarot";
import { CARD_NAMES_RU } from "./cardNamesRu";

import deckJson from "../../../tarot-images.json";

const deck = deckJson as TarotDeckFile;

function localizeCard(raw: RawTarotCard): LocalizedCard {
  return {
    ...raw,
    displayName: CARD_NAMES_RU[raw.img] ?? raw.name,
  };
}

export const CARDS: LocalizedCard[] = deck.cards.map(localizeCard);

export function cardByIndex(index: number): LocalizedCard {
  const c = CARDS[index];
  if (!c) throw new Error(`Invalid card index ${index}`);
  return c;
}

export function cardByImg(img: string): LocalizedCard | undefined {
  return CARDS.find((c) => c.img === img);
}
