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
    marginTop: 4,
    marginBottom: 18,
    gap: 18,
  },
  stack: {
    gap: 14,
  },
});

export function HomeHeroText({ title, children }: Props) {
  return (
    <Box className="flex flex-col" style={styles.root}>
      <Text
        accessibilityRole="header"
        className="text-[32px] font-black tracking-tight text-foreground"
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
