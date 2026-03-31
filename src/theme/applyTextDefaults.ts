import { Text, TextInput } from "react-native";

import { Platform } from "@/lib/platform";

let applied = false;

export function appFontFamily(): string {
  return Platform.OS === "web" ? "Unbounded" : "Unbounded_400Regular";
}

function defaultFontFamily(): string {
  return appFontFamily();
}

export function applyAppTextDefaults() {
  if (applied) return;
  applied = true;

  const fontFamily = defaultFontFamily();

  const T = Text as typeof Text & { defaultProps?: { style?: unknown } };
  const prevT = T.defaultProps?.style;
  T.defaultProps = {
    ...T.defaultProps,
    style: [prevT, { fontFamily }],
  };

  const I = TextInput as typeof TextInput & {
    defaultProps?: { style?: unknown };
  };
  const prevI = I.defaultProps?.style;
  I.defaultProps = {
    ...I.defaultProps,
    style: [prevI, { fontFamily }],
  };
}
