const SYNODIC_MS = 29.53058867 * 86400000;
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);

export type MoonPhaseKind = "new" | "waxing" | "full" | "waning";

export function getMoonPhaseFraction(now = new Date()): number {
  const pos =
    ((now.getTime() - KNOWN_NEW_MOON_UTC) % SYNODIC_MS + SYNODIC_MS) %
    SYNODIC_MS;
  return pos / SYNODIC_MS;
}

export function getMoonPhaseKind(frac: number): MoonPhaseKind {
  const f = ((frac % 1) + 1) % 1;
  if (f < 0.05 || f > 0.95) return "new";
  if (f < 0.45) return "waxing";
  if (f < 0.55) return "full";
  return "waning";
}
