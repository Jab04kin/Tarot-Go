import React from "react";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import type { ViewProps } from "react-native";

import { StyleSheet } from "@/lib/platform";
import { stripRnViewPropsForDom } from "@/lib/stripRnWebProps";

import { boxStyle } from "./styles";

type IBoxProps = ViewProps &
  VariantProps<typeof boxStyle> & { className?: string };

const Box = React.forwardRef<HTMLDivElement, IBoxProps>(function Box(
  { className, style, ...props },
  ref
) {
  const flatStyle = style != null ? StyleSheet.flatten(style) : undefined;
  const domProps = stripRnViewPropsForDom(props as Record<string, unknown>);

  return (
    <div
      ref={ref}
      className={boxStyle({ class: className })}
      {...(domProps as React.HTMLAttributes<HTMLDivElement>)}
      style={flatStyle as React.CSSProperties}
    />
  );
});

Box.displayName = "Box";
export { Box };
