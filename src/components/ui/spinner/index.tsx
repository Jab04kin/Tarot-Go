"use client";
import React from "react";
import { ActivityIndicator } from "react-native";

const Spinner = React.forwardRef<
  React.ComponentRef<typeof ActivityIndicator>,
  React.ComponentProps<typeof ActivityIndicator>
>(function Spinner(props, ref) {
  return <ActivityIndicator ref={ref} tabIndex={0} aria-label="loading" {...props} />;
});

Spinner.displayName = "Spinner";

export { Spinner };
