import { Platform } from "react-native";

if (__DEV__ && Platform.OS === "web") {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const msg = args[0];
    if (
      typeof msg === "string" &&
      msg.includes("props.pointerEvents is deprecated")
    ) {
      return;
    }
    originalWarn.apply(console, args);
  };
}
