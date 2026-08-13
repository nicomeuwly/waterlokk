import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, StatusBar, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { Lock, Sun, Check } from 'lucide-react-native';
import { WaterLevel } from '@/components/WaterLevel';
import { PressableScale } from '@/components/ui/PressableScale';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { calculerDose } from '@/core/dose';
import type { Ressenti } from '@/core/types';
import type { TranslationKey } from '@/core/i18n';
import { useLocale } from '@/providers/LocaleProvider';
import { getSetting } from '@/data/settings';
import { getTodayTotal } from '@/data/entries';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { getCurrentTemperature } from '@/services/weather';
import { useHydration } from '@/hooks/useHydration';
import { unlockAfterDrinking } from '@/hooks/useBlocker';
import { setReminderFired } from '@/stores/reminderStore';
import { selectionTick, celebrate } from '@/lib/haptics';
import { Colors, Fonts, Radius } from '@/theme';

const { width: SW, height: SH } = Dimensions.get('window');

type Stage = 'question' | 'dose' | 'poured';

const RESSENTI_KEYS: { key: Ressenti; labelKey: TranslationKey }[] = [
  { key: 'ok', labelKey: 'unlock.ressentiOk' },
  { key: 'chaud', labelKey: 'unlock.ressentiChaud' },
  { key: 'tres_soif', labelKey: 'unlock.ressentiTresSoif' },
];

export default function UnlockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addWater, progressPct } = useHydration();
  const { t, formatMl } = useLocale();
  const [stage, setStage] = useState<Stage>('question');
  const [dose, setDose] = useState(250);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [selectedRessenti, setSelectedRessenti] = useState<Ressenti | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getCurrentTemperature().then(setTemperature).catch(() => {});
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  async function handleRessenti(ressenti: Ressenti) {
    selectionTick();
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

  // The pour is the ritual's climax: the water visibly rises behind the
  // confirmation before the screen releases the phone.
  async function handleDrank() {
    setStage('poured');
    void celebrate();
    await addWater(dose, 'unlock');
    await unlockAfterDrinking();
    setReminderFired(false);
    closeTimer.current = setTimeout(() => router.back(), 1600);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Full-screen night water */}
      <View style={StyleSheet.absoluteFill}>
        <WaterLevel pct={progressPct} width={SW} height={SH} />
      </View>

      {/* Dark overlay to improve text legibility */}
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />

      {/* Header — lock badge */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.lockRow}>
          <Lock size={13} color="rgba(255,255,255,0.55)" strokeWidth={2.4} />
          <Text style={styles.lockLabel}>{t('unlock.locked')}</Text>
        </View>
        <Text style={styles.lockSub}>{t('unlock.lockedSub')}</Text>
      </View>

      {stage === 'question' && (
        <Animated.View
          exiting={FadeOut.duration(200)}
          style={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        >
          <Text style={styles.question}>{t('unlock.question')}</Text>

          <View style={styles.options}>
            {RESSENTI_KEYS.map((opt) => (
              <PressableScale
                key={opt.key}
                onPress={() => void handleRessenti(opt.key)}
                style={[
                  styles.optionBtn,
                  selectedRessenti === opt.key && styles.optionBtnActive,
                ]}
                accessibilityRole="radio"
                accessibilityLabel={t(opt.labelKey)}
              >
                <Text style={styles.optionLabel}>{t(opt.labelKey)}</Text>
              </PressableScale>
            ))}
          </View>

          {temperature !== null && (
            <View style={styles.tempRow}>
              <Sun size={15} color="#FFD27A" strokeWidth={2.2} />
              <Text style={styles.tempText}>{t('unlock.temperature', { temp: Math.round(temperature) })}</Text>
            </View>
          )}
        </Animated.View>
      )}

      {stage === 'dose' && (
        <Animated.View
          entering={FadeInDown.duration(350)}
          exiting={FadeOut.duration(200)}
          style={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        >
          <View style={styles.doseCenter}>
            <Text style={styles.doseEyebrow}>{t('unlock.doseLabel')}</Text>
            <View style={styles.doseRow}>
              <AnimatedNumber from={0} value={dose} style={styles.doseNumber} duration={800} />
              <Text style={styles.doseUnit}>{t('common.ml')}</Text>
            </View>
            <Text style={styles.doseSub}>{t('unlock.doseSub')}</Text>
          </View>

          <PressableScale
            onPress={() => void handleDrank()}
            style={styles.drankBtn}
            accessibilityRole="button"
            accessibilityLabel={t('unlock.drank')}
          >
            <Lock size={17} color={Colors.waterDeep} strokeWidth={2.4} />
            <Text style={styles.drankBtnText}>{t('unlock.drank')}</Text>
          </PressableScale>
        </Animated.View>
      )}

      {stage === 'poured' && (
        <Animated.View
          entering={FadeInDown.duration(400)}
          style={[styles.content, styles.pouredContent, { paddingBottom: insets.bottom + 24 }]}
        >
          <View style={styles.pouredBadge}>
            <Check size={34} color={Colors.white} strokeWidth={3} />
          </View>
          <Text style={styles.pouredTitle}>+{formatMl(dose)} {t('common.ml')}</Text>
          <Text style={styles.pouredSub}>{t('unlock.pouredSub')}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.waterDeep },
  overlay: { backgroundColor: Colors.nightOverlay },
  header: {
    alignItems: 'center',
    paddingHorizontal: 26,
    gap: 6,
  },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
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
    color: Colors.white,
    textAlign: 'center',
    letterSpacing: -0.6,
    lineHeight: 38,
  },
  options: { gap: 12, marginTop: 8 },
  optionBtn: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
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
    color: Colors.white,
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
  // lineHeight omitted on purpose: AnimatedNumber strips it so the dose shares
  // a baseline with the "ml" beside it.
  doseNumber: {
    fontFamily: Fonts.bold,
    fontSize: 96,
    color: Colors.white,
    letterSpacing: -4,
  },
  // No marginBottom: it used to nudge "ml" up to compensate for the number's
  // lineHeight breaking baseline alignment. The row aligns properly now, so
  // the nudge would push it 8pt too high.
  doseUnit: {
    fontFamily: Fonts.regular,
    fontSize: 30,
    color: 'rgba(255,255,255,0.6)',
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
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  drankBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.waterDeep,
  },
  // Poured stage — the water rises behind this while it shows
  pouredContent: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
  },
  pouredBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pouredTitle: {
    fontFamily: Fonts.bold,
    fontSize: 44,
    letterSpacing: -1.5,
    color: Colors.white,
  },
  pouredSub: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
});
