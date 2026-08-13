import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapPin, Sun } from 'lucide-react-native';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { Button } from '@/components/Button';
import { getCurrentTemperature } from '@/services/weather';
import { useLocale } from '@/providers/LocaleProvider';
import { Colors, Fonts } from '@/theme';

export default function LocationScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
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
            <MapPin size={32} color={Colors.white} strokeWidth={2} />
          </View>

          <Text style={styles.title}>Adapte la dose à la météo.</Text>
          <Text style={styles.body}>
            Avec ta position, WaterLokk ajuste tes doses les jours de chaleur. Tu bois un peu plus quand il fait chaud, sans même y penser.
          </Text>

          <View style={styles.weatherCard}>
            <View style={styles.weatherIconBox}>
              <Sun size={22} color={Colors.accent} strokeWidth={2.2} />
            </View>
            <View style={styles.weatherText}>
              <Text style={styles.weatherCity}>{t('location.today')}</Text>
              <Text style={styles.weatherTemp}>28°C · journée chaude</Text>
            </View>
            <View style={styles.doseBadge}>
              <Text style={styles.doseBadgeText}>DOSES +20%</Text>
            </View>
          </View>
        </View>

        <Button label="Autoriser la localisation" onPress={() => void handleEnable()} />
        <Button label="Plus tard" variant="ghost" onPress={handleSkip} style={styles.skipBtn} />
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
  title: { fontFamily: Fonts.bold, fontSize: 30, lineHeight: 33, letterSpacing: -0.7, color: Colors.textPrimary },
  body: { fontFamily: Fonts.regular, fontSize: 16.5, lineHeight: 26, color: '#42555F' },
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
  skipBtn: { marginTop: 6 },
});
