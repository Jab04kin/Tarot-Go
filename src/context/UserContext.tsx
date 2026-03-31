import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { ZodiacSign } from "../data/zodiacMajorArcana";
import {
  computeLifePathArcanaNumber,
  getZodiacMajorDeckIndex,
  getZodiacSignFromBirthISO,
  lifePathArcanaToDeckIndex,
} from "../lib/natal";
import { getUserProfile, type UserProfile } from "../lib/storage";

export type UserContextValue = {
  profile: UserProfile | null;
  refresh: () => Promise<void>;
  lifePathDeckIndex: number | null;
  zodiacDeckIndex: number | null;
  zodiacSign: ZodiacSign | null;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const refresh = useCallback(async () => {
    setProfile(await getUserProfile());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const derived = useMemo(() => {
    const iso = profile?.birthDateISO?.trim();
    if (!iso) {
      return {
        lifePathDeckIndex: null as number | null,
        zodiacDeckIndex: null as number | null,
        zodiacSign: null as ZodiacSign | null,
      };
    }
    const lpN = computeLifePathArcanaNumber(iso);
    const lifePathDeckIndex = lifePathArcanaToDeckIndex(lpN);
    const zodiacSign = getZodiacSignFromBirthISO(iso);
    const zodiacDeckIndex =
      zodiacSign !== null ? getZodiacMajorDeckIndex(zodiacSign) : null;
    return { lifePathDeckIndex, zodiacDeckIndex, zodiacSign };
  }, [profile]);

  const value = useMemo<UserContextValue>(
    () => ({
      profile,
      refresh,
      lifePathDeckIndex: derived.lifePathDeckIndex,
      zodiacDeckIndex: derived.zodiacDeckIndex,
      zodiacSign: derived.zodiacSign,
    }),
    [profile, refresh, derived]
  );

  return (
    <UserContext.Provider value={value}>{children}</UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used within UserProvider");
  }
  return ctx;
}
