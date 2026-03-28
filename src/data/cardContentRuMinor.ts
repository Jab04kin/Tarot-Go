import type { CardRuContent } from "./cardContentTypes";
import { CARD_CONTENT_RU_MINOR_CUPS } from "./cardContentRuMinorCups";
import { CARD_CONTENT_RU_MINOR_PENTACLES } from "./cardContentRuMinorPentacles";
import { CARD_CONTENT_RU_MINOR_SWORDS } from "./cardContentRuMinorSwords";
import { CARD_CONTENT_RU_MINOR_WANDS } from "./cardContentRuMinorWands";

export const CARD_CONTENT_RU_MINOR: Partial<Record<string, CardRuContent>> = {
  ...CARD_CONTENT_RU_MINOR_CUPS,
  ...CARD_CONTENT_RU_MINOR_WANDS,
  ...CARD_CONTENT_RU_MINOR_SWORDS,
  ...CARD_CONTENT_RU_MINOR_PENTACLES,
};
