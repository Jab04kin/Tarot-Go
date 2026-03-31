import React from "react";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import type { ViewProps } from "react-native";

import { StyleSheet } from "@/lib/platform";
import { stripRnViewPropsForDom } from "@/lib/stripRnWebProps";

import { hstackStyle } from "./styles";

type IHStackProps = ViewProps & VariantProps<typeof hstackStyle>;

const HStack = React.forwardRef<HTMLDivElement, IHStackProps>(function HStack(
  { className, space, reversed, style, ...props },
  ref
) {
  const flatStyle = style != null ? StyleSheet.flatten(style) : undefined;
  const domProps = stripRnViewPropsForDom(props as Record<string, unknown>);

  return (
    <div
      className={hstackStyle({
        space,
        reversed: reversed as boolean,
        class: className,
      })}
      {...(domProps as React.HTMLAttributes<HTMLDivElement>)}
      style={flatStyle as React.CSSProperties}
      ref={ref}
    />
  );
});

HStack.displayName = "HStack";

export { HStack };
