import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sun, Moon, Minus, Plus } from 'lucide-react-native';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { Button } from '@/components/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { setSetting } from '@/data/settings';
import { estCoucheTardif } from '@/core/schedule';
import { selectionTick } from '@/lib/haptics';
import { Colors, Fonts } from '@/theme';

// Times stored as total minutes from midnight (multiples of 15)
function toHM(totalMin: number): { h: number; m: number } {
  return { h: Math.floor(totalMin / 60) % 24, m: totalMin % 60 };
}
function fmtHM(totalMin: number): string {
  const { h, m } = toHM(totalMin);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function TimeColumn({
  icon, label, value, onUp, onDown,
}: { icon: React.ReactNode; label: string; value: number; onUp: () => void; onDown: () => void }) {
  return (
    <View style={styles.timeCol}>
      <View style={styles.timeCardLabel}>
        {icon}
        <Text style={styles.timeCardLabelText}>{label}</Text>
      </View>
      <Text style={styles.timeValue}>{fmtHM(value)}</Text>
      <View style={styles.timeRow}>
        <PressableScale
          onPress={() => { selectionTick(); onDown(); }}
          scaleTo={0.9}
          style={styles.timeBtn}
          accessibilityRole="button"
          accessibilityLabel="Diminuer"
        >
          <Minus size={17} color={Colors.primaryDark} strokeWidth={2.6} />
        </PressableScale>
        <PressableScale
          onPress={() => { selectionTick(); onUp(); }}
          scaleTo={0.9}
          style={styles.timeBtn}
          accessibilityRole="button"
          accessibilityLabel="Augmenter"
        >
          <Plus size={17} color={Colors.primaryDark} strokeWidth={2.6} />
        </PressableScale>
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
        <Text style={styles.subtitle}>{"Les rappels n'arrivent que dans cette plage horaire."}</Text>

        <View style={styles.content}>
          {/* One vessel for the whole schedule: both times side by side,
              then the day timeline below — no floating blocks. */}
          <View style={styles.card}>
            <View style={styles.timesRow}>
              <TimeColumn icon={<Sun size={15} color={Colors.accent} strokeWidth={2.4} />} label="Réveil" value={wakeMin} onUp={incWake} onDown={decWake} />
              <View style={styles.vDivider} />
              <TimeColumn icon={<Moon size={15} color={Colors.primaryDark} strokeWidth={2.4} />} label="Coucher" value={sleepMin} onUp={incSleep} onDown={decSleep} />
            </View>

            <View style={styles.hDivider} />

            <View style={styles.timelineBlock}>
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
              {estCoucheTardif(sleepMin) && (
                <Text style={styles.timelineNote}>
                  {"Les rappels s'arrêtent à minuit : la fenêtre ne peut pas déborder sur le lendemain."}
                </Text>
              )}
            </View>
          </View>
        </View>

        <Button label="Continuer" onPress={() => void handleNext()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  title: { fontFamily: Fonts.bold, fontSize: 27, letterSpacing: -0.6, color: '#0C1C26', marginTop: 20 },
  subtitle: { marginTop: 8, fontSize: 15.5, color: '#5C6F7A', lineHeight: 22, marginBottom: 0 },
  content: { flex: 1, justifyContent: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    borderCurve: 'continuous',
    padding: 22,
    gap: 20,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  timesRow: { flexDirection: 'row', alignItems: 'stretch' },
  timeCol: { flex: 1, alignItems: 'center', gap: 10 },
  vDivider: { width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(11,61,92,0.14)', marginHorizontal: 6 },
  hDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(11,61,92,0.14)' },
  timeCardLabel: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  timeCardLabelText: { fontSize: 13.5, fontFamily: Fonts.semiBold, color: Colors.textSecondary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  timeBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
  },
  timeValue: { fontFamily: Fonts.bold, fontSize: 28, color: Colors.textPrimary, letterSpacing: -0.7 },
  timelineBlock: { gap: 12 },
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
  timelineSummary: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  timelineBold: { fontFamily: Fonts.bold, color: Colors.textPrimary },
  timelineNote: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    lineHeight: 17,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 8,
  },
});
