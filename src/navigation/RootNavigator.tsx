import { useCallback, useMemo } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { Box } from "@/components/ui/box";
import { Platform, StyleSheet } from "@/lib/platform";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ru } from "../i18n/ru";
import { CardDetailScreen } from "../screens/CardDetailScreen";
import { BrowseScreen } from "../screens/BrowseScreen";
import { DailyScreen } from "../screens/DailyScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { QuestionScreen } from "../screens/QuestionScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { WeeklyScreen } from "../screens/WeeklyScreen";
import { NatalScreen } from "../screens/NatalScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { SynastryScreen } from "../screens/SynastryScreen";
import { AdminScreen } from "../screens/AdminScreen";
import { KarmicBridgeScreen } from "../screens/KarmicBridgeScreen";
import { AuthScreen } from "../screens/AuthScreen";
import { SoundSettingsProvider } from "../context/SoundSettingsContext";
import { WEB_APP_MAX_WIDTH } from "../theme/layout";
import { useTheme } from "../theme/ThemeContext";

export type RootStackParamList = {
  Home: undefined;
  Daily: undefined;
  Weekly: undefined;
  Question: undefined;
  Natal: undefined;
  Browse: { keyword?: string; suit?: string } | undefined;
  History: undefined;
  Settings: undefined;
  Profile: undefined;
  Synastry: undefined;
  Admin: undefined;
  KarmicBridge: undefined;
  CardDetail: { cardIndex: number };
  Auth: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const { colors } = theme;

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: colors.bgPage,
        card: colors.bgElevated,
        text: colors.ink,
        border: colors.border,
        primary: colors.accent,
      },
    }),
    [colors]
  );

  const headerBar = useMemo(
    () => ({
      backgroundColor: theme.header.bg,
      ...Platform.select({
        web: {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.header.borderBottom,
          boxShadow: theme.header.webShadow,
        },
        default: {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.header.borderBottom,
          elevation: 4,
          shadowColor: theme.header.nativeShadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
        },
      }),
    }),
    [theme.header]
  );

  const onStateChangeWebBlurHidden = useCallback(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    requestAnimationFrame(() => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement)) return;
      if (el.closest('[aria-hidden="true"]')) el.blur();
    });
  }, []);

  return (
    <NavigationContainer
      theme={navTheme}
      onStateChange={onStateChangeWebBlurHidden}
    >
      <SoundSettingsProvider>
      <Box
        style={{
          flex: 1,
          minHeight: 0,
          ...(Platform.OS === "web"
            ? { maxWidth: WEB_APP_MAX_WIDTH, width: "100%", alignSelf: "center" }
            : {}),
        }}
      >
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: headerBar,
            headerTintColor: colors.ink,
            headerShadowVisible: Platform.OS !== "web",
            contentStyle: {
              flex: 1,
              backgroundColor: colors.bgPage,
            },
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Daily"
            component={DailyScreen}
            options={{ title: ru.nav.Daily }}
          />
          <Stack.Screen
            name="Weekly"
            component={WeeklyScreen}
            options={{ title: ru.nav.Weekly }}
          />
          <Stack.Screen
            name="Question"
            component={QuestionScreen}
            options={{ title: ru.nav.Question }}
          />
          <Stack.Screen
            name="Natal"
            component={NatalScreen}
            options={{ title: ru.nav.Natal }}
          />
          <Stack.Screen
            name="Browse"
            component={BrowseScreen}
            options={{ title: ru.nav.Browse }}
          />
          <Stack.Screen
            name="History"
            component={HistoryScreen}
            options={{ title: ru.nav.History }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: ru.nav.Settings }}
          />
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ title: ru.nav.Auth }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: ru.nav.Profile }}
          />
          <Stack.Screen
            name="Synastry"
            component={SynastryScreen}
            options={{ title: ru.nav.Synastry }}
          />
          <Stack.Screen
            name="Admin"
            component={AdminScreen}
            options={{ title: ru.nav.Admin }}
          />
          <Stack.Screen
            name="KarmicBridge"
            component={KarmicBridgeScreen}
            options={{ title: ru.nav.KarmicBridge }}
          />
          <Stack.Screen
            name="CardDetail"
            component={CardDetailScreen}
            options={{ title: ru.nav.CardDetail }}
          />
        </Stack.Navigator>
      </Box>
      </SoundSettingsProvider>
    </NavigationContainer>
  );
}
