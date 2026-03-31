export type ZodiacSign =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

export const ZODIAC_MAJOR_ARCANA_INDEX: Record<ZodiacSign, number> = {
  aries: 3,
  taurus: 4,
  gemini: 5,
  cancer: 6,
  leo: 7,
  virgo: 8,
  libra: 11,
  scorpio: 12,
  sagittarius: 13,
  capricorn: 14,
  aquarius: 16,
  pisces: 17,
};

export function zodiacMajorArcanaIndex(sign: ZodiacSign): number {
  return ZODIAC_MAJOR_ARCANA_INDEX[sign];
}
