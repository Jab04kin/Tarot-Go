import { useEffect, useMemo, useState } from "react";

import {
  formatNextWeekResetRu,
  formatWeeklyCountdownRu,
  msUntilNextISOWeekStart,
  nextLocalISOWeekStart,
} from "../lib/weeklyTimer";

export function useWeeklyCountdown() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return useMemo(() => {
    const ms = msUntilNextISOWeekStart(now);
    const at = nextLocalISOWeekStart(now);
    return {
      ms,
      countdown: formatWeeklyCountdownRu(ms),
      resetAtLabel: formatNextWeekResetRu(at),
    };
  }, [now]);
}
