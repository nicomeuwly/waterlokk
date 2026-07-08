import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { setSetting, getSetting } from '@/data/settings';
import { Fonts } from '@/theme';

const OPTIONS = [
  { label: 'Toutes les 1 h', sublabel: 'le plus régulier', value: 60 },
  { label: 'Toutes les 1 h 30', sublabel: 'équilibré', value: 90 },
  { label: 'Toutes les 2 h', sublabel: 'discret', value: 120 },
];

export default function IntervalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selected, setSelected] = useState(90);

  async function handleNext() {
    await setSetting('interval_min', selected);
    const [wakeH, sleepH] = await Promise.all([getSetting('wake_hour'), getSetting('sleep_hour')]);
    router.push('/onboarding/location');
  }

  const activeMin = Math.max(60, (22 - 8) * 60);
  const reminders = Math.max(1, Math.floor(activeMin / selected));

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={3} />

        <Text style={styles.title}>À quelle fréquence ?</Text>
        <Text style={styles.subtitle}>À intervalle régulier, ton téléphone se verrouille jusqu'à ce que tu boives.</Text>

        <View style={styles.options}>
          {OPTIONS.map((opt) => {
            const isActive = opt.value === selected;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setSelected(opt.value)}
                style={[
                  styles.option,
                  { backgroundColor: isActive ? '#E3EFF2' : '#FFFFFF', borderColor: isActive ? '#0B3D5C' : '#EBF0F2' },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ checked: isActive }}
                accessibilityLabel={opt.label}
              >
                <Text style={styles.optLabel}>{opt.label}</Text>
                <Text style={styles.optSub}>{opt.sublabel}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.info}>
          Soit <Text style={styles.infoBold}>≈ {reminders} rappels</Text> par jour
        </Text>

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
  title: { fontFamily: Fonts.bold, fontSize: 27, letterSpacing: -0.6, color: '#0C1C26' },
  subtitle: { marginTop: 8, fontSize: 15.5, color: '#5C6F7A', lineHeight: 22 },
  options: { flex: 1, justifyContent: 'center', gap: 14 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 22,
    paddingHorizontal: 24,
    borderRadius: 22,
    borderWidth: 2,
  },
  optLabel: { fontFamily: Fonts.bold, fontSize: 20, color: '#0C1C26' },
  optSub: { fontSize: 14, color: '#5C6F7A', fontFamily: Fonts.semiBold },
  info: { textAlign: 'center', fontSize: 15, color: '#5C6F7A', marginBottom: 18 },
  infoBold: { fontFamily: Fonts.bold, color: '#0B3D5C' },
  btn: {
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
