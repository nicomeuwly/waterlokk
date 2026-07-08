import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useDeviceRoll, MAX_TILT_FRACTION } from '@/hooks/useDeviceRoll';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Props {
  pct: number;
  width?: number;
  height?: number;
}

const POINTS = 80;

// Build a tilted wave path.
//
// The water surface is a diagonal line: it sits higher on the side the device
// tilts toward, lower on the opposite side — exactly like water in a tilted glass.
//
// yLeft  = water Y at x=0   (left edge of container)
// yRight = water Y at x=w   (right edge of container)
//
// At each point x the baseline is linearly interpolated between yLeft and yRight,
// then the sine wave is added on top of that baseline.
//
// Positive roll → device tilted right → water rises on the right (yRight decreases).
function buildWavePath(
  w: number,
  h: number,
  waveH: number,
  translateX: number,
  roll: number,          // normalised -1 (left) → +1 (right)
  translateY: number,    // 0 = empty, 1 = full
): string {
  'worklet';

  const centerY  = h * (1 - translateY);
  const tiltPx   = roll * h * MAX_TILT_FRACTION;

  // roll > 0 (right tilt): left edge rises (y decreases), right edge drops (y increases)
  const yLeft  = centerY + tiltPx;
  const yRight = centerY - tiltPx;

  let d = '';
  for (let i = 0; i <= POINTS; i++) {
    const x        = (w * i) / POINTS;
    const baseline = yLeft + (yRight - yLeft) * (i / POINTS);
    const t        = i / POINTS + translateX;
    const y        = baseline + Math.sin(t * 2 * Math.PI) * waveH;
    d += i === 0 ? `M${x},${y}` : ` L${x},${y}`;
  }

  // Close: go to bottom-right, bottom-left, back to start
  d += ` L${w},${h} L0,${h} Z`;
  return d;
}

export function WaterLevel({ pct, width = SCREEN_WIDTH, height = 260 }: Props) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const roll       = useDeviceRoll();

  const safePct = Math.max(0.02, Math.min(1, pct / 100));
  const waveH   = height * 0.03;

  useEffect(() => {
    translateY.value = withTiming(safePct, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
  }, [pct, translateY, safePct]);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(1, { duration: 9000, easing: Easing.linear }),
      -1,
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const animatedProps = useAnimatedProps(() => ({
    d: buildWavePath(width, height, waveH, translateX.value, roll.value, translateY.value),
  }));

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="waveGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1A6A8A" stopOpacity="1" />
            <Stop offset="1" stopColor="#07314A" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <AnimatedPath animatedProps={animatedProps} fill="url(#waveGrad)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
});
