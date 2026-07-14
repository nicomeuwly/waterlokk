import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';

// Goal-reached celebration: a swarm of bubbles rises from the bottom of the
// screen to the surface — the water-native take on confetti. Mount it (keyed)
// to play once; it calls onDone when the last bubble has faded.

const BUBBLE_COUNT = 26;
const MAX_DURATION = 2300;

interface BubbleSpec {
  x: number;          // 0..1 of width
  size: number;
  delay: number;
  duration: number;
  drift: number;      // horizontal sway amplitude (px)
  wiggles: number;    // sway cycles over the rise
  endY: number;       // 0..1 of height where the bubble pops
  tint: string;
}

function makeSpecs(): BubbleSpec[] {
  return Array.from({ length: BUBBLE_COUNT }, () => ({
    x: 0.04 + Math.random() * 0.92,
    size: 6 + Math.random() * 14,
    delay: Math.random() * 550,
    duration: 1200 + Math.random() * (MAX_DURATION - 550 - 1200),
    drift: 6 + Math.random() * 18,
    wiggles: 1.5 + Math.random() * 2,
    endY: 0.06 + Math.random() * 0.3,
    tint: Math.random() < 0.3 ? 'rgba(122,208,240,0.55)' : 'rgba(255,255,255,0.42)',
  }));
}

function Bubble({ spec, width, height }: { spec: BubbleSpec; width: number; height: number }) {
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = withDelay(
      spec.delay,
      withTiming(1, { duration: spec.duration, easing: Easing.out(Easing.quad) }),
    );
  }, [p, spec]);

  const style = useAnimatedStyle(() => {
    const startY = height + 30;
    const endY = height * spec.endY;
    const y = startY + (endY - startY) * p.value;
    const x = spec.x * width + Math.sin(p.value * Math.PI * spec.wiggles) * spec.drift;
    return {
      transform: [
        { translateX: x },
        { translateY: y },
        { scale: interpolate(p.value, [0, 0.15, 1], [0.4, 1, 1.08]) },
      ],
      opacity: interpolate(p.value, [0, 0.1, 0.8, 1], [0, 1, 1, 0]),
    };
  });

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: spec.size,
          height: spec.size,
          borderRadius: spec.size / 2,
          backgroundColor: spec.tint,
        },
        style,
      ]}
    />
  );
}

interface Props {
  width: number;
  height: number;
  onDone?: () => void;
}

export function CelebrationBubbles({ width, height, onDone }: Props) {
  const specs = useMemo(() => makeSpecs(), []);

  useEffect(() => {
    if (!onDone) return;
    const t = setTimeout(onDone, MAX_DURATION + 200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {specs.map((spec, i) => (
        <Bubble key={i} spec={spec} width={width} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
});
