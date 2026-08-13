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
import { groupSeparator, groupThreshold } from '@/core/i18n';
import { useLocale } from '@/providers/LocaleProvider';
import { Motion } from '@/theme';

Animated.addWhitelistedNativeProps({ text: true });
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// Thousands grouping without Intl — worklets run on the UI thread, which has
// no access to it, so the separator and the grouping threshold are passed in
// from the locale (see groupSeparator / groupThreshold) instead of being
// resolved here. The threshold matters: Spanish leaves 2500 ungrouped, and a
// counter reading "2.500" beside an Intl-formatted "/ 2500 ml" looks broken.
export function formatMl(n: number, separator = ' ', threshold = 1000): string {
  'worklet';
  const rounded = Math.max(0, Math.round(n));
  const s = String(rounded);
  if (rounded < threshold) return s;
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const fromEnd = s.length - i;
    out += s[i];
    if (fromEnd > 1 && (fromEnd - 1) % 3 === 0) out += separator;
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
  const { locale } = useLocale();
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

  // Captured for the worklet: the UI thread cannot call Intl, so the locale's
  // grouping separator is resolved on the JS side and passed down.
  const separator = groupSeparator(locale);
  const threshold = groupThreshold(locale);

  // `text` is a native-only prop (not in TextInputProps), hence the cast —
  // the standard Reanimated pattern for UI-thread text updates.
  const animatedProps = useAnimatedProps(() => {
    return { text: formatMl(sv.value, separator, threshold) + suffix } as unknown as TextInputProps;
  });

  return (
    <AnimatedTextInput
      editable={false}
      value={formatMl(displayed, separator, threshold) + suffix}
      animatedProps={animatedProps}
      underlineColorAndroid="transparent"
      accessibilityLabel={formatMl(value, separator, threshold) + suffix}
      // `noLineHeight` comes last, so it wins over anything the caller passed.
      // A TextInput exposes no baseline for iOS to align on, so a parent row
      // with `alignItems: 'baseline'` lines up box edges instead — and a
      // lineHeight taller than the font size then reads as the number floating
      // above its unit ("1 250" sitting higher than "/ 2 500 ml"). Screens
      // still set fontSize/weight through `style`; only this one property is
      // reserved, because getting it wrong is invisible until you look closely.
      style={[styles.text, style, styles.noLineHeight]}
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
  noLineHeight: { lineHeight: undefined },
});
