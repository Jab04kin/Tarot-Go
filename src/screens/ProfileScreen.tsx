import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo } from "react";

import { useRegisterHeaderSoundSettingsButton } from "@/hooks/useRegisterHeaderSoundSettingsButton";
import { StyleSheet } from "@/lib/platform";

import { ProfileForm } from "../components/profile/ProfileForm";
import { ScreenScroll } from "../components/ScreenScroll";
import type { RootStackParamList } from "../navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Profile">;

export function ProfileScreen({ navigation }: Props) {
  useRegisterHeaderSoundSettingsButton(navigation);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { padding: 16, paddingBottom: 40 },
      }),
    []
  );

  return (
    <ScreenScroll contentContainerStyle={styles.scroll}>
      <ProfileForm />
    </ScreenScroll>
  );
}
