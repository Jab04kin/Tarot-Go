import React, { forwardRef } from "react";
import {
  ScrollView as RNScrollView,
  type ScrollViewProps,
} from "react-native";

export type ScrollViewRef = RNScrollView;

export const ScrollView = forwardRef<ScrollViewRef, ScrollViewProps>(
  function ScrollView(props, ref) {
    return <RNScrollView ref={ref} {...props} />;
  }
);

ScrollView.displayName = "ScrollView";
