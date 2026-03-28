import { useEffect, useMemo, useState } from "react";

import {
  formatCountdownRu,
  formatNextResetClockRu,
  msUntilNextLocalMidnight,
  nextLocalMidnight,
} from "../lib/dailyTimer";

export function useDailyCountdown() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return useMemo(() => {
    const ms = msUntilNextLocalMidnight(now);
    const at = nextLocalMidnight(now);
    return {
      ms,
      countdown: formatCountdownRu(ms),
      resetAtLabel: formatNextResetClockRu(at),
    };
  }, [now]);
}
