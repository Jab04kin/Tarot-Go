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
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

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
    ...Platform.select({
      web: {
        minHeight: "100%",
        maxHeight: "100dvh",
      },
      default: {},
    }),
  },
});

function AppShell() {
  const { theme } = useTheme();
  const g = theme.grad.page;
  return (
    <LinearGradient
      colors={[...g.colors]}
      locations={[...g.locations]}
      start={g.start}
      end={g.end}
      style={styles.root}
    >
      <View className="min-h-0 flex-1">
        <RootNavigator />
        <StatusBar style={theme.statusBar} />
      </View>
    </LinearGradient>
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
        <View className="flex-1 bg-[#ffe8d8]" />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <I18nProvider>
        <ThemeProvider>
          <AppShell />
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
