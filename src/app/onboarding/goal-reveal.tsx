import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, type LayoutChangeEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WaterLevel } from '@/components/WaterLevel';
import { getSetting } from '@/data/settings';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { Fonts } from '@/theme';

function fmt(n: number) { return n.toLocaleString('fr-FR').replace(/ /g, ' '); }

export default function GoalRevealScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [goal, setGoal] = useState(2000);
  const [reminders, setReminders] = useState(9);
  const [intervalLabel, setIntervalLabel] = useState('1 h');
  const [wakeStr, setWakeStr] = useState('08:00');
  const [containerSize, setContainerSize] = useState({ w: 330, h: 280 });
  const scale = useRef(new Animated.Value(0.85)).current;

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

    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 60,
      friction: 7,
    }).start();
  }, [scale]);

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.eyebrow}>TON RITUEL EST PRÊT</Text>
        <Text style={styles.title}>On y est. Voici ta journée d'hydratation.</Text>

        <Animated.View
          style={[styles.waterContainer, { transform: [{ scale }] }]}
          onLayout={(e: LayoutChangeEvent) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            setContainerSize({ w, h });
          }}
        >
          <WaterLevel pct={72} width={containerSize.w} height={containerSize.h} />
          <View style={styles.goalOverlay}>
            <View style={styles.goalCard}>
              <Text style={styles.goalCardLabel}>OBJECTIF QUOTIDIEN</Text>
              <View style={styles.goalCardRow}>
                <Text style={styles.goalNumber}>{fmt(goal)}</Text>
                <Text style={styles.goalUnit}>ml</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{reminders}</Text>
            <Text style={styles.metricLabel}>rappels/jour</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{intervalLabel}</Text>
            <Text style={styles.metricLabel}>rythme</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{wakeStr}</Text>
            <Text style={styles.metricLabel}>démarrage</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => router.push('/onboarding/paywall')}
          style={styles.btn}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Continuer"
        >
          <Text style={styles.btnText}>Continuer</Text>
        </TouchableOpacity>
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
  goalNumber: { fontFamily: Fonts.bold, fontSize: 62, letterSpacing: -2, color: '#0B3D5C', lineHeight: 66 },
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
  metricValue: { fontFamily: Fonts.bold, fontSize: 22, color: '#0B3D5C', lineHeight: 26 },
  metricLabel: { fontSize: 12.5, color: '#5C6F7A', marginTop: 5 },
  btn: {
    width: '100%', height: 58, borderRadius: 18,
    backgroundColor: '#0B3D5C',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 8,
  },
  btnText: { color: '#fff', fontFamily: Fonts.bold, fontSize: 17 },
});
