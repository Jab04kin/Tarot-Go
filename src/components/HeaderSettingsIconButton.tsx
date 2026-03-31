import { Button, ButtonIcon } from "@/components/ui/button";
import { SettingsIcon } from "@/components/ui/icon";

import { useTheme } from "../theme/ThemeContext";

type Props = {
  onPress: () => void;
  accessibilityLabel: string;
};

export function HeaderSettingsIconButton({ onPress, accessibilityLabel }: Props) {
  const { theme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      className="mr-0.5"
    >
      <ButtonIcon
        as={SettingsIcon}
        width={22}
        height={22}
        className="text-foreground"
        style={{ color: theme.colors.ink }}
      />
    </Button>
  );
}
