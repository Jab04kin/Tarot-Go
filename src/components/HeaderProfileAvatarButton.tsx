import { Pressable } from "@/components/ui/pressable";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { StyleSheet } from "@/lib/platform";

import { useUser } from "@/context/UserContext";
import { useI18n } from "@/i18n/I18nContext";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import { useTheme } from "@/theme/ThemeContext";

const SIZE = 36;

export function HeaderProfileAvatarButton() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { profile } = useUser();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const uri = profile?.avatarUri?.trim();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.common.profileAvatarA11y}
      onPress={() => navigation.navigate("Settings")}
      style={({ pressed }) => [
        styles.wrap,
        {
          borderColor: theme.colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={styles.img}
          resizeMode="cover"
        />
      ) : (
        <Text style={[styles.placeholder, { color: theme.colors.inkMuted }]}>
          {(profile?.displayName?.trim()?.[0] ?? "?").toUpperCase()}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: "hidden",
    marginLeft: 4,
    marginRight: 4,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  img: { width: SIZE, height: SIZE },
  placeholder: { fontSize: 16, fontWeight: "800" },
});
