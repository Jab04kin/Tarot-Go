import { useEffect, useId, useRef, useState } from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  FeDropShadow,
  Filter,
  G,
  LinearGradient,
  Mask,
  Path,
  Polygon,
  Rect,
  Stop,
  Use,
} from "react-native-svg";
import { Animated, Platform } from "@/lib/platform";

import { MOON_SKY_BOTTOM, MOON_SKY_TOP } from "@/components/home/moonSkyColors";

const P0 = { x: 20, y: 110 };
const P1 = { x: 140, y: -20 };
const P2 = { x: 260, y: 110 };

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const MOON_PATH_D = "M 20 110 Q 140 -20 260 110";

function quadBezierPoint(t: number): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * P0.x + 2 * mt * t * P1.x + t * t * P2.x,
    y: mt * mt * P0.y + 2 * mt * t * P1.y + t * t * P2.y,
  };
}

const PATH_SEG = 500;

function computePathLength(): number {
  let len = 0;
  let prev = quadBezierPoint(0);
  for (let i = 1; i <= PATH_SEG; i++) {
    const t = i / PATH_SEG;
    const p = quadBezierPoint(t);
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
}

const PATH_LENGTH = computePathLength();

function getPointAtLength(d: number): { x: number; y: number } {
  if (d <= 0) return quadBezierPoint(0);
  if (d >= PATH_LENGTH) return quadBezierPoint(1);
  let acc = 0;
  let prev = quadBezierPoint(0);
  for (let i = 1; i <= PATH_SEG; i++) {
    const t = i / PATH_SEG;
    const p = quadBezierPoint(t);
    const segLen = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (acc + segLen >= d) {
      const ratio = (d - acc) / segLen;
      return {
        x: prev.x + (p.x - prev.x) * ratio,
        y: prev.y + (p.y - prev.y) * ratio,
      };
    }
    acc += segLen;
    prev = p;
  }
  return quadBezierPoint(1);
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

const useGlowFilter = Platform.OS === "web";

type Props = {
  phasePercent: number;
};

export function MoonPhaseWidget({ phasePercent }: Props) {
  const uid = useId().replace(/:/g, "");
  const skyGradId = `skyGrad-${uid}`;
  const smartGlowId = `smartGlow-${uid}`;
  const moonPathId = `moonPath-${uid}`;
  const phaseMaskId = `phaseMask-${uid}`;
  const pineId = `pine-${uid}`;

  const target = Math.min(100, Math.max(0, phasePercent));

  const [frame, setFrame] = useState({
    moonX: P0.x,
    moonY: P0.y,
    shadowCx: 0,
  });

  const star1Op = useRef(new Animated.Value(0.2)).current;
  const star2Op = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    const a1 = Animated.loop(
      Animated.sequence([
        Animated.timing(star1Op, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(star1Op, {
          toValue: 0.2,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    );
    const a2 = Animated.loop(
      Animated.sequence([
        Animated.timing(star2Op, {
          toValue: 0.9,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(star2Op, {
          toValue: 0.1,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    );
    a1.start();
    a2.start();
    return () => {
      a1.stop();
      a2.stop();
    };
  }, [star1Op, star2Op]);

  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    const duration = 1500 + (target / 100) * 3500;
    startRef.current = null;
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
    }

    const tick = (timestamp: number) => {
      if (startRef.current == null) startRef.current = timestamp;
      let progress = (timestamp - startRef.current) / duration;
      if (progress > 1) progress = 1;

      const currentPhase = target * easeOutCubic(progress);

      const distance = (currentPhase / 100) * PATH_LENGTH;
      const point = getPointAtLength(distance);

      let nextShadowCx = 0;
      if (currentPhase <= 50) {
        nextShadowCx = -(currentPhase / 50) * 33;
      } else {
        nextShadowCx = 33 - ((currentPhase - 50) / 50) * 33;
      }

      setFrame({
        moonX: point.x,
        moonY: point.y,
        shadowCx: nextShadowCx,
      });

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [target]);

  const moonMasked = (
    <G mask={`url(#${phaseMaskId})`}>
      <Circle cx={0} cy={0} r={16} fill="#e2e8f0" />
      <G fill="#94a3b8" opacity={0.6}>
        <Circle cx={-4} cy={-5} r={3.5} />
        <Circle cx={6} cy={4} r={4} />
        <Circle cx={-7} cy={7} r={1.5} />
        <Circle cx={7} cy={-7} r={2.5} />
        <Circle cx={1} cy={-1} r={1.5} />
      </G>
    </G>
  );

  return (
    <View style={{ width: "100%", aspectRatio: 280 / 120, maxHeight: 140 }}>
      <Svg width="100%" height="100%" viewBox="0 0 280 120" preserveAspectRatio="xMidYMid meet">
        <Defs>
          <LinearGradient id={skyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={MOON_SKY_TOP} />
            <Stop offset="100%" stopColor={MOON_SKY_BOTTOM} />
          </LinearGradient>

          {useGlowFilter ? (
            <Filter
              id={smartGlowId}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
              filterUnits="objectBoundingBox"
            >
              <FeDropShadow
                dx={0}
                dy={0}
                stdDeviation={3.5}
                floodColor="#ffffff"
                floodOpacity={0.35}
              />
            </Filter>
          ) : null}

          <Path id={moonPathId} d={MOON_PATH_D} fill="none" />

          <Polygon
            id={pineId}
            points="0,-24 -6,-10 -2,-10 -9,4 -3,4 -12,18 12,18 3,4 9,4 2,-10 6,-10"
          />

          <Mask id={phaseMaskId}>
            <Rect x={-100} y={-100} width={200} height={200} fill="white" />
            <Circle cx={frame.shadowCx} cy={0} r={17} fill="black" />
          </Mask>
        </Defs>

        <Rect width={280} height={120} rx={16} fill={`url(#${skyGradId})`} />

        <G fill="#ffffff" opacity={0.8}>
          <Circle cx={45} cy={20} r={1.2} />
          <AnimatedCircle
            cx={95}
            cy={15}
            r={1.5}
            fill="#ffffff"
            opacity={star1Op}
          />
          <Circle cx={160} cy={30} r={1} />
          <AnimatedCircle
            cx={235}
            cy={25}
            r={1.5}
            fill="#ffffff"
            opacity={star2Op}
          />
          <Circle cx={130} cy={65} r={0.8} />
          <Circle cx={25} cy={75} r={1} />
        </G>

        <G transform={`translate(${frame.moonX}, ${frame.moonY})`}>
          {useGlowFilter ? (
            <G filter={`url(#${smartGlowId})`}>{moonMasked}</G>
          ) : (
            moonMasked
          )}
        </G>

        <G fill="#0f172a" opacity={0.6}>
          <G transform="translate(25, 110) scale(0.85)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(75, 115) scale(0.6)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(130, 112) scale(0.7)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(200, 114) scale(0.65)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(255, 108) scale(0.9)">
            <Use href={`#${pineId}`} />
          </G>
        </G>

        <G fill="#020617" opacity={0.85}>
          <Rect x={0} y={105} width={280} height={15} />
          <G transform="translate(10, 110) scale(1.1)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(45, 114) scale(0.7)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(100, 116) scale(0.5)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(160, 115) scale(0.6)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(230, 112) scale(0.8)">
            <Use href={`#${pineId}`} />
          </G>
          <G transform="translate(270, 108) scale(1.0)">
            <Use href={`#${pineId}`} />
          </G>
        </G>
      </Svg>
    </View>
  );
}
