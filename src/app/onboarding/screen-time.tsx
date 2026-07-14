import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lock } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import {
  requestBlockerPermissions,
  openBlockerOverlaySettings,
  openBlockerUsageStatsSettings,
  pickAndConfigureBlockedApps,
} from '@/services/blocker';
import { getSetting } from '@/data/settings';
import { Colors, Fonts } from '@/theme';

// The active window scopes the native block schedule; sleep rounds up so the
// shield covers the last partial hour.
async function getActiveWindowHours(): Promise<{ wake: number; sleep: number }> {
  const [wakeH, sleepH, sleepM] = await Promise.all([
    getSetting('wake_hour'),
    getSetting('sleep_hour'),
    getSetting('sleep_minute'),
  ]);
  return { wake: wakeH, sleep: Math.min(24, sleepH + ((sleepM ?? 0) > 0 ? 1 : 0)) };
}

// iOS-specific: how Screen Time / Family Controls works
function IOSExplainer() {
  return (
    <View style={styles.steps}>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>1</Text></View>
        <Text style={styles.stepTxt}>
          {"Le système te demandera l'accès au "}<Text style={styles.stepBold}>{"Temps d'écran"}</Text>{". C'est la fonctionnalité Apple qui permet de bloquer des apps."}
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>2</Text></View>
        <Text style={styles.stepTxt}>
          WaterLokk ne peut voir <Text style={styles.stepBold}>aucune de tes données</Text>{" de Temps d'écran. Il se contente d'activer le verrou au bon moment."}
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>3</Text></View>
        <Text style={styles.stepTxt}>
          Tu pourras désactiver cette autorisation à tout moment dans <Text style={styles.stepBold}>{"Réglages → Temps d'écran"}</Text>.
        </Text>
      </View>
    </View>
  );
}

// Android-specific: overlay + usage stats
function AndroidExplainer() {
  return (
    <View style={styles.steps}>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>1</Text></View>
        <Text style={styles.stepTxt}>
          <Text style={styles.stepBold}>Afficher par-dessus les autres apps</Text>{" : c'est ce qui permet d'afficher l'écran de verrou au moment du rappel."}
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>2</Text></View>
        <Text style={styles.stepTxt}>
          <Text style={styles.stepBold}>{"Accès à l'utilisation des apps"}</Text> : pour détecter quand une app est ouverte et appliquer le verrou.
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>3</Text></View>
        <Text style={styles.stepTxt}>
          Ces autorisations se gèrent dans les <Text style={styles.stepBold}>Réglages système</Text>{" d'Android. On t'y emmène directement."}
        </Text>
      </View>
    </View>
  );
}

export default function ScreenTimeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isIOS = Platform.OS === 'ios';

  async function handleGrant() {
    setLoading(true);
    try {
      if (isIOS) {
        const granted = await requestBlockerPermissions();
        if (granted) {
          // Without a selection there is nothing to shield — the picker is
          // the second half of this permission step.
          const { wake, sleep } = await getActiveWindowHours();
          await pickAndConfigureBlockedApps(wake, sleep);
        }
        router.push('/onboarding/goal-reveal');
      } else {
        // Android: open overlay settings first, then the user comes back
        openBlockerOverlaySettings();
        // Poll for completion when they return (handled in onFocus or they tap Continue)
        router.push('/onboarding/goal-reveal');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAndroidUsageStats() {
    openBlockerUsageStatsSettings();
  }

  function handleSkip() {
    router.push('/onboarding/goal-reveal');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={6} />

        <View style={styles.content}>
          <View style={styles.textBlock}>
            <View style={styles.eyebrowRow}>
              <Lock size={13} color={Colors.primaryDark} strokeWidth={2.6} />
              <Text style={styles.eyebrow}>VERROU DES APPS</Text>
            </View>
            <Text style={styles.title}>
              {isIOS ? "Autoriser l'accès au Temps d'écran" : 'Autorisations de blocage'}
            </Text>
            <Text style={styles.body}>
              {isIOS
                ? "Une autorisation système est nécessaire pour verrouiller tes apps au moment des rappels. Sans elle, l'app fonctionne, mais sans le verrou."
                : 'Pour bloquer tes apps au moment des rappels, WaterLokk a besoin de deux autorisations dans les réglages Android.'}
            </Text>
          </View>

          {isIOS ? <IOSExplainer /> : <AndroidExplainer />}
        </View>

        <View style={styles.actions}>
          {isIOS ? (
            <Button label="Autoriser l'accès" onPress={() => void handleGrant()} loading={loading} />
          ) : (
            <View style={styles.androidBtns}>
              <Button label="Overlay" onPress={() => void handleGrant()} style={styles.btnHalf} />
              <Button label="Utilisation" onPress={() => void handleAndroidUsageStats()} style={styles.btnHalf} />
            </View>
          )}

          <Button label="Passer, activer plus tard" variant="ghost" onPress={handleSkip} />
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 26 },
  content: { flex: 1, justifyContent: 'center', gap: 24 },
  textBlock: { gap: 8 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 11, letterSpacing: 1.6, color: '#0B3D5C',
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 28, lineHeight: 32, letterSpacing: -0.6, color: '#0C1C26',
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 15.5, lineHeight: 24, color: '#42555F',
  },
  steps: { gap: 14 },
  step: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  stepNum: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#E3EFF2',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 1,
  },
  stepNumTxt: { fontFamily: Fonts.bold, fontSize: 13, color: '#0B3D5C' },
  stepTxt: { fontFamily: Fonts.regular, fontSize: 14.5, lineHeight: 22, color: '#42555F', flex: 1 },
  stepBold: { fontFamily: Fonts.semiBold, color: '#0C1C26' },
  actions: { gap: 4 },
  androidBtns: { flexDirection: 'row', gap: 10 },
  btnHalf: { flex: 1 },
});
