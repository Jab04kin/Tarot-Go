import type { ImageSourcePropType } from "@/components/ui/image";

import type { DeckId } from "./deckConfig";
import { marseilleByImg, riderWaiteByImg } from "./deckImageMaps";

import placeholder from "../../assets/icon.png";

export function resolveCardImage(
  deckId: DeckId,
  imgFileName: string
): ImageSourcePropType {
  const primary = deckId === "marseille" ? marseilleByImg : riderWaiteByImg;
  const src = primary[imgFileName] ?? riderWaiteByImg[imgFileName];
  return src ?? placeholder;
}
