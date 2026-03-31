import { forwardRef, type ReactNode } from "react";
import type { Edge } from "react-native-safe-area-context";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScrollView, type ScrollViewRef } from "@/components/ui/ScrollView";

import { screen, webContentMax } from "../theme/layout";

type Props = {
  children: ReactNode;
  edges?: Edge[];
  contentContainerStyle?: object;
  showsVerticalScrollIndicator?: boolean;
};

export const ScreenScroll = forwardRef<ScrollViewRef, Props>(function ScreenScroll(
  {
    children,
    edges = ["bottom"],
    contentContainerStyle,
    showsVerticalScrollIndicator = true,
  },
  ref
) {
  return (
    <SafeAreaView style={screen.safe} edges={edges}>
      <ScrollView
        ref={ref}
        style={screen.scroll}
        contentContainerStyle={[
          screen.scrollContent,
          webContentMax,
          contentContainerStyle,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
});
