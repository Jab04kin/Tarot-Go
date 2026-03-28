import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

import { HomeHeroText } from "../components/home/HomeHeroText";
import { HomeModeBubble } from "../components/home/HomeModeBubble";
import type { ModeIconName } from "../components/home/HomeModeBubble";
import { ScreenScroll } from "../components/ScreenScroll";
import { useI18n } from "../i18n/I18nContext";
import type { RootStackParamList } from "../navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

type Item = {
  title: string;
  subtitle: string;
  target: keyof RootStackParamList;
  icon: ModeIconName;
};

const HOME_MODE_ICONS = [
  "weather-sunny",
  "calendar-week",
  "help-circle-outline",
  "cards-outline",
  "book-open-variant",
  "history",
  "cog-outline",
] as const satisfies readonly ModeIconName[];

export function HomeScreen({ navigation }: Props) {
  const { t } = useI18n();

  const items = useMemo((): Item[] => {
    return t.home.modes.map((row, i) => ({
      title: row.title,
      subtitle: row.subtitle,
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
      <HomeHeroText title={t.home.appTitle} lead={t.home.lead}>
        {items.map((it) => (
          <HomeModeBubble
            key={it.target}
            title={it.title}
            subtitle={it.subtitle}
            icon={it.icon}
            embedInHero
            onPress={() => navigation.navigate(it.target)}
          />
        ))}
      </HomeHeroText>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },
});
