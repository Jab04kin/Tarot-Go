import type { ReactNode } from "react";
import { StyleSheet } from "react-native";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

import { useTheme } from "../../theme/ThemeContext";

type Props = {
  title: string;
  children?: ReactNode;
};

const styles = StyleSheet.create({
  root: {
    marginTop: 8,
    marginBottom: 24,
    gap: 20,
  },
  stack: {
    gap: 8,
  },
});

export function HomeHeroText({ title, children }: Props) {
  const { theme } = useTheme();
  return (
    <Box style={styles.root}>
      <Text
        accessibilityRole="header"
        style={{
          fontSize: 28,
          fontWeight: "800",
          letterSpacing: -0.5,
          color: theme.colors.homeHeroInk,
        }}
      >
        {title}
      </Text>
      {children != null ? (
        <Box style={styles.stack}>
          {children}
        </Box>
      ) : null}
    </Box>
  );
}
