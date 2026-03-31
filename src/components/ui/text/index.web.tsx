import React from "react";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import type { AccessibilityRole } from "react-native";
import { Text as RNText } from "react-native";

import { StyleSheet } from "@/lib/platform";
import { stripRnViewPropsForDom } from "@/lib/stripRnWebProps";

import { textStyle } from "./styles";

type ITextProps = React.ComponentProps<typeof RNText> &
  VariantProps<typeof textStyle>;

function mapA11yToDom(
  accessibilityRole: AccessibilityRole | undefined,
  accessibilityLabel: string | undefined
): Pick<
  React.HTMLAttributes<HTMLSpanElement>,
  "role" | "aria-label" | "aria-level"
> {
  const out: Pick<
    React.HTMLAttributes<HTMLSpanElement>,
    "role" | "aria-label" | "aria-level"
  > = {};

  if (accessibilityLabel != null && accessibilityLabel !== "") {
    out["aria-label"] = accessibilityLabel;
  }

  if (accessibilityRole == null) {
    return out;
  }

  switch (accessibilityRole) {
    case "none":
    case "text":
      return out;
    case "header":
      out.role = "heading";
      out["aria-level"] = 1;
      return out;
    case "button":
    case "togglebutton":
    case "imagebutton":
      out.role = "button";
      return out;
    case "link":
      out.role = "link";
      return out;
    case "search":
      out.role = "searchbox";
      return out;
    case "image":
      out.role = "img";
      return out;
    case "keyboardkey":
      out.role = "button";
      return out;
    case "adjustable":
      out.role = "slider";
      return out;
    case "summary":
      out.role = "group";
      return out;
    case "alert":
      out.role = "alert";
      return out;
    case "checkbox":
      out.role = "checkbox";
      return out;
    case "combobox":
      out.role = "combobox";
      return out;
    case "menu":
      out.role = "menu";
      return out;
    case "menubar":
      out.role = "menubar";
      return out;
    case "menuitem":
      out.role = "menuitem";
      return out;
    case "progressbar":
      out.role = "progressbar";
      return out;
    case "radio":
      out.role = "radio";
      return out;
    case "radiogroup":
      out.role = "radiogroup";
      return out;
    case "scrollbar":
      out.role = "scrollbar";
      return out;
    case "spinbutton":
      out.role = "spinbutton";
      return out;
    case "switch":
      out.role = "switch";
      return out;
    case "tab":
      out.role = "tab";
      return out;
    case "tabbar":
      out.role = "tablist";
      return out;
    case "tablist":
      out.role = "tablist";
      return out;
    case "timer":
      out.role = "timer";
      return out;
    case "list":
      out.role = "list";
      return out;
    case "toolbar":
      out.role = "toolbar";
      return out;
  }
}

const RN_TEXT_DOM_OMIT = new Set<string>([
  "ellipsizeMode",
  "selectable",
  "allowFontScaling",
  "maxFontSizeMultiplier",
  "textBreakStrategy",
  "adjustsFontSizeToFit",
  "minimumFontScale",
  "suppressHighlighting",
]);

function stripRnTextPropsForDom(
  props: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(props)) {
    if (!RN_TEXT_DOM_OMIT.has(key)) {
      out[key] = props[key];
    }
  }
  return out;
}

const Text = React.forwardRef<HTMLSpanElement, ITextProps>(function Text(
  {
    className,
    isTruncated,
    bold,
    underline,
    strikeThrough,
    size = "md",
    sub,
    italic,
    highlight,
    style,
    accessibilityRole,
    accessibilityLabel,
    numberOfLines,
    ...props
  },
  ref
) {
  const flatBase = style != null ? StyleSheet.flatten(style) : undefined;
  const lineClamp =
    numberOfLines != null && numberOfLines > 0
      ? {
          display: "-webkit-box",
          WebkitBoxOrient: "vertical" as const,
          WebkitLineClamp: numberOfLines,
          overflow: "hidden" as const,
        }
      : undefined;
  const flatStyle =
    lineClamp != null
      ? ({ ...lineClamp, ...flatBase } as React.CSSProperties)
      : (flatBase as React.CSSProperties | undefined);

  const a11y = mapA11yToDom(accessibilityRole, accessibilityLabel);
  const domProps = stripRnViewPropsForDom(
    stripRnTextPropsForDom(props as Record<string, unknown>)
  );

  return (
    <span
      className={textStyle({
        isTruncated: isTruncated as boolean,
        bold: bold as boolean,
        underline: underline as boolean,
        strikeThrough: strikeThrough as boolean,
        size,
        sub: sub as boolean,
        italic: italic as boolean,
        highlight: highlight as boolean,
        class: className,
      })}
      {...(domProps as React.HTMLAttributes<HTMLSpanElement>)}
      {...a11y}
      style={flatStyle}
      ref={ref}
    />
  );
});

Text.displayName = "Text";

export { Text };
