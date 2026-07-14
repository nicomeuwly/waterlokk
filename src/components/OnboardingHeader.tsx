import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { BackButton } from './BackButton';
import { Colors, Motion } from '@/theme';

interface Props {
  step: number;
  total?: number;
}

export function OnboardingHeader({ step, total = 7 }: Props) {
  const progress = useSharedValue(step / total);

  useEffect(() => {
    progress.value = withTiming(step / total, {
      duration: Motion.duration.slow,
      easing: Easing.out(Easing.cubic),
    });
  }, [step, total, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View style={styles.row}>
      <BackButton />
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: step }}
      >
        <Animated.View style={[styles.fill, fillStyle]} />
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
    backgroundColor: Colors.primaryDark,
    borderRadius: 99,
  },
});
