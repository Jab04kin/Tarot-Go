import { useLayoutEffect } from "react";
import { HStack } from "@/components/ui/hstack";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { HeaderProfileAvatarButton } from "@/components/HeaderProfileAvatarButton";
import { HeaderSettingsIconButton } from "@/components/HeaderSettingsIconButton";
import { useI18n } from "@/i18n/I18nContext";
import type { RootStackParamList } from "@/navigation/RootNavigator";

type Nav = Pick<
  NativeStackNavigationProp<RootStackParamList>,
  "setOptions" | "navigate"
>;

export function useRegisterHeaderSoundSettingsButton(navigation: Nav) {
  const { t } = useI18n();
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HStack className="items-center pr-1">
          <HeaderSettingsIconButton
            onPress={() => navigation.navigate("Settings")}
            accessibilityLabel={t.common.soundSettingsA11y}
          />
          <HeaderProfileAvatarButton />
        </HStack>
      ),
    });
  }, [navigation, t]);
}

export function useRegisterHeaderProfileAvatarOnly(navigation: Nav) {
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HStack className="items-center pr-1">
          <HeaderProfileAvatarButton />
        </HStack>
      ),
    });
  }, [navigation]);
}
