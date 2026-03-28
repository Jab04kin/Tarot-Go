import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";

import { useTheme } from "../theme/ThemeContext";

type Props = {
  onPress: () => void;
  accessibilityLabel: string;
};

export function HeaderShareIconButton({ onPress, accessibilityLabel }: Props) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.hit, pressed && styles.pressed]}
    >
      <Ionicons
        name="share-outline"
        size={22}
        color={theme.colors.ink}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    marginRight: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: { opacity: 0.65 },
});
