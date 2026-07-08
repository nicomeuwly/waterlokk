import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { requestPermissions, canAskAgain, scheduleReminders } from '@/services/notifications';
import { setSetting } from '@/data/settings';

function BellIcon() {
  return (
    <Svg width={32} height={34} viewBox="0 0 32 34">
      <Path d="M16 3a9 9 0 00-9 9c0 6-2 8-3.5 9.5C2.8 22.2 3.3 24 5 24h22c1.7 0 2.2-1.8 1.5-2.5C27 20 25 18 25 12a9 9 0 00-9-9Z" fill="#fff" />
      <Path d="M12.5 28a3.5 3.5 0 007 0" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

function DropletSmall() {
  return (
    <Svg width={20} height={24} viewBox="0 0 20 24">
      <Path fillRule="evenodd" d="M10 2C10 2 2.5 11.5 2.5 16.5C2.5 20.6 5.9 23.5 10 23.5C14.1 23.5 17.5 20.6 17.5 16.5C17.5 11.5 10 2 10 2ZM10 11.3a2.4 2.4 0 00-1.5 4.27L7.7 19.2a0.5 0.5 0 00.48.66h3.64a0.5 0.5 0 00.48-.66L11.5 15.57A2.4 2.4 0 0010 11.3Z" fill="#fff" />
    </Svg>
  );
}

export default function NotificationsPrimeScreen() {
  const insets = useSafeAreaInsets();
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
        <View style={styles.content}>
          <View style={styles.iconBadge}>
            <BellIcon />
          </View>

          <Text style={styles.title}>Le verrou, c'est le cœur du rituel.</Text>
          <Text style={styles.body}>
            Sans rappel, pas de verrou. WaterLokk verrouille ton téléphone au bon moment : pour le rouvrir, tu bois ton verre — ni trop, ni trop peu.
          </Text>

          <View style={styles.previewCard}>
            <View style={styles.previewIconBox}>
              <DropletSmall />
            </View>
            <View style={styles.previewText}>
              <View style={styles.previewTopRow}>
                <Text style={styles.previewApp}>WaterLokk</Text>
                <Text style={styles.previewTime}>maintenant</Text>
              </View>
              <Text style={styles.previewMsg}>Téléphone verrouillé. Bois pour débloquer.</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity onPress={handleActivate} style={styles.btn} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel="Activer les rappels">
          <Text style={styles.btnText}>Activer les rappels</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleLater} style={styles.skipBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Plus tard">
          <Text style={styles.skipText}>Plus tard</Text>
        </TouchableOpacity>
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
  title: { fontWeight: '700', fontSize: 32, lineHeight: 35, letterSpacing: -0.8, color: '#0C1C26' },
  body: { fontSize: 16.5, lineHeight: 26, color: '#42555F' },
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
  previewApp: { fontWeight: '700', fontSize: 14, color: '#0C1C26' },
  previewTime: { fontSize: 12.5, color: '#9DAAB2' },
  previewMsg: { fontSize: 14, color: '#42555F', marginTop: 2 },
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
  btnText: { color: '#fff', fontWeight: '700', fontSize: 17 },
  skipBtn: { marginTop: 6, alignItems: 'center', padding: 14 },
  skipText: { color: '#5C6F7A', fontSize: 15, fontWeight: '600' },
});
