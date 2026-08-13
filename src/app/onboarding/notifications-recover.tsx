import React from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WaterLevel } from '@/components/WaterLevel';
import { Button } from '@/components/Button';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { requestPermissions, canAskAgain, scheduleReminders } from '@/services/notifications';
import { setSetting } from '@/data/settings';
import { useLocale } from '@/providers/LocaleProvider';
import { Colors, Fonts } from '@/theme';

export default function NotificationsRecoverScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const router = useRouter();

  async function handleActivate() {
    const ask = await canAskAgain();
    if (!ask) {
      await Linking.openSettings();
      return;
    }
    const granted = await requestPermissions();
    if (granted) {
      await setSetting('notifications_enabled', true);
      await scheduleReminders();
    }
    // Screen Time comes next whatever the answer — skipping it here left the
    // app-lock permission never requested for users who declined the first
    // notification prompt.
    router.push('/onboarding/screen-time');
  }

  function handleSkip() {
    router.push('/onboarding/screen-time');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={5} />
        <View style={styles.content}>
          <Text style={styles.title}>{t('notifRecover.title')}</Text>
          <Text style={styles.body}>{t('notifRecover.body')}</Text>

          <View style={styles.compRow}>
            <View style={styles.compCard}>
              <View style={styles.tube}>
                <WaterLevel pct={86} width={46} height={62} />
              </View>
              <Text style={styles.compLabel}>Avec rappels</Text>
              <View style={styles.compStatRow}>
                <Text style={styles.compStat}>6</Text>
                <Text style={styles.compStatSub}>/7 jours</Text>
              </View>
              <Text style={styles.compNote}>objectif atteint</Text>
            </View>

            <View style={styles.compCard}>
              <View style={styles.tube}>
                <WaterLevel pct={22} width={46} height={62} />
              </View>
              <Text style={styles.compLabel}>Sans rappels</Text>
              <View style={styles.compStatRow}>
                <Text style={[styles.compStat, { color: '#9DAAB2' }]}>2</Text>
                <Text style={[styles.compStatSub, { color: '#C2CDD3' }]}>/7 jours</Text>
              </View>
              <Text style={[styles.compNote, { color: '#C2CDD3' }]}>objectif atteint</Text>
            </View>
          </View>
        </View>

        <Button label={t('notifRecover.activate')} onPress={() => void handleActivate()} />
        <Button label={t('notifRecover.skip')} variant="ghost" onPress={handleSkip} style={styles.skipBtn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 28 },
  content: { flex: 1, justifyContent: 'center', gap: 28 },
  title: { fontFamily: Fonts.bold, fontSize: 30, lineHeight: 33, letterSpacing: -0.7, color: Colors.textPrimary },
  body: { fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24, color: '#42555F' },
  compRow: { flexDirection: 'row', gap: 14 },
  compCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 20,
    paddingHorizontal: 18,
    gap: 4,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  tube: {
    width: 46,
    height: 62,
    borderRadius: 14,
    borderCurve: 'continuous',
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: Colors.backgroundElement,
    borderWidth: 1,
    borderColor: 'rgba(11,61,92,0.07)',
  },
  compLabel: { fontSize: 13.5, fontFamily: Fonts.semiBold, color: Colors.textSecondary },
  compStatRow: { flexDirection: 'row', alignItems: 'baseline', gap: 0 },
  compStat: { fontFamily: Fonts.bold, fontSize: 26, color: Colors.primaryDark },
  compStatSub: { fontFamily: Fonts.regular, fontSize: 16, color: Colors.textTertiary },
  compNote: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textTertiary, marginTop: 2 },
  skipBtn: { marginTop: 6 },
});
