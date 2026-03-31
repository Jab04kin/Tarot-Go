import { HStack } from "@/components/ui/hstack";

import { HeaderProfileAvatarButton } from "./HeaderProfileAvatarButton";
import { HeaderSettingsIconButton } from "./HeaderSettingsIconButton";
import { HeaderShareIconButton } from "./HeaderShareIconButton";

type Props = {
  onShare: () => void;
  shareA11y: string;
  settingsA11y: string;
  onOpenSoundSettings: () => void;
};

export function HeaderRightSoundShare({
  onShare,
  shareA11y,
  settingsA11y,
  onOpenSoundSettings,
}: Props) {
  return (
    <HStack className="items-center pr-1">
      <HeaderShareIconButton onPress={onShare} accessibilityLabel={shareA11y} />
      <HeaderSettingsIconButton
        onPress={onOpenSoundSettings}
        accessibilityLabel={settingsA11y}
      />
      <HeaderProfileAvatarButton />
    </HStack>
  );
}
