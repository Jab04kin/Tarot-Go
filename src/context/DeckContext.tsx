import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { DeckId } from "../data/deckConfig";
import { DEFAULT_DECK_ID } from "../data/deckConfig";
import { resolveCardImage } from "../data/cardImages";
import type { ImageSourcePropType } from "@/components/ui/image";
import { getDeckId, setDeckId } from "../lib/storage";

type DeckContextValue = {
  deckId: DeckId;
  setDeckId: (id: DeckId) => void;
};

const DeckContext = createContext<DeckContextValue | null>(null);

export function DeckProvider({ children }: { children: ReactNode }) {
  const [deckId, setDeckIdState] = useState<DeckId>(DEFAULT_DECK_ID);

  useEffect(() => {
    void getDeckId().then(setDeckIdState);
  }, []);

  const setDeck = useCallback((id: DeckId) => {
    setDeckIdState(id);
    void setDeckId(id);
  }, []);

  const value = useMemo(
    () => ({ deckId, setDeckId: setDeck }),
    [deckId, setDeck]
  );

  return (
    <DeckContext.Provider value={value}>{children}</DeckContext.Provider>
  );
}

export function useDeck(): DeckContextValue {
  const ctx = useContext(DeckContext);
  if (!ctx) {
    throw new Error("useDeck must be used within DeckProvider");
  }
  return ctx;
}

export function useCardImage(): (imgFileName: string) => ImageSourcePropType {
  const { deckId } = useDeck();
  return useCallback(
    (imgFileName: string) => resolveCardImage(deckId, imgFileName),
    [deckId]
  );
}
