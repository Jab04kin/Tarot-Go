import type { CardRuContent } from "./cardContentTypes";
import { CARD_CONTENT_RU_MAJOR } from "./cardContentRuMajor";
import { CARD_CONTENT_RU_MINOR } from "./cardContentRuMinor";

export type { CardRuContent };

export const CARD_CONTENT_RU: Partial<Record<string, CardRuContent>> = {
  ...CARD_CONTENT_RU_MAJOR,
  ...CARD_CONTENT_RU_MINOR,
};
