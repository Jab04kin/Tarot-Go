import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  Platform,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import type { ModeIconName } from "./modeBubbleTypes";

type Props = {
  name: ModeIconName;
  color: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const useDriver = Platform.OS !== "web";

export function ModeBubbleAnimatedIcon({
  name,
  color,
  size = 26,
  style,
}: Props) {
  const spin = useRef(new Animated.Value(0)).current;
  const gearSpin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const shift = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let raf = 0;

    const loopOpts = { resetBeforeIteration: true, iterations: -1 as const };

    const cleanup = () => {
      cancelAnimationFrame(raf);
      loop?.stop?.();
    };

    const startLoop = (anim: Animated.CompositeAnimation) => {
      loop = anim;
      raf = requestAnimationFrame(() => {
        anim.start();
      });
    };

    switch (name) {
      case "weather-sunny":
        spin.setValue(0);
        startLoop(
          Animated.loop(
            Animated.timing(spin, {
              toValue: 1,
              duration: 38000,
              easing: Easing.linear,
              useNativeDriver: useDriver,
              isInteraction: false,
            }),
            loopOpts
          )
        );
        break;
      case "calendar-week":
        spin.setValue(0);
        startLoop(
          Animated.loop(
            Animated.timing(spin, {
              toValue: 1,
              duration: 26000,
              easing: Easing.linear,
              useNativeDriver: useDriver,
              isInteraction: false,
            }),
            loopOpts
          )
        );
        break;
      case "help-circle-outline":
        pulse.setValue(1);
        startLoop(
          Animated.loop(
            Animated.sequence([
              Animated.timing(pulse, {
                toValue: 1.06,
                duration: 1600,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
              Animated.timing(pulse, {
                toValue: 1,
                duration: 1600,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
            ]),
            loopOpts
          )
        );
        break;
      case "cards-outline":
        shift.setValue(0);
        startLoop(
          Animated.loop(
            Animated.sequence([
              Animated.timing(shift, {
                toValue: 1,
                duration: 700,
                easing: Easing.inOut(Easing.quad),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
              Animated.timing(shift, {
                toValue: -1,
                duration: 700,
                easing: Easing.inOut(Easing.quad),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
              Animated.timing(shift, {
                toValue: 0,
                duration: 700,
                easing: Easing.inOut(Easing.quad),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
            ]),
            loopOpts
          )
        );
        break;
      case "book-open-variant":
        tilt.setValue(0);
        startLoop(
          Animated.loop(
            Animated.sequence([
              Animated.timing(tilt, {
                toValue: 1,
                duration: 1400,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
              Animated.timing(tilt, {
                toValue: 0,
                duration: 1400,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: useDriver,
                isInteraction: false,
              }),
            ]),
            loopOpts
          )
        );
        break;
      case "history":
        spin.setValue(0);
        startLoop(
          Animated.loop(
            Animated.timing(spin, {
              toValue: 1,
              duration: 28000,
              easing: Easing.linear,
              useNativeDriver: useDriver,
              isInteraction: false,
            }),
            loopOpts
          )
        );
        break;
      case "cog-outline":
      case "cog":
        gearSpin.setValue(0);
        startLoop(
          Animated.loop(
            Animated.timing(gearSpin, {
              toValue: 1,
              duration: 5200,
              easing: Easing.linear,
              useNativeDriver: useDriver,
              isInteraction: false,
            }),
            loopOpts
          )
        );
        break;
      default:
        break;
    }

    return cleanup;
  }, [name, gearSpin, pulse, shift, spin, tilt]);

  const rotate = useMemo(
    () =>
      spin.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
      }),
    [spin]
  );

  const gearRotate = useMemo(
    () =>
      gearSpin.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
      }),
    [gearSpin]
  );

  const wobbleX = useMemo(
    () =>
      shift.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: [3, 0, -3],
      }),
    [shift]
  );

  const bookTilt = useMemo(
    () =>
      tilt.interpolate({
        inputRange: [0, 1],
        outputRange: ["-5deg", "5deg"],
      }),
    [tilt]
  );

  let animatedStyle: StyleProp<ViewStyle> = {};

  switch (name) {
    case "weather-sunny":
    case "calendar-week":
    case "history":
      animatedStyle = { transform: [{ rotate }] };
      break;
    case "cog-outline":
    case "cog":
      animatedStyle = { transform: [{ rotate: gearRotate }] };
      break;
    case "help-circle-outline":
      animatedStyle = { transform: [{ scale: pulse }] };
      break;
    case "cards-outline":
      animatedStyle = { transform: [{ translateX: wobbleX }] };
      break;
    case "book-open-variant":
      animatedStyle = { transform: [{ rotate: bookTilt }] };
      break;
    default:
      animatedStyle = {};
  }

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        },
        animatedStyle,
        style,
      ]}
    >
      <MaterialCommunityIcons name={name} size={size} color={color} />
    </Animated.View>
  );
}
