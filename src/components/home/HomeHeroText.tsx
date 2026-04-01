import type { ReactNode } from "react";
import { StyleSheet } from "react-native";

import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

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
    gap: 10,
  },
});

export function HomeHeroText({ title, children }: Props) {
  return (
    <Box className="flex flex-col" style={styles.root}>
      <Text
        accessibilityRole="header"
        className="text-[28px] font-bold tracking-tight text-foreground"
        style={{ letterSpacing: -0.5 }}
      >
        {title}
      </Text>
      {children != null ? (
        <Box className="flex flex-col" style={styles.stack}>
          {children}
        </Box>
      ) : null}
    </Box>
  );
}
