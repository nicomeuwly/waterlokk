import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withSequence,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useDeviceRoll, MAX_TILT_FRACTION } from '@/hooks/useDeviceRoll';
import { Colors } from '@/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Props {
  pct: number;
  width?: number;
  height?: number;
  /** Freeze all continuous animation (waves + tilt) — e.g. when the screen
   * hosting the water is not focused. The level itself stays rendered. */
  paused?: boolean;
}

// 44 points is visually indistinguishable from more at our wave amplitudes,
// and the path string is rebuilt every frame — each point costs real battery.
const POINTS = 44;

// Build a tilted wave path.
//
// The water surface is a diagonal line: it sits higher on the side the device
// tilts toward, lower on the opposite side — exactly like water in a tilted glass.
//
// At each point x the baseline is linearly interpolated between the left and
// right edge heights, then the sine wave is added on top of that baseline.
//
// Positive roll → device tilted right → water rises on the right.
function buildWavePath(
  w: number,
  h: number,
  waveH: number,
  phase: number,       // 0..1 travelling-wave phase
  roll: number,        // normalised -1 (left) → +1 (right)
  level: number,       // 0 = empty, 1 = full
  phaseShift: number,  // offsets this layer's wave from the other layer
): string {
  'worklet';

  const centerY = h * (1 - level);
  const tiltPx = roll * h * MAX_TILT_FRACTION;

  const yLeft = centerY + tiltPx;
  const yRight = centerY - tiltPx;

  let d = '';
  for (let i = 0; i <= POINTS; i++) {
    const x = (w * i) / POINTS;
    const baseline = yLeft + (yRight - yLeft) * (i / POINTS);
    const t = i / POINTS + phase + phaseShift;
    const y = baseline + Math.sin(t * 2 * Math.PI) * waveH;
    d += i === 0 ? `M${x},${y}` : ` L${x},${y}`;
  }

  d += ` L${w},${h} L0,${h} Z`;
  return d;
}

// Two-layer water with real-feeling physics:
// - the tilt follows the device through an underdamped spring (useDeviceRoll),
//   so the surface sloshes and settles instead of tracking the gyro rigidly;
// - a second, phase-shifted translucent wave behind the main one gives depth;
// - when the level rises (water added), a short "disturbance" surge amplifies
//   both waves, then decays — a splash you feel rather than a level that slides.
export function WaterLevel({ pct, width = SCREEN_WIDTH, height = 260, paused = false }: Props) {
  const phase = useSharedValue(0);
  // The back wave needs its own 0→1 loop: scaling the shared phase (e.g. ×0.8)
  // makes its wrap-around land mid-cycle — a visible sideways jump every loop.
  const phaseBack = useSharedValue(0);
  const level = useSharedValue(0);
  const disturbance = useSharedValue(0);
  const roll = useDeviceRoll(!paused);
  const prevPct = useRef<number | null>(null);

  const safePct = Math.max(0.02, Math.min(1, pct / 100));
  const waveH = Math.min(height * 0.03, 14);

  useEffect(() => {
    level.value = withTiming(safePct, {
      duration: 1100,
      easing: Easing.out(Easing.cubic),
    });
    // Splash only when water is added (level rises), not on first mount.
    if (prevPct.current !== null && pct > prevPct.current) {
      disturbance.value = withSequence(
        withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 1500, easing: Easing.out(Easing.cubic) }),
      );
    }
    prevPct.current = pct;
  }, [pct, safePct, level, disturbance]);

  useEffect(() => {
    if (paused) {
      cancelAnimation(phase);
      cancelAnimation(phaseBack);
      return;
    }
    phase.value = withRepeat(
      withTiming(1, { duration: 9000, easing: Easing.linear }),
      -1,
    );
    phaseBack.value = withRepeat(
      withTiming(1, { duration: 11500, easing: Easing.linear }),
      -1,
    );
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps

  // Back layer: slightly higher, wider swell, translucent — the depth cue.
  const backProps = useAnimatedProps(() => {
    const amp = waveH * 1.5 * (1 + disturbance.value * 1.6);
    return {
      d: buildWavePath(width, height, amp, phaseBack.value, roll.value, level.value + 0.014, 0.45),
    };
  });

  // Front layer: the main surface.
  const frontProps = useAnimatedProps(() => {
    const amp = waveH * (1 + disturbance.value * 2.2);
    return {
      d: buildWavePath(width, height, amp, phase.value, roll.value, level.value, 0),
    };
  });

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="waveGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Colors.waterSurface} stopOpacity="1" />
            <Stop offset="1" stopColor={Colors.waterDeep} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <AnimatedPath animatedProps={backProps} fill={Colors.waterSurface} opacity={0.38} />
        <AnimatedPath animatedProps={frontProps} fill="url(#waveGrad)" />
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
