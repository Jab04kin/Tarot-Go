import { Platform, StyleSheet } from "@/lib/platform";

export const WEB_APP_MAX_WIDTH = 960;

export const webContentMax = Platform.select({
  web: {
    maxWidth: WEB_APP_MAX_WIDTH,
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
  scrollContent: Platform.select({
    web: {
      paddingBottom: 32,
      flexGrow: 0,
      flexShrink: 0,
      width: "100%",
    },
    default: { paddingBottom: 32, flexGrow: 1 },
  }),
});
