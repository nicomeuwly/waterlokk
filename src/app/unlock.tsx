import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { WaterLevel } from '@/components/WaterLevel';
import { calculerDose } from '@/core/dose';
import type { Ressenti } from '@/core/types';
import { getSetting } from '@/data/settings';
import { getTodayTotal } from '@/data/entries';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { getCurrentTemperature } from '@/services/weather';
import { useHydration } from '@/hooks/useHydration';
import { unlockAfterDrinking } from '@/hooks/useBlocker';
import { setReminderFired } from '@/stores/reminderStore';
import { Fonts } from '@/theme';

const { width: SW, height: SH } = Dimensions.get('window');

type Stage = 'question' | 'dose';

function SunIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={3.2} fill="#FFD27A" />
      <Path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M2.9 2.9l1.1 1.1M12 12l1.1 1.1M13.1 2.9L12 4M4 12l-1.1 1.1" stroke="#FFD27A" strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function SmallLockIcon() {
  return (
    <Svg width={16} height={18} viewBox="0 0 16 18">
      <Path d="M3.5 7V5a4.5 4.5 0 019 0v2" stroke="#07314A" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Path d="M2 7h12a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V8a1 1 0 011-1Z" fill="#07314A" opacity={0.9} />
      <Circle cx={8} cy={12} r={1.4} fill="#fff" />
    </Svg>
  );
}

const RESSENTI_OPTIONS: Array<{ key: Ressenti; label: string }> = [
  { key: 'ok',        label: 'Ça va' },
  { key: 'chaud',     label: 'J\'ai chaud, un peu soif' },
  { key: 'tres_soif', label: 'Très soif' },
];

export default function UnlockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addWater, progressPct } = useHydration();
  const [stage, setStage] = useState<Stage>('question');
  const [dose, setDose] = useState(250);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [selectedRessenti, setSelectedRessenti] = useState<Ressenti | null>(null);

  useEffect(() => {
    getCurrentTemperature().then(setTemperature).catch(() => {});
  }, []);

  async function handleRessenti(ressenti: Ressenti) {
    setSelectedRessenti(ressenti);
    const [weight, dejaBu, interval, sleepH, sleepM] = await Promise.all([
      getSetting('weight_kg'),
      getTodayTotal(),
      getSetting('interval_min'),
      getSetting('sleep_hour'),
      getSetting('sleep_minute'),
    ]);

    const objectif = calculerObjectifQuotidien(weight);
    const now = new Date();
    const heureFin = new Date();
    heureFin.setHours(sleepH, sleepM ?? 0, 0, 0);
    if (heureFin < now) heureFin.setDate(heureFin.getDate() + 1);

    const d = calculerDose({
      objectifMl: objectif,
      dejaBuMl: dejaBu,
      maintenant: now,
      heureFin,
      intervalleMin: interval,
      ressenti,
      temperatureC: temperature,
    });

    setDose(d);
    setStage('dose');
  }

  async function handleDrank() {
    await addWater(dose, 'unlock');
    await unlockAfterDrinking();
    setReminderFired(false);
    router.back();
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Full-screen water background */}
      <View style={StyleSheet.absoluteFill}>
        <WaterLevel pct={progressPct} width={SW} height={SH} />
      </View>

      {/* Dark overlay to improve text legibility */}
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />

      {/* Header — lock badge */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.lockLabel}>🔒 TÉLÉPHONE VERROUILLÉ</Text>
        <Text style={styles.lockSub}>Bois pour reprendre la main</Text>
      </View>

      {stage === 'question' ? (
        /* ── Question stage ── */
        <View style={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
          <Text style={styles.question}>Comment tu te sens,{'\n'}là, maintenant ?</Text>

          <View style={styles.options}>
            {RESSENTI_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                onPress={() => handleRessenti(opt.key)}
                style={[
                  styles.optionBtn,
                  selectedRessenti === opt.key && styles.optionBtnActive,
                ]}
                accessibilityRole="radio"
                accessibilityLabel={opt.label}
                activeOpacity={0.78}
              >
                <Text style={styles.optionLabel}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {temperature !== null && (
            <View style={styles.tempRow}>
              <SunIcon />
              <Text style={styles.tempText}>Il fait {Math.round(temperature)}°C actuellement</Text>
            </View>
          )}
        </View>
      ) : (
        /* ── Dose stage ── */
        <View style={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.doseCenter}>
            <Text style={styles.doseEyebrow}>DOSE RECOMMANDÉE</Text>
            <View style={styles.doseRow}>
              <Text style={styles.doseNumber}>{dose}</Text>
              <Text style={styles.doseUnit}>ml</Text>
            </View>
            <Text style={styles.doseSub}>Pile ce qu'il te faut pour rester dans le rythme.</Text>
          </View>

          <TouchableOpacity
            onPress={handleDrank}
            style={styles.drankBtn}
            accessibilityRole="button"
            accessibilityLabel="J'ai bu"
            activeOpacity={0.88}
          >
            <SmallLockIcon />
            <Text style={styles.drankBtnText}>J'ai bu</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07314A' },
  overlay: { backgroundColor: 'rgba(7,20,30,0.38)' },
  header: {
    alignItems: 'center',
    paddingHorizontal: 26,
    gap: 6,
  },
  lockLabel: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  lockSub: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: 'rgba(255,255,255,0.45)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 26,
    justifyContent: 'space-between',
    paddingTop: 32,
  },
  question: {
    fontFamily: Fonts.bold,
    fontSize: 32,
    color: '#fff',
    textAlign: 'center',
    letterSpacing: -0.6,
    lineHeight: 38,
  },
  options: { gap: 12, marginTop: 8 },
  optionBtn: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
  },
  optionBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.5)',
  },
  optionLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 17,
    color: '#fff',
    textAlign: 'center',
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 4,
  },
  tempText: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: '#FFD27A',
  },
  // Dose stage
  doseCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  doseEyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  doseRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  doseNumber: {
    fontFamily: Fonts.bold,
    fontSize: 96,
    color: '#fff',
    letterSpacing: -4,
    lineHeight: 104,
  },
  doseUnit: {
    fontFamily: Fonts.regular,
    fontSize: 30,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 8,
  },
  doseSub: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 260,
  },
  drankBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 60,
    backgroundColor: '#fff',
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  drankBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: '#07314A',
  },
});
