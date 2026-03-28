import { useCallback, useMemo } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { Platform, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ru } from "../i18n/ru";
import { CardDetailScreen } from "../screens/CardDetailScreen";
import { BrowseScreen } from "../screens/BrowseScreen";
import { DailyScreen } from "../screens/DailyScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { QuestionScreen } from "../screens/QuestionScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { SpreadScreen } from "../screens/SpreadScreen";
import { WeeklyScreen } from "../screens/WeeklyScreen";
import { useTheme } from "../theme/ThemeContext";

export type RootStackParamList = {
  Home: undefined;
  Daily: undefined;
  Weekly: undefined;
  Question: undefined;
  Spread: undefined;
  Browse: { keyword?: string; suit?: string } | undefined;
  History: undefined;
  Settings: undefined;
  CardDetail: { cardIndex: number };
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
        background: "transparent",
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
          borderBottomWidth: 1,
          borderBottomColor: theme.header.borderBottom,
          boxShadow: theme.header.webShadow,
        },
        default: {
          borderBottomWidth: 1,
          borderBottomColor: theme.header.borderBottom,
          elevation: 8,
          shadowColor: theme.header.nativeShadow,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.14,
          shadowRadius: 10,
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
      <View style={{ flex: 1, minHeight: 0 }}>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: headerBar,
            headerTintColor: colors.ink,
            headerShadowVisible: Platform.OS !== "web",
            contentStyle: {
              flex: 1,
              backgroundColor: "transparent",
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
            name="Spread"
            component={SpreadScreen}
            options={{ title: ru.nav.Spread }}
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
            name="CardDetail"
            component={CardDetailScreen}
            options={{ title: ru.nav.CardDetail }}
          />
        </Stack.Navigator>
      </View>
    </NavigationContainer>
  );
}
