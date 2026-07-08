import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { WaterLevel } from '@/components/WaterLevel';
import { setSetting } from '@/data/settings';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { Fonts } from '@/theme';

function fmt(n: number) {
  return n.toLocaleString('fr-FR').replace(/ /g, ' ');
}

export default function WeightScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

        <Text style={styles.title}>Quel est ton poids ?</Text>
        <Text style={styles.subtitle}>On en déduit ton objectif d'hydratation quotidien.</Text>

        <View style={styles.goalSection}>
          <Text style={styles.goalLabel}>OBJECTIF QUOTIDIEN</Text>
          <View style={styles.goalRow}>
            <Text style={styles.goalNumber}>{fmt(goal)}</Text>
            <Text style={styles.goalUnit}>ml</Text>
          </View>
          <View style={styles.tubeWrapper}>
            <WaterLevel pct={tubePct} width={120} height={150} />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Poids</Text>
            <Text style={styles.cardValue}>{weight} kg</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={40}
            maximumValue={120}
            step={1}
            value={weight}
            onValueChange={(v: number) => setWeight(Math.round(v))}
            minimumTrackTintColor="#0B3D5C"
            maximumTrackTintColor="#DCE6EB"
            thumbTintColor="#0B3D5C"
            accessibilityLabel="Sélectionner ton poids en kilogrammes"
          />
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>40</Text>
            <Text style={styles.sliderLabel}>120</Text>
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
  inner: { flex: 1, paddingHorizontal: 24 },
  title: { fontFamily: Fonts.bold, fontSize: 27, letterSpacing: -0.6, color: '#0C1C26' },
  subtitle: { marginTop: 8, fontSize: 15.5, color: '#5C6F7A', lineHeight: 22 },
  goalSection: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  goalLabel: { fontSize: 13, fontFamily: Fonts.bold, letterSpacing: 1.5, color: '#9DAAB2' },
  goalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  goalNumber: { fontFamily: Fonts.bold, fontSize: 64, letterSpacing: -2, color: '#0B3D5C', lineHeight: 68 },
  goalUnit: { fontFamily: Fonts.medium, fontSize: 22, color: '#5C6F7A' },
  tubeWrapper: { marginTop: 18, width: 120, height: 150, borderRadius: 24, overflow: 'hidden' },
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
  btn: {
    marginTop: 18,
    width: '100%',
    height: 58,
    borderRadius: 18,
    backgroundColor: '#0B3D5C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 8,
  },
  btnText: { color: '#fff', fontFamily: Fonts.bold, fontSize: 17 },
});
