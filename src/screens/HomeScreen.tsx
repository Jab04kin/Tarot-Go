import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { HomeMoonKarmic } from "../components/home/HomeMoonKarmic";
import { HomeHeroText } from "../components/home/HomeHeroText";
import { HomeModeBubble } from "../components/home/HomeModeBubble";
import type { ModeIconName } from "../components/home/HomeModeBubble";
import { ScreenScroll } from "../components/ScreenScroll";
import type { HomeModeTarget } from "../i18n/ru";
import { useI18n } from "../i18n/I18nContext";
import type { RootStackParamList } from "../navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

type Item = {
  title: string;
  target: HomeModeTarget;
  icon: ModeIconName;
};

function navigateHomeMode(
  navigation: Props["navigation"],
  target: HomeModeTarget
): void {
  switch (target) {
    case "Browse":
      navigation.navigate("Browse", undefined);
      return;
    case "Daily":
      navigation.navigate("Daily");
      return;
    case "Weekly":
      navigation.navigate("Weekly");
      return;
    case "Question":
      navigation.navigate("Question");
      return;
    case "Natal":
      navigation.navigate("Natal");
      return;
    case "Synastry":
      navigation.navigate("Synastry");
      return;
    case "KarmicBridge":
      navigation.navigate("KarmicBridge");
      return;
    case "History":
      navigation.navigate("History");
      return;
    case "Settings":
      navigation.navigate("Settings");
      return;
  }
}

const HOME_MODE_ICONS = [
  "weather-sunny",
  "calendar-week",
  "help-circle-outline",
  "orbit-variant",
  "qrcode",
  "heart-multiple-outline",
  "book-open-variant",
  "history",
  "cog-outline",
] as const satisfies readonly ModeIconName[];

export function HomeScreen({ navigation }: Props) {
  const { t } = useI18n();

  const items = useMemo((): Item[] => {
    return t.home.modes.map((row, i) => ({
      title: row.title,
      target: row.target,
      icon: HOME_MODE_ICONS[i]!,
    }));
  }, [t.home.modes]);

  return (
    <ScreenScroll
      edges={["top", "bottom"]}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <HomeHeroText title={t.home.appTitle}>
        <HomeMoonKarmic />
        {items.map((it) => (
          <HomeModeBubble
            key={it.target}
            title={it.title}
            icon={it.icon}
            embedInHero
            onPress={() => navigateHomeMode(navigation, it.target)}
          />
        ))}
      </HomeHeroText>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 48,
  },
});
