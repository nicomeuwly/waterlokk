import React, { useEffect, useState } from 'react';
import {
  TextInput,
  StyleSheet,
  type StyleProp,
  type TextStyle,
  type TextInputProps,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { Motion } from '@/theme';

Animated.addWhitelistedNativeProps({ text: true });
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// fr-FR grouping (1 250) without Intl — must run on the UI thread.
export function formatMl(n: number): string {
  'worklet';
  const s = String(Math.max(0, Math.round(n)));
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const fromEnd = s.length - i;
    out += s[i];
    if (fromEnd > 1 && (fromEnd - 1) % 3 === 0) out += ' ';
  }
  return out;
}

interface Props {
  value: number;
  /** Starting point for the mount animation; defaults to `value` (no roll on mount). */
  from?: number;
  /** Appended verbatim after the number, e.g. " ml". */
  suffix?: string;
  style?: StyleProp<TextStyle>;
  duration?: number;
}

// Rolling number: counts toward the new value instead of jumping.
// Rendered through a non-editable TextInput so the text updates on the
// UI thread without re-rendering React.
export function AnimatedNumber({ value, from, suffix = '', style, duration = Motion.duration.count }: Props) {
  const sv = useSharedValue(from ?? value);
  // The native `text` prop only sticks while React leaves the input
  // uncontrolled, and it is written from the UI thread — on a screen that
  // mounts with its final value already set (history renders only after
  // loading resolves) that write lands before the view exists and is lost,
  // leaving the stale `defaultValue` on screen. Mirroring the animation into
  // JS state and rendering it as `value` makes the text correct whatever the
  // mount timing; animatedProps still drives the per-frame updates.
  const [displayed, setDisplayed] = useState(from ?? value);

  useEffect(() => {
    // The completion callback re-syncs React once, when the roll ends — the
    // per-frame text keeps coming from animatedProps, so this costs one
    // render per value change rather than one per frame.
    sv.value = withTiming(
      value,
      { duration, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) runOnJS(setDisplayed)(value);
      },
    );
  }, [value, duration, sv]);

  // `text` is a native-only prop (not in TextInputProps), hence the cast —
  // the standard Reanimated pattern for UI-thread text updates.
  const animatedProps = useAnimatedProps(() => {
    return { text: formatMl(sv.value) + suffix } as unknown as TextInputProps;
  });

  return (
    <AnimatedTextInput
      editable={false}
      value={formatMl(displayed) + suffix}
      animatedProps={animatedProps}
      underlineColorAndroid="transparent"
      accessibilityLabel={formatMl(value) + suffix}
      style={[styles.text, style]}
    />
  );
}

const styles = StyleSheet.create({
  text: {
    padding: 0,
    margin: 0,
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
  },
});
