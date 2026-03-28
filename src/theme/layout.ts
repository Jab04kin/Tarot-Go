import { Platform, StyleSheet } from "react-native";

export const webContentMax = Platform.select({
  web: {
    maxWidth: 560,
    width: "100%" as const,
    alignSelf: "center" as const,
  },
  default: {},
});

export const screen = StyleSheet.create({
  safe: {
    flex: 1,
    minHeight: 0,
    backgroundColor: "transparent",
  },
  scroll: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    paddingBottom: 32,
    flexGrow: 1,
  },
});
