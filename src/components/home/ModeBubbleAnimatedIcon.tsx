import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";

import type { StyleProp, ViewStyle } from "@/lib/platform";

import type { ModeIconName } from "./modeBubbleTypes";

type Props = {
  name: ModeIconName;
  color: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function ModeBubbleAnimatedIcon({
  name,
  color,
  size = 26,
  style,
}: Props) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      <MaterialCommunityIcons name={name} size={size} color={color} />
    </View>
  );
}
