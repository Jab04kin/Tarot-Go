import { useMemo } from "react";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { StyleSheet } from "@/lib/platform";

import { useTheme } from "../theme/ThemeContext";

type Props = {
  /** All tag arrays from history entries, flattened. */
  tags: string[];
};

export function TagCloud({ tags }: Props) {
  const { theme } = useTheme();

  const counted = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tags) {
      map.set(t, (map.get(t) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
  }, [tags]);

  const max = Math.max(1, ...counted.map(([, c]) => c));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          paddingVertical: 10,
          paddingHorizontal: 4,
        },
        chip: {
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 12,
          backgroundColor: theme.colors.accentSoft,
          borderWidth: 1,
          borderColor: theme.colors.accent,
        },
        txt: {
          color: theme.colors.accent,
          fontWeight: "700",
        },
      }),
    [theme.colors],
  );

  if (counted.length === 0) return null;

  return (
    <Box style={styles.wrap}>
      {counted.map(([tag, count]) => {
        const scale = 0.75 + 0.5 * (count / max);
        return (
          <Box key={tag} style={[styles.chip, { transform: [{ scale }] }]}>
            <Text style={styles.txt}>
              {tag} ({count})
            </Text>
          </Box>
        );
      })}
    </Box>
  );
}
