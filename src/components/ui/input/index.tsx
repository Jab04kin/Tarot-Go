"use client";
import React from "react";
import { createInput } from "@gluestack-ui/core/input/creator";
import { UIIcon } from "@gluestack-ui/core/icon/creator";
import {
  tva,
  withStyleContext,
  useStyleContext,
  type VariantProps,
} from "@gluestack-ui/utils/nativewind-utils";
import { styled } from "nativewind";
import { Pressable, TextInput, View } from "react-native";

import {
  inputFieldStyle,
  inputIconStyle,
  inputSlotStyle,
  inputTextStyle,
} from "./styles";

const SCOPE = "INPUT";

const Root = withStyleContext(View, SCOPE);
const Icon = styled(UIIcon, { className: "style" });

const UIInput = createInput({ Root, Icon, Slot: Pressable, Input: TextInput });

type IInputFieldProps = Omit<
  React.ComponentPropsWithoutRef<typeof UIInput>,
  "context"
> &
  VariantProps<typeof inputFieldStyle> & { className?: string };

const InputField = React.forwardRef<
  React.ElementRef<typeof UIInput>,
  IInputFieldProps
>(({ className, variant = "outline", size = "md", ...props }, ref) => (
  <UIInput
    ref={ref}
    {...props}
    className={inputFieldStyle({ variant, size, class: className })}
    context={{ variant, size }}
  />
));

type IInputSlotProps = React.ComponentPropsWithoutRef<typeof UIInput.Slot> & {
  className?: string;
};

const InputSlot = React.forwardRef<
  React.ElementRef<typeof UIInput.Slot>,
  IInputSlotProps
>(({ className, ...props }, ref) => {
  const { size } = useStyleContext(SCOPE);
  return (
    <UIInput.Slot
      ref={ref}
      {...props}
      className={inputSlotStyle({ size, class: className })}
    />
  );
});

type IInputIconProps = React.ComponentPropsWithoutRef<typeof UIInput.Icon> &
  VariantProps<typeof inputIconStyle> & {
    as?: React.ElementType;
    className?: string;
  };

const InputIcon = React.forwardRef<
  React.ElementRef<typeof UIInput.Icon>,
  IInputIconProps
>(({ className, size, as, ...props }, ref) => {
  const { size: parentSize } = useStyleContext(SCOPE);
  return (
    <UIInput.Icon
      ref={ref}
      {...props}
      as={as}
      className={inputIconStyle({ size: size ?? parentSize, class: className })}
    />
  );
});

type IInputTextProps = React.ComponentPropsWithoutRef<typeof UIInput.Input> & {
  className?: string;
};

const InputText = React.forwardRef<
  React.ElementRef<typeof UIInput.Input>,
  IInputTextProps
>(({ className, ...props }, ref) => {
  const { size } = useStyleContext(SCOPE);
  return (
    <UIInput.Input
      ref={ref}
      {...props}
      className={inputTextStyle({ size, class: className })}
    />
  );
});

InputField.displayName = "InputField";
InputSlot.displayName = "InputSlot";
InputIcon.displayName = "InputIcon";
InputText.displayName = "InputText";

export { InputField, InputSlot, InputIcon, InputText };
