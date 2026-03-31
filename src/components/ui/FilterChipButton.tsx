import { Button, ButtonText } from "@/components/ui/button";
import type { ViewStyle } from "@/lib/platform";

import { useTheme } from "../../theme/ThemeContext";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  style?: ViewStyle;
};

export function FilterChipButton({
  label,
  selected,
  onPress,
  accessibilityLabel,
  style,
}: Props) {
  const { theme } = useTheme();

  return (
    <Button
      variant="outline"
      size="sm"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      style={[
        { flexShrink: 0, alignSelf: "flex-start" },
        selected ? theme.shadows.chipOn : undefined,
        style,
      ]}
      className={`min-h-10 min-w-11 rounded-full px-3.5 ${
        selected ? "border-2 border-primary bg-accent" : "border-2"
      }`}
    >
      <ButtonText
        className={`text-[15px] leading-5 ${
          selected ? "font-bold text-primary" : ""
        }`}
      >
        {label}
      </ButtonText>
    </Button>
  );
}
