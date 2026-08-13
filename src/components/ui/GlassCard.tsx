import React from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { Glass, Radius } from '@/theme';

interface Props extends ViewProps {
  /** `light` floats over water on the home screen; `dark` over night water on unlock. */
  variant?: 'light' | 'dark';
  radius?: number;
  /** Overrides the frosted fill. Use when the card can end up fully submerged
   *  and the variant's default translucency would cost text contrast. */
  fillColor?: string;
}

// Frosted-glass card. Real blur on iOS; Android/web get the near-opaque
// fallback fill (perf budget — no BlurView outside iOS).
export function GlassCard({ variant = 'light', radius = Radius.xl, fillColor, style, children, ...rest }: Props) {
  const glass = Glass[variant];
  const fill = fillColor ?? glass.backgroundColor;
  const shape = {
    borderRadius: radius,
    borderCurve: 'continuous' as const,
    borderColor: glass.borderColor,
  };

  if (Platform.OS === 'ios') {
    return (
      <View {...rest} style={[styles.card, shape, style]}>
        <BlurView
          intensity={glass.blurIntensity}
          tint={glass.blurTint}
          style={StyleSheet.absoluteFill}
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
        {children}
      </View>
    );
  }

  return (
    <View {...rest} style={[styles.card, shape, { backgroundColor: fillColor ?? glass.fallbackColor }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
