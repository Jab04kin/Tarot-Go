import { Button, ButtonIcon } from "@/components/ui/button";
import { ShareIcon } from "@/components/ui/icon";

import { useTheme } from "../../../theme/ThemeContext";

type Props = {
  onPress: () => void;
  accessibilityLabel: string;
};

export function GsHeaderShareIconButton({
  onPress,
  accessibilityLabel,
}: Props) {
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
        as={ShareIcon}
        width={22}
        height={22}
        className="text-foreground"
        style={{ color: theme.colors.ink }}
      />
    </Button>
  );
}
