import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { BackButton } from './BackButton';

interface Props {
  step: number;
  total?: number;
}

export function OnboardingHeader({ step, total = 7 }: Props) {
  const progress = useSharedValue(step / total);
  const animStyle = useAnimatedStyle(() => ({
    width: `${withTiming(step / total, { duration: 400 }) as unknown as number * 100}%`,
  }));

  return (
    <View style={styles.row}>
      <BackButton />
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: `${(step / total) * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 30,
  },
  track: {
    flex: 1,
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(12,28,38,0.08)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#0B3D5C',
    borderRadius: 99,
  },
});
