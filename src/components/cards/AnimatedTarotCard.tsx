import { useEffect, useRef } from "react";
import { Animated, Easing, Platform } from "@/lib/platform";
import type { ComponentProps } from "react";

import { FlipCard } from "../FlipCard";

type Props = ComponentProps<typeof FlipCard>;

export function AnimatedTarotCard(props: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;
  const useDriver = Platform.OS !== "web";

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(14);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useDriver,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useDriver,
      }),
    ]).start();
  }, [props.compact]);

  return (
    <Animated.View
      style={[
        { opacity, transform: [{ translateY }] },
        props.compact && {
          width: "100%",
          minWidth: 0,
        },
        props.compact && props.columnStretch && {
          flex: 1,
          minHeight: 0,
          alignSelf: "stretch",
        },
      ]}
    >
      <FlipCard {...props} />
    </Animated.View>
  );
}
