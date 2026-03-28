import { useMemo } from "react";
import { StyleSheet, View } from "react-native";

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
    <View style={styles.listHeader}>
      <SuitGuideTable />
    </View>
  );
}
