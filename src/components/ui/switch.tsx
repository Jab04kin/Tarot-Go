import { createSwitch } from "@gluestack-ui/core/switch/creator";
import { styled } from "nativewind";
import { Switch as RNSwitch } from "react-native";

const StyledSwitch = styled(RNSwitch, {
  className: "style",
});

export const Switch = createSwitch({ Root: StyledSwitch });
