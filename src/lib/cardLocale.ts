import type { LocalizedCard } from "../types/tarot";
import { CARD_CONTENT_RU } from "../data/cardContentRu";
import { ARCANA_LABEL_RU, SUIT_LABEL_RU } from "../data/labelsRu";

export function browseGridMetaRu(card: LocalizedCard): string {
  const s = card.suit;
  if (s && s !== "Trump" && s in SUIT_LABEL_RU) {
    return SUIT_LABEL_RU[s as keyof typeof SUIT_LABEL_RU];
  }
  return ARCANA_LABEL_RU["Major Arcana"] ?? "Старшие арканы";
}

export function browseCardSubtitleRu(card: LocalizedCard): string {
  const arcana =
    ARCANA_LABEL_RU[card.arcana] ??
    (card.arcana === "Major Arcana"
      ? "Старшие арканы"
      : card.arcana === "Minor Arcana"
        ? "Младшие арканы"
        : card.arcana);
  if (!card.suit) return arcana;
  const suit = SUIT_LABEL_RU[card.suit] ?? card.suit;
  return `${arcana} · ${suit}`;
}

export type CardMetaBadge = { key: string; label: string };

export function getMetaBadges(card: LocalizedCard): CardMetaBadge[] {
  const arcana =
    ARCANA_LABEL_RU[card.arcana] ??
    (card.arcana === "Major Arcana"
      ? "Старшие арканы"
      : card.arcana === "Minor Arcana"
        ? "Младшие арканы"
        : card.arcana);
  const out: CardMetaBadge[] = [{ key: "arcana", label: arcana }];
  if (card.suit && card.suit !== "Trump") {
    const suit = SUIT_LABEL_RU[card.suit] ?? card.suit;
    out.push({ key: "suit", label: suit });
  }
  return out;
}

export type ResolvedCardText = {
  tags: string[];
  keywords: string[];
  fortune_telling: string[];
  light: string[];
  shadow: string[];
  affirmation: string | undefined;
  questions: string[];
  archetype: string | undefined;
  elemental: string | undefined;
  hasFullRu: boolean;
};

export function resolveCardText(card: LocalizedCard): ResolvedCardText {
  const ru = CARD_CONTENT_RU[card.img];
  const keywords = ru?.keywords ?? card.keywords ?? [];
  const fortune_telling = ru?.fortune_telling ?? card.fortune_telling ?? [];
  const light = ru?.meanings?.light ?? card.meanings?.light ?? [];
  const shadow = ru?.meanings?.shadow ?? card.meanings?.shadow ?? [];
  const affirmation = ru?.affirmation ?? card.Affirmation;
  const questions =
    ru?.questions ?? card["Questions to Ask"] ?? ([] as string[]);
  const archetype = ru?.archetype ?? card.Archetype;
  const elemental = ru?.elemental ?? card.Elemental;
  return {
    tags: ru?.tags ?? [],
    keywords,
    fortune_telling,
    light,
    shadow,
    affirmation,
    questions,
    archetype,
    elemental,
    hasFullRu: Boolean(ru),
  };
}

export function cardMatchesKeywordOrTag(
  card: LocalizedCard,
  token: string,
): boolean {
  const t = resolveCardText(card);
  const low = token.trim().toLowerCase();
  if (!low) return false;
  return (
    t.keywords.some((k) => k.toLowerCase() === low) ||
    t.tags.some((x) => x.toLowerCase() === low)
  );
}
