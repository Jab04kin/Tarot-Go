import { Platform } from "@/lib/platform";

/**
 * Thin wrapper so callers don't need to guard platform / dynamic import.
 * expo-haptics is only imported on native (iOS / Android).
 */

let _haptics: typeof import("expo-haptics") | null = null;

async function mod() {
  if (Platform.OS === "web") return null;
  if (!_haptics) {
    _haptics = await import("expo-haptics");
  }
  return _haptics;
}

/** Medium impact — card flip, draw button. */
export async function hapticFlip() {
  const h = await mod();
  await h?.impactAsync(h.ImpactFeedbackStyle.Medium);
}

/** Light impact — scroll / minor interaction. */
export async function hapticLight() {
  const h = await mod();
  await h?.impactAsync(h.ImpactFeedbackStyle.Light);
}
