import React from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Droplets } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { requestPermissions, canAskAgain, scheduleReminders } from '@/services/notifications';
import { setSetting } from '@/data/settings';
import { useLocale } from '@/providers/LocaleProvider';
import { Colors, Fonts } from '@/theme';

export default function NotificationsPrimeScreen() {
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
    router.push('/onboarding/screen-time');
  }

  function handleLater() {
    router.push('/onboarding/notifications-recover');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={5} />
        <View style={styles.content}>
          <View style={styles.iconBadge}>
            <Bell size={32} color={Colors.white} strokeWidth={2} />
          </View>

          <Text style={styles.title}>{t('notifPrime.title')}</Text>
          <Text style={styles.body}>
            {t('notifPrime.body')}
          </Text>

          <View style={styles.previewCard}>
            <View style={styles.previewIconBox}>
              <Droplets size={20} color={Colors.white} strokeWidth={2.2} />
            </View>
            <View style={styles.previewText}>
              <View style={styles.previewTopRow}>
                <Text style={styles.previewApp}>WaterLokk</Text>
                <Text style={styles.previewTime}>{t('common.now')}</Text>
              </View>
              {/* Same string the real reminder uses — the preview must not drift. */}
              <Text style={styles.previewMsg}>{t('notif.reminderBody1')}</Text>
            </View>
          </View>
        </View>

        <Button label={t('notifPrime.activate')} onPress={() => void handleActivate()} />
        <Button label={t('common.later')} variant="ghost" onPress={handleLater} style={styles.skipBtn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 28 },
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
  title: { fontFamily: Fonts.bold, fontSize: 32, lineHeight: 35, letterSpacing: -0.8, color: Colors.textPrimary },
  body: { fontFamily: Fonts.regular, fontSize: 16.5, lineHeight: 26, color: '#42555F' },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  previewIconBox: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: '#0B3D5C',
    alignItems: 'center', justifyContent: 'center',
  },
  previewText: { flex: 1 },
  previewTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  previewApp: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.textPrimary },
  previewTime: { fontFamily: Fonts.regular, fontSize: 12.5, color: Colors.textTertiary },
  previewMsg: { fontFamily: Fonts.regular, fontSize: 14, color: '#42555F', marginTop: 2 },
  skipBtn: { marginTop: 6 },
});
