import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { getCurrentTemperature } from '@/services/weather';
import { Fonts } from '@/theme';

function LocationIcon() {
  return (
    <Svg width={30} height={34} viewBox="0 0 30 34">
      <Path d="M15 2a11 11 0 00-11 11c0 7.5 11 19 11 19s11-11.5 11-19A11 11 0 0015 2Z" fill="#fff" />
      <Circle cx={15} cy={13} r={4.2} fill="#0B3D5C" />
    </Svg>
  );
}

function SunIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={3.6} fill="#DE9A2F" />
      <G stroke="#DE9A2F" strokeWidth={1.7} strokeLinecap="round">
        <Path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13" />
      </G>
    </Svg>
  );
}

export default function LocationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  async function handleEnable() {
    await getCurrentTemperature();
    router.push('/onboarding/notifications-prime');
  }

  function handleSkip() {
    router.push('/onboarding/notifications-prime');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={4} />

        <View style={styles.content}>
          <View style={styles.iconBadge}>
            <LocationIcon />
          </View>

          <Text style={styles.title}>Adapte la dose à la météo.</Text>
          <Text style={styles.body}>
            Avec ta position, WaterLokk ajuste tes doses les jours de chaleur — tu bois un peu plus quand il fait chaud, sans y penser.
          </Text>

          <View style={styles.weatherCard}>
            <View style={styles.weatherIconBox}>
              <SunIcon />
            </View>
            <View style={styles.weatherText}>
              <Text style={styles.weatherCity}>Aujourd'hui près de chez toi</Text>
              <Text style={styles.weatherTemp}>28°C · journée chaude</Text>
            </View>
            <View style={styles.doseBadge}>
              <Text style={styles.doseBadgeText}>DOSES +20%</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity onPress={handleEnable} style={styles.btn} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel="Autoriser la localisation">
          <Text style={styles.btnText}>Autoriser la localisation</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSkip} style={styles.skipBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Plus tard">
          <Text style={styles.skipText}>Plus tard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  content: { flex: 1, justifyContent: 'center', gap: 28 },
  iconBadge: {
    width: 72, height: 72, borderRadius: 22,
    backgroundColor: '#0B3D5C',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 30,
    elevation: 8,
  },
  title: { fontFamily: Fonts.bold, fontSize: 30, lineHeight: 33, letterSpacing: -0.7, color: '#0C1C26' },
  body: { fontSize: 16.5, lineHeight: 26, color: '#42555F' },
  weatherCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  weatherIconBox: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: '#FCEFD8',
    alignItems: 'center', justifyContent: 'center',
  },
  weatherText: { flex: 1 },
  weatherCity: { fontSize: 13, color: '#9DAAB2', fontFamily: Fonts.semiBold },
  weatherTemp: { fontFamily: Fonts.bold, fontSize: 17, color: '#0C1C26', marginTop: 2 },
  doseBadge: {
    backgroundColor: '#FCEFD8',
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  doseBadgeText: { fontSize: 12.5, color: '#B26B16', fontFamily: Fonts.bold },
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
  skipBtn: { marginTop: 6, alignItems: 'center', padding: 14 },
  skipText: { color: '#5C6F7A', fontSize: 15, fontFamily: Fonts.semiBold },
});
