import type { LinearGradientProps } from "expo-linear-gradient";
import type { ColorValue } from "react-native";

export function lgColors(
  colors: readonly string[]
): LinearGradientProps["colors"] {
  if (colors.length < 2) {
    const c = (colors[0] ?? "#000000") as ColorValue;
    return [c, c];
  }
  return colors as unknown as LinearGradientProps["colors"];
}

export function lgLocations(
  locations: readonly number[] | null | undefined
): LinearGradientProps["locations"] {
  if (!locations?.length) return undefined;
  if (locations.length < 2) return undefined;
  return locations as unknown as NonNullable<LinearGradientProps["locations"]>;
}
