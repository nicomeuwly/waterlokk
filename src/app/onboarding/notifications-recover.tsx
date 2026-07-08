import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WaterLevel } from '@/components/WaterLevel';
import { requestPermissions, canAskAgain, scheduleReminders } from '@/services/notifications';
import { setSetting } from '@/data/settings';

export default function NotificationsRecoverScreen() {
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
    router.push('/onboarding/goal-reveal');
  }

  function handleSkip() {
    router.push('/onboarding/goal-reveal');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.content}>
          <Text style={styles.title}>Sans rappels, le rituel s'éteint.</Text>
          <Text style={styles.body}>Voici ce que ça change, concrètement, sur une semaine type.</Text>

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

        <TouchableOpacity onPress={handleActivate} style={styles.btn} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel="Activer finalement">
          <Text style={styles.btnText}>Activer finalement</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSkip} style={styles.skipBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Continuer sans rappels">
          <Text style={styles.skipText}>Continuer sans rappels</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 28 },
  content: { flex: 1, justifyContent: 'center', gap: 28 },
  title: { fontWeight: '700', fontSize: 30, lineHeight: 33, letterSpacing: -0.7, color: '#0C1C26' },
  body: { fontSize: 16, lineHeight: 24, color: '#42555F' },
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
  tube: { width: 46, height: 62, borderRadius: 14, overflow: 'hidden', marginBottom: 12 },
  compLabel: { fontSize: 13.5, fontWeight: '600', color: '#5C6F7A' },
  compStatRow: { flexDirection: 'row', alignItems: 'baseline', gap: 0 },
  compStat: { fontWeight: '700', fontSize: 26, color: '#0B3D5C' },
  compStatSub: { fontSize: 16, color: '#9DAAB2' },
  compNote: { fontSize: 13, color: '#9DAAB2', marginTop: 2 },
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
