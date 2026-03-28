export type CardMeanings = {
  light: string[];
  shadow: string[];
};

export type RawTarotCard = {
  name: string;
  number: string;
  arcana: string;
  suit: string;
  img: string;
  fortune_telling?: string[];
  keywords?: string[];
  meanings?: CardMeanings;
  Archetype?: string;
  "Hebrew Alphabet"?: string;
  Numerology?: string;
  Elemental?: string;
  "Mythical/Spiritual"?: string;
  Astrology?: string;
  Affirmation?: string;
  "Questions to Ask"?: string[];
};

export type TarotDeckFile = {
  description: string;
  cards: RawTarotCard[];
};

export type LocalizedCard = RawTarotCard & { displayName: string };
