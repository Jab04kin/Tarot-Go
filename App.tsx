import "./global.css";
import {
  Unbounded_200ExtraLight,
  Unbounded_300Light,
  Unbounded_400Regular,
  Unbounded_500Medium,
  Unbounded_600SemiBold,
  Unbounded_700Bold,
  Unbounded_800ExtraBold,
  Unbounded_900Black,
  useFonts,
} from "@expo-google-fonts/unbounded";
import { StatusBar } from "expo-status-bar";
import { useEffect, type ReactNode } from "react";
import { Box } from "@/components/ui/box";
import { Platform, StyleSheet, type ViewStyle } from "@/lib/platform";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { AuthProvider } from "./src/context/AuthContext";
import { DeckProvider } from "./src/context/DeckContext";
import { UserProvider } from "./src/context/UserContext";
import { I18nProvider } from "./src/i18n/I18nContext";
import { configureNotificationHandler } from "./src/lib/notifications";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { applyAppTextDefaults } from "./src/theme/applyTextDefaults";
import { ThemeProvider, useTheme } from "./src/theme/ThemeContext";

configureNotificationHandler();

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    width: "100%",
  },
});

const rootWebStyle: ViewStyle | null =
  Platform.OS === "web"
    ? ({
        minHeight: "100%",
        maxHeight: "100dvh",
      } as unknown as ViewStyle)
    : null;

function AppShell() {
  const { theme } = useTheme();
  return (
    <Box
      style={[styles.root, rootWebStyle, { backgroundColor: theme.colors.bgPage }]}
    >
      <Box style={{ flex: 1, minHeight: 0 }}>
        <RootNavigator />
        <StatusBar style={theme.statusBar} />
      </Box>
    </Box>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Unbounded_200ExtraLight,
    Unbounded_300Light,
    Unbounded_400Regular,
    Unbounded_500Medium,
    Unbounded_600SemiBold,
    Unbounded_700Bold,
    Unbounded_800ExtraBold,
    Unbounded_900Black,
  });

  useEffect(() => {
    if (!fontsLoaded) return;
    applyAppTextDefaults();
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <SafeAreaProvider>
        <Box style={{ flex: 1, backgroundColor: "#fff3ec" }} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <I18nProvider>
        <ThemeProvider>
          <AuthProvider>
            <DeckProvider>
              <UserProvider>
                <AppGluestack>
                  <AppShell />
                </AppGluestack>
              </UserProvider>
            </DeckProvider>
          </AuthProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

function AppGluestack({ children }: { children: ReactNode }) {
  const { mode } = useTheme();
  return <GluestackUIProvider mode={mode}>{children}</GluestackUIProvider>;
}
