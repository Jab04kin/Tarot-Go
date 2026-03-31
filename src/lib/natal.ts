import type { ZodiacSign } from "../data/zodiacMajorArcana";
import { zodiacMajorArcanaIndex } from "../data/zodiacMajorArcana";
import { drawWithoutReplacementN } from "./drawRandom";

export function parseBirthDateISO(
  raw: string
): { year: number; month: number; day: number } | null {
  const s = raw.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  if (year < 1900 || year > 2100) return null;
  return { year, month, day };
}

export function isoToBirthDigitsDdMmYyyy(iso: string): string {
  const p = parseBirthDateISO(iso.trim());
  if (!p) return "";
  return `${String(p.day).padStart(2, "0")}${String(p.month).padStart(2, "0")}${String(p.year).padStart(4, "0")}`;
}

export function formatBirthDigitsDdMmYyyy(digitsRaw: string): string {
  const d = digitsRaw.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}-${d.slice(2)}`;
  return `${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}`;
}

export function digitsDdMmYyyyToIso(digitsRaw: string): string | null {
  const d = digitsRaw.replace(/\D/g, "");
  if (d.length !== 8) return null;
  const day = Number(d.slice(0, 2));
  const month = Number(d.slice(2, 4));
  const year = Number(d.slice(4, 8));
  const iso = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return parseBirthDateISO(iso) ? iso : null;
}

function sumDigitsOfPositiveInteger(n: number): number {
  let s = 0;
  let x = n;
  while (x > 0) {
    s += x % 10;
    x = Math.floor(x / 10);
  }
  return s;
}

export function sumBirthDateDigits(iso: string): number {
  const digits = iso.replace(/\D/g, "");
  let s = 0;
  for (let i = 0; i < digits.length; i++) {
    s += Number(digits[i]);
  }
  return s;
}

export function reduceLifePathToArcanaRange(sum: number): number {
  let s = sum;
  while (s > 22) {
    s = sumDigitsOfPositiveInteger(s);
  }
  if (s < 1) {
    return 1;
  }
  return s;
}

export function computeLifePathArcanaNumber(iso: string): number {
  return reduceLifePathToArcanaRange(sumBirthDateDigits(iso));
}

export function lifePathArcanaToDeckIndex(lifePath: number): number {
  if (lifePath === 22) return 0;
  return lifePath;
}

function monthDayKey(month: number, day: number): number {
  return month * 100 + day;
}

export function getZodiacSignFromMonthDay(month: number, day: number): ZodiacSign {
  const md = monthDayKey(month, day);
  if (md >= 321 && md <= 419) return "aries";
  if (md >= 420 && md <= 520) return "taurus";
  if (md >= 521 && md <= 620) return "gemini";
  if (md >= 621 && md <= 722) return "cancer";
  if (md >= 723 && md <= 822) return "leo";
  if (md >= 823 && md <= 922) return "virgo";
  if (md >= 923 && md <= 1022) return "libra";
  if (md >= 1023 && md <= 1121) return "scorpio";
  if (md >= 1122 && md <= 1221) return "sagittarius";
  if (md >= 1222 || md <= 119) return "capricorn";
  if (md >= 120 && md <= 218) return "aquarius";
  return "pisces";
}

export function getZodiacSignFromBirthISO(iso: string): ZodiacSign | null {
  const p = parseBirthDateISO(iso);
  if (!p) return null;
  return getZodiacSignFromMonthDay(p.month, p.day);
}

export function getZodiacMajorDeckIndex(sign: ZodiacSign): number {
  return zodiacMajorArcanaIndex(sign);
}

export type NatalHouseIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type NatalHouseCard = {
  house: NatalHouseIndex;
  cardIndex: number;
};

export function drawNatalTwelveHouseIndices(deckSize = 78): number[] {
  return drawWithoutReplacementN(12, deckSize);
}

export function buildNatalHouseSpread(indices: number[]): NatalHouseCard[] {
  if (indices.length !== 12) {
    throw new Error("natal spread requires 12 card indices");
  }
  return indices.map((cardIndex, i) => ({
    house: (i + 1) as NatalHouseIndex,
    cardIndex,
  }));
}
