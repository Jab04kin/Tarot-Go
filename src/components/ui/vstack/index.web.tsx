import React from "react";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import type { ViewProps } from "react-native";

import { StyleSheet } from "@/lib/platform";
import { stripRnViewPropsForDom } from "@/lib/stripRnWebProps";

import { vstackStyle } from "./styles";

type IVStackProps = ViewProps & VariantProps<typeof vstackStyle>;

const VStack = React.forwardRef<HTMLDivElement, IVStackProps>(
  function VStack({ className, space, reversed, style, ...props }, ref) {
    const flatStyle = style != null ? StyleSheet.flatten(style) : undefined;
    const domProps = stripRnViewPropsForDom(props as Record<string, unknown>);

    return (
      <div
        className={vstackStyle({
          space,
          reversed: reversed as boolean,
          class: className,
        })}
        {...(domProps as React.HTMLAttributes<HTMLDivElement>)}
        style={flatStyle as React.CSSProperties}
        ref={ref}
      />
    );
  }
);

VStack.displayName = "VStack";

export { VStack };
