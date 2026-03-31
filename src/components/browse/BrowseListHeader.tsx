import { useMemo } from "react";
import { StyleSheet } from "@/lib/platform";

import { Box } from "@/components/ui/box";

import { useTheme } from "../../theme/ThemeContext";

import { SuitGuideTable } from "./SuitGuideTable";

export function BrowseListHeader() {
  const { theme } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        listHeader: {
          paddingBottom: 8,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
          marginBottom: 4,
        },
      }),
    [theme.colors]
  );

  return (
    <Box style={styles.listHeader}>
      <SuitGuideTable />
    </Box>
  );
}
