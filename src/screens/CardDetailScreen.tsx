import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { ReactNode } from "react";
import { useLayoutEffect, useMemo } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";

import { Pressable } from "@/components/ui/pressable";

import { ScreenScroll } from "../components/ScreenScroll";
import { cardByIndex } from "../data/deck";
import { getCardImageSource } from "../data/cardImages";
import { useI18n } from "../i18n/I18nContext";
import { getMetaBadges, resolveCardText } from "../lib/cardLocale";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { appFontFamily } from "../theme/applyTextDefaults";
import { useTheme } from "../theme/ThemeContext";
import { pressScale } from "../theme/pressFeedback";

type Props = NativeStackScreenProps<RootStackParamList, "CardDetail">;

export function CardDetailScreen({ route, navigation }: Props) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { cardIndex } = route.params;
  const card = cardByIndex(cardIndex);
  const badges = getMetaBadges(card);
  const text = resolveCardText(card);

  useLayoutEffect(() => {
    navigation.setOptions({ title: card.displayName });
  }, [navigation, card.displayName]);

  const styles = useMemo(() => {
    const ff = appFontFamily();
    const chipShadow =
      Platform.OS === "web"
        ? {
            boxShadow:
              theme.mode === "dark"
                ? "0 4px 14px rgba(0,0,0,0.35)"
                : "0 4px 14px rgba(58, 34, 24, 0.08)",
          }
        : {
            elevation: 2,
            shadowColor: theme.mode === "dark" ? "#000000" : "#6b4034",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: theme.mode === "dark" ? 0.25 : 0.08,
            shadowRadius: 6,
          };

    return StyleSheet.create({
      scroll: { padding: 16, paddingBottom: 40 },
      heroFaceWrap: {
        alignSelf: "center",
        width: 132,
        height: 202,
        borderRadius: 14,
        overflow: "hidden",
        backgroundColor: theme.colors.bgElevated,
        borderWidth: 2,
        borderColor: theme.colors.border,
        marginBottom: 16,
      },
      heroImg: { width: "100%", height: "100%" },
      badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
      badge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: theme.colors.bgElevated,
        borderWidth: 1,
        borderColor: theme.colors.border,
      },
      badgeArcana: {
        backgroundColor: theme.colors.accentSoft,
        borderColor: theme.colors.accent,
      },
      badgeText: {
        fontFamily: ff,
        fontSize: 14,
        fontWeight: "600",
        color: theme.colors.inkMuted,
      },
      badgeTextArcana: { color: theme.colors.ink },
      tagRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 16,
      },
      tag: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: theme.colors.bgElevated,
        borderWidth: 1,
        borderColor: theme.colors.border,
      },
      tagText: {
        fontFamily: ff,
        fontSize: 14,
        fontWeight: "600",
        color: theme.colors.accent,
      },
      kwRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
      kwChip: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 14,
        backgroundColor: theme.colors.accentSoft,
        borderWidth: 1,
        borderColor: theme.colors.accent,
        ...chipShadow,
      },
      kwChipText: {
        fontFamily: ff,
        fontSize: 15,
        fontWeight: "600",
        color: theme.colors.ink,
      },
      section: { marginBottom: 24 },
      secTitle: {
        fontFamily: ff,
        fontSize: 18,
        fontWeight: "800",
        color: theme.colors.accent,
        marginBottom: 12,
        letterSpacing: 0.35,
      },
      lineBlock: {
        marginBottom: 14,
        paddingLeft: 14,
        borderLeftWidth: 3,
        borderLeftColor: theme.colors.accent,
      },
      bodyLine: {
        fontFamily: ff,
        fontSize: 17,
        lineHeight: 26,
        color: theme.colors.ink,
      },
      affirmWrap: {
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: theme.colors.accentSoft,
        borderWidth: 1,
        borderColor: theme.colors.accent,
      },
      affirm: {
        fontFamily: ff,
        fontSize: 17,
        color: theme.colors.ink,
        lineHeight: 26,
        fontStyle: "italic",
      },
      note: {
        fontFamily: ff,
        marginTop: 12,
        fontSize: 13,
        color: theme.colors.inkMuted,
        lineHeight: 20,
      },
    });
  }, [theme.colors, theme.mode]);

  const goTag = (token: string) => {
    navigation.navigate("Browse", { keyword: token });
  };

  function Section({
    title,
    children,
  }: {
    title: string;
    children: ReactNode;
  }) {
    return (
      <View style={styles.section}>
        <Text style={styles.secTitle}>{title}</Text>
        {children}
      </View>
    );
  }

  return (
    <ScreenScroll contentContainerStyle={styles.scroll}>
      <View style={styles.heroFaceWrap}>
        <Image
          source={getCardImageSource(card.img)}
          style={styles.heroImg}
          resizeMode="contain"
          accessibilityLabel={t.cardDetail.a11yIllustration(card.displayName)}
        />
      </View>

      <View style={styles.badgeRow}>
        {badges.map((b) => (
          <View
            key={b.key}
            style={[styles.badge, b.key === "arcana" && styles.badgeArcana]}
          >
            <Text
              style={[
                styles.badgeText,
                b.key === "arcana" && styles.badgeTextArcana,
              ]}
            >
              {b.label}
            </Text>
          </View>
        ))}
      </View>

      {text.tags.length > 0 ? (
        <View style={styles.tagRow}>
          {text.tags.map((tag) => (
            <Pressable
              key={tag}
              accessibilityRole="button"
              accessibilityLabel={t.cardDetail.a11yTag(tag)}
              style={({ pressed }) => [styles.tag, pressed && pressScale]}
              onPress={() => goTag(tag)}
            >
              <Text style={styles.tagText}>{tag}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {text.keywords.length > 0 ? (
        <Section title={t.cardDetail.keywords}>
          <View style={styles.kwRow}>
            {text.keywords.map((kw) => (
              <Pressable
                key={kw}
                accessibilityRole="button"
                accessibilityLabel={t.cardDetail.a11yKeyword(kw)}
                style={({ pressed }) => [styles.kwChip, pressed && pressScale]}
                onPress={() => goTag(kw)}
              >
                <Text style={styles.kwChipText}>{kw}</Text>
              </Pressable>
            ))}
          </View>
        </Section>
      ) : null}

      {text.fortune_telling.length > 0 ? (
        <Section title={t.cardDetail.fortune}>
          {text.fortune_telling.map((line, i) => (
            <View key={i} style={styles.lineBlock}>
              <Text style={styles.bodyLine}>{line}</Text>
            </View>
          ))}
        </Section>
      ) : null}

      {text.light.length > 0 ? (
        <Section title={t.cardDetail.light}>
          {text.light.map((line, i) => (
            <View key={i} style={styles.lineBlock}>
              <Text style={styles.bodyLine}>{line}</Text>
            </View>
          ))}
        </Section>
      ) : null}

      {text.shadow.length > 0 ? (
        <Section title={t.cardDetail.shadow}>
          {text.shadow.map((line, i) => (
            <View key={i} style={styles.lineBlock}>
              <Text style={styles.bodyLine}>{line}</Text>
            </View>
          ))}
        </Section>
      ) : null}

      {text.archetype ? (
        <Section title={t.cardDetail.archetype}>
          <View style={styles.lineBlock}>
            <Text style={styles.bodyLine}>{text.archetype}</Text>
          </View>
        </Section>
      ) : null}
      {text.elemental ? (
        <Section title={t.cardDetail.elemental}>
          <View style={styles.lineBlock}>
            <Text style={styles.bodyLine}>{text.elemental}</Text>
          </View>
        </Section>
      ) : null}
      {text.affirmation ? (
        <Section title={t.cardDetail.affirmation}>
          <View style={styles.affirmWrap}>
            <Text style={styles.affirm}>{stripQuotes(text.affirmation)}</Text>
          </View>
        </Section>
      ) : null}

      {text.questions.length > 0 ? (
        <Section title={t.cardDetail.questions}>
          {text.questions.map((q, i) => (
            <View key={i} style={styles.lineBlock}>
              <Text style={styles.bodyLine}>{q}</Text>
            </View>
          ))}
        </Section>
      ) : null}

      {!text.hasFullRu ? (
        <Text style={styles.note}>{t.cardDetail.noteUntranslated}</Text>
      ) : null}
    </ScreenScroll>
  );
}

function stripQuotes(s: string): string {
  const t = s.trim();
  if (t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1);
  return s;
}
