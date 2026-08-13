import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { WaterLevel } from '@/components/WaterLevel';
import { Button } from '@/components/Button';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { setSetting } from '@/data/settings';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { useLocale } from '@/providers/LocaleProvider';
import { Colors, Fonts } from '@/theme';

export default function WeightScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const [weight, setWeight] = useState(70);
  const goal = calculerObjectifQuotidien(weight);
  const tubePct = Math.max(8, Math.min(100, Math.round((goal - 1300) / (4200 - 1300) * 100)));

  async function handleNext() {
    await setSetting('weight_kg', weight);
    router.push('/onboarding/schedule');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.inner, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={1} />

        <Text style={styles.title}>{t('weight.title')}</Text>
        <Text style={styles.subtitle}>{t('weight.subtitle')}</Text>

        <View style={styles.goalSection}>
          <Text style={styles.goalLabel}>{t('weight.goalLabel')}</Text>
          <View style={styles.goalRow}>
            <AnimatedNumber value={goal} style={styles.goalNumber} duration={350} />
            <Text style={styles.goalUnit}>{t('common.ml')}</Text>
          </View>
          <View style={styles.tubeWrapper}>
            <WaterLevel pct={tubePct} width={120} height={150} />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>{t('weight.cardLabel')}</Text>
            <Text style={styles.cardValue}>{weight} kg</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={30}
            maximumValue={180}
            step={1}
            value={weight}
            onValueChange={(v: number) => setWeight(Math.round(v))}
            minimumTrackTintColor="#0B3D5C"
            maximumTrackTintColor="#DCE6EB"
            thumbTintColor="#0B3D5C"
            accessibilityLabel={t('weight.a11ySlider')}
          />
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>30</Text>
            <Text style={styles.sliderLabel}>180</Text>
          </View>
        </View>

        <Button label={t('common.continue')} onPress={() => void handleNext()} style={styles.btn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1, paddingHorizontal: 24 },
  title: { fontFamily: Fonts.bold, fontSize: 27, letterSpacing: -0.6, color: Colors.textPrimary },
  subtitle: { marginTop: 8, fontFamily: Fonts.regular, fontSize: 15.5, color: Colors.textSecondary, lineHeight: 22 },
  goalSection: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  goalLabel: { fontSize: 13, fontFamily: Fonts.bold, letterSpacing: 1.5, color: Colors.textTertiary },
  goalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  // lineHeight omitted on purpose: AnimatedNumber strips it so the number
  // shares a baseline with its unit.
  goalNumber: { fontFamily: Fonts.bold, fontSize: 64, letterSpacing: -2, color: Colors.primaryDark },
  goalUnit: { fontFamily: Fonts.medium, fontSize: 22, color: Colors.textSecondary },
  // The vessel: a visible container so the water doesn't float in mid-air —
  // same treatment as the goal-reveal recap.
  tubeWrapper: {
    marginTop: 18,
    width: 120,
    height: 150,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: Colors.backgroundElement,
    borderWidth: 1.5,
    borderColor: 'rgba(11,61,92,0.07)',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 22,
    paddingBottom: 26,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 },
  cardLabel: { fontSize: 15, color: '#5C6F7A', fontFamily: Fonts.semiBold },
  cardValue: { fontFamily: Fonts.bold, fontSize: 24, color: '#0C1C26' },
  slider: { width: '100%' },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  sliderLabel: { fontSize: 12.5, color: '#9DAAB2', fontFamily: Fonts.semiBold },
  btn: { marginTop: 18 },
});
