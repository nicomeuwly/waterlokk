import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import {
  requestBlockerPermissions,
  openBlockerOverlaySettings,
  openBlockerUsageStatsSettings,
  getBlockerPermissionStatus,
} from '@/services/blocker';
import { Fonts } from '@/theme';

function LockIcon() {
  return (
    <Svg width={36} height={38} viewBox="0 0 36 42">
      <Path d="M8 18V12a10 10 0 0120 0v6" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Rect x={3} y={18} width={30} height={22} rx={6} fill="#fff" />
      <Circle cx={18} cy={29} r={3} fill="#0B3D5C" />
      <Path d="M18 32v3" stroke="#0B3D5C" strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

function ShieldIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path d="M12 2L3 6v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V6L12 2Z" fill="rgba(255,255,255,0.15)" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M9 12l2 2 4-4" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// iOS-specific: how Screen Time / Family Controls works
function IOSExplainer() {
  return (
    <View style={styles.steps}>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>1</Text></View>
        <Text style={styles.stepTxt}>
          Le système te demandera l'accès au <Text style={styles.stepBold}>Temps d'écran</Text> — c'est la fonctionnalité Apple qui permet de bloquer des apps.
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>2</Text></View>
        <Text style={styles.stepTxt}>
          WaterLokk ne peut voir <Text style={styles.stepBold}>aucune de tes données</Text> de Temps d'écran. Il se contente d'activer le verrou au bon moment.
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>3</Text></View>
        <Text style={styles.stepTxt}>
          Tu pourras désactiver cette autorisation à tout moment dans <Text style={styles.stepBold}>Réglages → Temps d'écran</Text>.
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
          <Text style={styles.stepBold}>Afficher par-dessus les autres apps</Text> — pour afficher l'écran de verrou au moment du rappel.
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>2</Text></View>
        <Text style={styles.stepTxt}>
          <Text style={styles.stepBold}>Accès à l'utilisation des apps</Text> — pour détecter quand une app est ouverte et appliquer le verrou.
        </Text>
      </View>
      <View style={styles.step}>
        <View style={styles.stepNum}><Text style={styles.stepNumTxt}>3</Text></View>
        <Text style={styles.stepTxt}>
          Ces autorisations se gèrent dans les <Text style={styles.stepBold}>Réglages système</Text> d'Android — nous t'y redirigeons directement.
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
        await requestBlockerPermissions();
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

        <View style={styles.content}>
          <View style={styles.iconBadge}>
            <LockIcon />
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.eyebrow}>VERROU DES APPS</Text>
            <Text style={styles.title}>
              {isIOS ? 'Autoriser l\'accès au Temps d\'écran' : 'Autorisations de blocage'}
            </Text>
            <Text style={styles.body}>
              {isIOS
                ? 'WaterLokk a besoin d\'une autorisation système pour verrouiller tes apps au moment des rappels. Sans ça, l\'app fonctionne mais sans le verrou.'
                : 'Pour bloquer tes apps au moment des rappels, WaterLokk a besoin de deux autorisations dans les réglages Android.'}
            </Text>
          </View>

          {isIOS ? <IOSExplainer /> : <AndroidExplainer />}

          <View style={styles.badge}>
            <ShieldIcon />
            <Text style={styles.badgeText}>
              {isIOS
                ? 'Tes données Temps d\'écran restent privées — WaterLokk n\'y a pas accès.'
                : 'Ces autorisations ne donnent pas accès à tes données personnelles.'}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {isIOS ? (
            <TouchableOpacity
              onPress={handleGrant}
              style={[styles.btn, loading && { opacity: 0.6 }]}
              disabled={loading}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <Text style={styles.btnText}>Autoriser l'accès</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.androidBtns}>
              <TouchableOpacity onPress={handleGrant} style={styles.btnHalf} activeOpacity={0.85}>
                <Text style={styles.btnText}>Overlay</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAndroidUsageStats} style={styles.btnHalf} activeOpacity={0.85}>
                <Text style={styles.btnText}>Utilisation</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity onPress={handleSkip} style={styles.skipBtn} activeOpacity={0.7} accessibilityRole="button">
            <Text style={styles.skipText}>Passer, activer plus tard</Text>
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 26 },
  content: { flex: 1, justifyContent: 'center', gap: 24 },
  iconBadge: {
    width: 80, height: 80, borderRadius: 26,
    backgroundColor: '#0B3D5C',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 32,
    elevation: 10,
  },
  textBlock: { gap: 8 },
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
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#0B3D5C',
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12,
  },
  badgeText: { fontFamily: Fonts.medium, fontSize: 13, color: 'rgba(255,255,255,0.85)', flex: 1, lineHeight: 19 },
  actions: { gap: 4 },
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
  btnText: { fontFamily: Fonts.bold, color: '#fff', fontSize: 17 },
  androidBtns: { flexDirection: 'row', gap: 10 },
  btnHalf: {
    flex: 1, height: 58, borderRadius: 18,
    backgroundColor: '#0B3D5C',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 8,
  },
  skipBtn: { alignItems: 'center', padding: 14 },
  skipText: { fontFamily: Fonts.medium, color: '#9DAAB2', fontSize: 14 },
});
