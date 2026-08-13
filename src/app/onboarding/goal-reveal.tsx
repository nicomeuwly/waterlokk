import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, type LayoutChangeEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { WaterLevel } from '@/components/WaterLevel';
import { Button } from '@/components/Button';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { getSetting } from '@/data/settings';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { useLocale } from '@/providers/LocaleProvider';
import { Colors, Fonts, Motion } from '@/theme';

export default function GoalRevealScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const router = useRouter();
  const [goal, setGoal] = useState(2000);
  const [reminders, setReminders] = useState(9);
  const [intervalLabel, setIntervalLabel] = useState('1 h');
  const [wakeStr, setWakeStr] = useState('08:00');
  const [containerSize, setContainerSize] = useState({ w: 330, h: 280 });
  const scale = useSharedValue(0.85);

  useEffect(() => {
    void (async () => {
      const [weight, interval, wakeH, sleepH] = await Promise.all([
        getSetting('weight_kg'),
        getSetting('interval_min'),
        getSetting('wake_hour'),
        getSetting('sleep_hour'),
      ]);
      const g = calculerObjectifQuotidien(weight);
      setGoal(g);
      const activeMin = Math.max(60, (sleepH - wakeH) * 60);
      setReminders(Math.max(1, Math.floor(activeMin / interval)));
      setIntervalLabel(interval === 60 ? '1 h' : interval === 90 ? '1 h 30' : '2 h');
      setWakeStr(String(wakeH).padStart(2, '0') + ':00');
    })();

    scale.value = withSpring(1, Motion.spring.gentle);
  }, [scale]);

  const revealStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.eyebrow}>{t('goalReveal.eyebrow')}</Text>
        <Text style={styles.title}>{t('goalReveal.title')}</Text>

        <Animated.View
          style={[styles.waterContainer, revealStyle]}
          onLayout={(e: LayoutChangeEvent) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            setContainerSize({ w, h });
          }}
        >
          <WaterLevel pct={72} width={containerSize.w} height={containerSize.h} />
          <View style={styles.goalOverlay}>
            <View style={styles.goalCard}>
              <Text style={styles.goalCardLabel}>{t('goalReveal.goalLabel')}</Text>
              <View style={styles.goalCardRow}>
                <AnimatedNumber from={0} value={goal} style={styles.goalNumber} duration={900} />
                <Text style={styles.goalUnit}>{t('common.ml')}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{reminders}</Text>
            <Text style={styles.metricLabel}>{t('goalReveal.remindersPerDay')}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{intervalLabel}</Text>
            <Text style={styles.metricLabel}>{t('goalReveal.pace')}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{wakeStr}</Text>
            <Text style={styles.metricLabel}>{t('goalReveal.start')}</Text>
          </View>
        </View>

        <Button label={t('common.continue')} onPress={() => router.push('/onboarding/paywall')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  eyebrow: { fontSize: 13, fontFamily: Fonts.bold, letterSpacing: 2, color: '#0B3D5C', marginBottom: 10 },
  title: { fontFamily: Fonts.bold, fontSize: 28, lineHeight: 31, letterSpacing: -0.7, color: '#0C1C26', maxWidth: 300, marginBottom: 22 },
  waterContainer: {
    flex: 1,
    width: '100%',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#EAF1F4',
  },
  goalOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 24,
    paddingHorizontal: 30,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#07314A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
  goalCardLabel: { fontSize: 12.5, fontFamily: Fonts.bold, letterSpacing: 1.5, color: '#9DAAB2' },
  goalCardRow: { flexDirection: 'row', alignItems: 'baseline', gap: 7, marginTop: 6 },
  // lineHeight omitted on purpose: AnimatedNumber strips it so the number
  // shares a baseline with its unit.
  goalNumber: { fontFamily: Fonts.bold, fontSize: 62, letterSpacing: -2, color: '#0B3D5C' },
  goalUnit: { fontFamily: Fonts.medium, fontSize: 20, color: '#5C6F7A' },
  metricsRow: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 18 },
  metricCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 15,
    paddingHorizontal: 14,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  metricValue: { fontFamily: Fonts.bold, fontSize: 22, color: Colors.primaryDark, lineHeight: 26 },
  metricLabel: { fontFamily: Fonts.regular, fontSize: 12.5, color: Colors.textSecondary, marginTop: 5 },
});
