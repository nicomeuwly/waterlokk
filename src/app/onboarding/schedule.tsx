import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { setSetting } from '@/data/settings';
import { Fonts } from '@/theme';

// Times stored as total minutes from midnight (multiples of 15)
function toHM(totalMin: number): { h: number; m: number } {
  return { h: Math.floor(totalMin / 60) % 24, m: totalMin % 60 };
}
function fmtHM(totalMin: number): string {
  const { h, m } = toHM(totalMin);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function SunIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={3.4} fill="#DE9A2F" />
      <G stroke="#DE9A2F" strokeWidth={1.6} strokeLinecap="round">
        <Path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13" />
      </G>
    </Svg>
  );
}

function MoonIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Path d="M13 9.5A6 6 0 016.5 3a4.5 4.5 0 100 9A6 6 0 0013 9.5Z" fill="#0B3D5C" />
    </Svg>
  );
}

function TimeCard({
  icon, label, value, onUp, onDown,
}: { icon: React.ReactNode; label: string; value: number; onUp: () => void; onDown: () => void }) {
  return (
    <View style={styles.timeCard}>
      <View style={styles.timeCardLabel}>
        {icon}
        <Text style={styles.timeCardLabelText}>{label}</Text>
      </View>
      <View style={styles.timeRow}>
        <TouchableOpacity onPress={onDown} style={styles.timeBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Diminuer">
          <Text style={styles.timeBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.timeValue}>{fmtHM(value)}</Text>
        <TouchableOpacity onPress={onUp} style={styles.timeBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Augmenter">
          <Text style={styles.timeBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const STEP = 15; // minutes

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // Store in total minutes from midnight
  const [wakeMin, setWakeMin] = useState(8 * 60);   // 08:00
  const [sleepMin, setSleepMin] = useState(22 * 60); // 22:00

  async function handleNext() {
    const wakeHM = toHM(wakeMin);
    const sleepHM = toHM(sleepMin);
    await setSetting('wake_hour', wakeHM.h);
    await setSetting('wake_minute', wakeHM.m);
    await setSetting('sleep_hour', sleepHM.h);
    await setSetting('sleep_minute', sleepHM.m);
    router.push('/onboarding/interval');
  }

  function incWake()  { setWakeMin(v => Math.min(sleepMin - STEP, v + STEP)); }
  function decWake()  { setWakeMin(v => Math.max(0, v - STEP)); }
  function incSleep() { setSleepMin(v => Math.min(24 * 60 - STEP, v + STEP)); }
  function decSleep() { setSleepMin(v => Math.max(wakeMin + STEP, v - STEP)); }

  const pctStart = (wakeMin / (24 * 60)) * 100;
  const pctWidth = ((sleepMin - wakeMin) / (24 * 60)) * 100;
  const winLeft = `${pctStart}%` as `${number}%`;
  const winWidth = `${pctWidth}%` as `${number}%`;
  const activeH = (sleepMin - wakeMin) / 60;

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={2} />

        <Text style={styles.title}>Quand es-tu actif ?</Text>
        <Text style={styles.subtitle}>Les rappels n'arrivent que dans cette plage horaire.</Text>

        <View style={styles.content}>
          <View style={styles.cardsRow}>
            <TimeCard icon={<SunIcon />} label="Réveil" value={wakeMin} onUp={incWake} onDown={decWake} />
            <TimeCard icon={<MoonIcon />} label="Coucher" value={sleepMin} onUp={incSleep} onDown={decSleep} />
          </View>

          <View style={styles.timelineCard}>
            <View style={styles.timelineLabels}>
              <Text style={styles.timelineLabelText}>0 h</Text>
              <Text style={styles.timelineLabelText}>24 h</Text>
            </View>
            <View style={styles.timelineTrack}>
              <View style={[styles.timelineActive, { left: winLeft, width: winWidth }]} />
            </View>
            <Text style={styles.timelineSummary}>
              Active de{' '}
              <Text style={styles.timelineBold}>{fmtHM(wakeMin)}</Text>
              {' '}à{' '}
              <Text style={styles.timelineBold}>{fmtHM(sleepMin)}</Text>
              {' '}· <Text style={styles.timelineBold}>{activeH.toFixed(1)} h</Text>
            </Text>
          </View>
        </View>

        <TouchableOpacity onPress={handleNext} style={styles.btn} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel="Continuer">
          <Text style={styles.btnText}>Continuer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  title: { fontFamily: Fonts.bold, fontSize: 27, letterSpacing: -0.6, color: '#0C1C26', marginTop: 20 },
  subtitle: { marginTop: 8, fontSize: 15.5, color: '#5C6F7A', lineHeight: 22, marginBottom: 0 },
  content: { flex: 1, justifyContent: 'center', gap: 16 },
  cardsRow: { flexDirection: 'row', gap: 14 },
  timeCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  timeCardLabel: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 14 },
  timeCardLabelText: { fontSize: 13.5, fontFamily: Fonts.semiBold, color: '#5C6F7A' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#F3F7F9',
    alignItems: 'center', justifyContent: 'center',
  },
  timeBtnText: { fontSize: 22, color: '#0B3D5C', lineHeight: 26, fontFamily: Fonts.regular },
  timeValue: { fontFamily: Fonts.bold, fontSize: 22, color: '#0C1C26', letterSpacing: -0.5 },
  timelineCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    gap: 12,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  timelineLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  timelineLabelText: { fontSize: 13, color: '#9DAAB2', fontFamily: Fonts.semiBold },
  timelineTrack: {
    position: 'relative',
    height: 10,
    borderRadius: 99,
    backgroundColor: '#EAF1F4',
  },
  timelineActive: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 99,
    backgroundColor: '#0B3D5C',
  },
  timelineSummary: { fontSize: 14, color: '#5C6F7A', textAlign: 'center' },
  timelineBold: { fontFamily: Fonts.bold, color: '#0C1C26' },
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
