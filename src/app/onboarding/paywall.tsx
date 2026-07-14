import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Check, ChevronRight, LockOpen, Bell, CreditCard, type LucideIcon } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { purchaseMonthly, purchaseYearly, restorePurchases } from '@/services/purchases';
import { scheduleTrialEndReminder } from '@/services/notifications';
import { setSetting } from '@/data/settings';
import { selectionTick } from '@/lib/haptics';
import { Colors, Fonts, Radius, Shadow } from '@/theme';

function DropletIcon() {
  return (
    <Svg width={18} height={22} viewBox="0 0 20 24">
      <Path fillRule="evenodd" d="M10 2C10 2 2.5 11.5 2.5 16.5C2.5 20.6 5.9 23.5 10 23.5C14.1 23.5 17.5 20.6 17.5 16.5C17.5 11.5 10 2 10 2ZM10 11.3a2.4 2.4 0 00-1.5 4.27L7.7 19.2a0.5 0.5 0 00.48.66h3.64a0.5 0.5 0 00.48-.66L11.5 15.57A2.4 2.4 0 0010 11.3Z" fill="#0B3D5C" />
      <Path d="M14.6 9.4C16 11.4 16.8 13.3 16.8 15" stroke="#3E9BC7" strokeWidth={1.5} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

const FEATURES = [
  'Ton téléphone se verrouille à chaque rappel',
  'Dose adaptée à la météo et à ta soif',
  'Ta série de jours, sans prise de tête',
];

type Plan = 'monthly' | 'yearly';
type Stage = 'intro' | 'offer';

// Blinkist-style trial timeline: showing exactly what happens and when
// reduces the "will I get tricked into paying?" hesitation.
function TrialTimeline({ chargeDateStr }: { chargeDateStr: string }) {
  const steps: { icon: LucideIcon; title: string; text: string }[] = [
    {
      icon: LockOpen,
      title: "Aujourd'hui",
      text: 'Accès complet débloqué : verrou, doses et rituel.',
    },
    {
      icon: Bell,
      title: 'Jour 5',
      text: "On te prévient que l'essai touche à sa fin.",
    },
    {
      icon: CreditCard,
      title: 'Jour 7',
      text: `Premier prélèvement le ${chargeDateStr}, seulement si tu restes.`,
    },
  ];
  return (
    <View style={tlStyles.card}>
      {steps.map((step, i) => {
        const Icon = step.icon;
        return (
          <View key={step.title} style={tlStyles.row}>
            <View style={tlStyles.rail}>
              <View style={tlStyles.iconWrap}>
                <Icon size={15} color={Colors.primaryDark} strokeWidth={2.2} />
              </View>
              {i < steps.length - 1 && <View style={tlStyles.connector} />}
            </View>
            <View style={tlStyles.texts}>
              <Text style={tlStyles.stepTitle}>{step.title}</Text>
              <Text style={tlStyles.stepText}>{step.text}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const tlStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 22,
    borderCurve: 'continuous',
    padding: 20,
    paddingBottom: 12,
    ...Shadow.medium,
  },
  row: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center' },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E3EFF2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    flex: 1,
    width: 2,
    borderRadius: 1,
    backgroundColor: '#E3EFF2',
    marginVertical: 3,
  },
  texts: { flex: 1, paddingBottom: 18 },
  stepTitle: { fontFamily: Fonts.bold, fontSize: 14.5, color: Colors.textPrimary },
  stepText: { fontFamily: Fonts.regular, fontSize: 13.5, lineHeight: 19, color: Colors.textSecondary, marginTop: 2 },
});

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // 'app' when opened from inside the app (locked ritual card, settings) —
  // the screen then closes in place instead of ending the onboarding.
  const { source } = useLocalSearchParams<{ source?: string }>();
  const fromApp = source === 'app';
  const [stage, setStage] = useState<Stage>('intro');
  const [loading, setLoading] = useState(false);
  // Yearly by default: highest LTV, and the 7-day trial makes it low-risk.
  const [selectedPlan, setSelectedPlan] = useState<Plan>('yearly');

  const now = new Date();
  const chargeDate = new Date(now);
  chargeDate.setDate(chargeDate.getDate() + 7);
  const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const chargeDateStr = `${chargeDate.getDate()} ${months[chargeDate.getMonth()]} ${chargeDate.getFullYear()}`;

  async function handlePurchase() {
    setLoading(true);
    try {
      const result = selectedPlan === 'yearly' ? await purchaseYearly() : await purchaseMonthly();
      if (result === 'success') {
        // The timeline above promises a day-5 heads-up — keep that promise.
        await scheduleTrialEndReminder();
        await finishOnboarding();
      } else if (result === 'error') {
        Alert.alert('Erreur', "L'achat n'a pas pu être complété. Réessaie dans un instant.");
      }
      // 'cancelled': the user closed the payment sheet — nothing to say.
    } catch {
      Alert.alert('Erreur', "L'achat n'a pas pu être complété. Réessaie dans un instant.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRestore() {
    const ok = await restorePurchases();
    if (ok) await finishOnboarding();
    else Alert.alert('Aucun achat trouvé', 'Aucun abonnement actif à restaurer.');
  }

  async function finishOnboarding() {
    if (fromApp) {
      router.back();
      return;
    }
    await setSetting('onboarding_done', true);
    router.replace('/(app)/home');
  }

  const yearlyMonthly = (17.99 / 12).toFixed(2).replace('.', ',');

  // Two-step paywall (multi-page beats single-page): first the value,
  // then the offer — each page breathes instead of stacking everything.
  if (stage === 'intro') {
    return (
      <View style={styles.container}>
        <Animated.View
          exiting={FadeOut.duration(180)}
          style={[styles.introPage, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
        >
          <View style={styles.logoRow}>
            <DropletIcon />
            <Text style={styles.logoText}>WaterLokk</Text>
          </View>

          <Text style={styles.title}>Essaie WaterLokk{'\n'}gratuitement</Text>
          <Text style={styles.introSub}>7 jours pour installer le rituel. Sans engagement.</Text>

          <View style={styles.features}>
            {FEATURES.map((f) => (
              <View key={f} style={styles.featureRow}>
                <View style={styles.checkCircle}>
                  <Check size={15} color={Colors.primaryDark} strokeWidth={2.8} />
                </View>
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </View>

          <View style={styles.introSpacer} />

          <PressableScale
            onPress={() => setStage('offer')}
            haptic
            style={styles.cta}
            accessibilityRole="button"
            accessibilityLabel="Continuer"
          >
            <Text style={styles.ctaText}>Continuer</Text>
            <ChevronRight size={19} color={Colors.white} strokeWidth={2.6} />
          </PressableScale>
          {fromApp && (
            <Button label="Pas maintenant" variant="ghost" onPress={() => void finishOnboarding()} style={styles.skipBtn} />
          )}
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInDown.duration(300)} style={styles.offerPage}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoRow}>
          <DropletIcon />
          <Text style={styles.logoText}>WaterLokk</Text>
        </View>

        <Text style={styles.title}>Choisis ton plan</Text>

        {/* What happens, and when — risk reduction beats persuasion */}
        <TrialTimeline chargeDateStr={chargeDateStr} />

        {/* Plan selector — yearly first and preselected */}
        <View style={styles.plans}>
          {/* Yearly */}
          <PressableScale
            onPress={() => {
              selectionTick();
              setSelectedPlan('yearly');
            }}
            scaleTo={0.98}
            style={[styles.planCard, selectedPlan === 'yearly' && styles.planCardActive]}
            accessibilityRole="radio"
            accessibilityState={{ checked: selectedPlan === 'yearly' }}
          >
            <View style={styles.planCardTop}>
              <View>
                <Text style={[styles.planName, selectedPlan === 'yearly' && styles.planNameActive]}>Annuel</Text>
                <Text style={styles.planPriceSub}>soit {yearlyMonthly} €/mois</Text>
              </View>
              <View style={styles.planBadgeRow}>
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsText}>-25%</Text>
                </View>
                <View style={[styles.planBadge, selectedPlan === 'yearly' ? styles.planBadgeActive : styles.planBadgeInactive]}>
                  <Text style={[styles.planBadgeText, selectedPlan !== 'yearly' && styles.planBadgeTextDark]}>17,99 €/AN</Text>
                </View>
              </View>
            </View>
            {selectedPlan === 'yearly' && (
              <Text style={styles.planLegal}>
                Renouvellement automatique après les 7 jours gratuits. Premier prélèvement le <Text style={styles.planLegalBold}>{chargeDateStr}</Text>. Annulable à tout moment depuis les réglages.
              </Text>
            )}
          </PressableScale>

          {/* Monthly */}
          <PressableScale
            onPress={() => {
              selectionTick();
              setSelectedPlan('monthly');
            }}
            scaleTo={0.98}
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardActive]}
            accessibilityRole="radio"
            accessibilityState={{ checked: selectedPlan === 'monthly' }}
          >
            <View style={styles.planCardTop}>
              <Text style={[styles.planName, selectedPlan === 'monthly' && styles.planNameActive]}>Mensuel</Text>
              <View style={[styles.planBadge, selectedPlan === 'monthly' ? styles.planBadgeActive : styles.planBadgeInactive]}>
                <Text style={[styles.planBadgeText, selectedPlan !== 'monthly' && styles.planBadgeTextDark]}>1,99 €/MOIS</Text>
              </View>
            </View>
            {selectedPlan === 'monthly' && (
              <Text style={styles.planLegal}>
                Renouvellement automatique après les 7 jours gratuits. Premier prélèvement le <Text style={styles.planLegalBold}>{chargeDateStr}</Text>. Annulable à tout moment depuis les réglages.
              </Text>
            )}
          </PressableScale>
        </View>

        <PressableScale
          onPress={() => void handlePurchase()}
          disabled={loading}
          haptic
          style={[styles.cta, loading && styles.ctaLoading]}
          accessibilityRole="button"
          accessibilityLabel="Démarrer mes 7 jours gratuits"
        >
          <Text style={styles.ctaText}>Démarrer mes 7 jours gratuits</Text>
          <ChevronRight size={19} color={Colors.white} strokeWidth={2.6} />
        </PressableScale>
        <Text style={styles.ctaSub}>Sans engagement · Annule à tout moment</Text>

        <Button
          label={fromApp ? 'Pas maintenant' : 'Peut-être plus tard'}
          variant="ghost"
          onPress={() => void finishOnboarding()}
          style={styles.skipBtn}
        />

        <View style={styles.legalRow}>
          <TouchableOpacity onPress={() => Linking.openURL('https://waterlokk.app/terms')} accessibilityRole="link">
            <Text style={styles.legalLink}>CGU</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>·</Text>
          <TouchableOpacity onPress={() => Linking.openURL('https://waterlokk.app/privacy')} accessibilityRole="link">
            <Text style={styles.legalLink}>Confidentialité</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>·</Text>
          <TouchableOpacity onPress={handleRestore} accessibilityRole="button">
            <Text style={styles.legalLink}>Restaurer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  introPage: { flex: 1, paddingHorizontal: 26 },
  offerPage: { flex: 1 },
  scroll: { paddingHorizontal: 26 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 26 },
  logoText: { fontFamily: Fonts.bold, fontSize: 18, color: '#0C1C26' },
  title: { fontFamily: Fonts.bold, fontSize: 30, lineHeight: 33, letterSpacing: -0.7, color: '#0C1C26', marginBottom: 24 },
  introSub: {
    fontFamily: Fonts.regular,
    fontSize: 15.5,
    lineHeight: 23,
    color: Colors.textSecondary,
    marginTop: -10,
    marginBottom: 34,
  },
  introSpacer: { flex: 1 },
  features: { gap: 22 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  checkCircle: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#E3EFF2',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  featureText: { fontFamily: Fonts.regular, fontSize: 16, color: '#1E2F38', flex: 1 },
  plans: { gap: 12, marginTop: 16, marginBottom: 18 },
  planCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 20,
    borderWidth: 2,
    borderColor: '#EBF0F2',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  planCardActive: {
    borderColor: '#0B3D5C',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  planCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { fontFamily: Fonts.bold, fontSize: 17, color: '#5C6F7A' },
  planNameActive: { color: '#0C1C26' },
  planPriceSub: { fontFamily: Fonts.regular, fontSize: 13, color: '#9DAAB2', marginTop: 2 },
  planBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  savingsBadge: {
    backgroundColor: '#E8F4D4',
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  savingsText: { fontFamily: Fonts.bold, fontSize: 12, color: '#3D7A1A' },
  planBadge: {
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  planBadgeActive: { backgroundColor: '#0B3D5C' },
  planBadgeInactive: { backgroundColor: '#EAF1F4' },
  planBadgeText: { fontFamily: Fonts.bold, color: '#fff', fontSize: 11 },
  planBadgeTextDark: { color: '#5C6F7A' },
  planLegal: { fontFamily: Fonts.regular, marginTop: 12, fontSize: 13, lineHeight: 19, color: '#5C6F7A' },
  planLegalBold: { fontFamily: Fonts.semiBold, color: '#0C1C26' },
  cta: {
    width: '100%',
    height: 58,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadow.heavy,
  },
  ctaLoading: { opacity: 0.6 },
  ctaText: { fontFamily: Fonts.bold, color: Colors.white, fontSize: 17 },
  ctaSub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 10,
  },
  skipBtn: { marginTop: 2 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, alignItems: 'center', marginTop: 16 },
  legalLink: { fontFamily: Fonts.regular, fontSize: 13, color: '#5C6F7A', textDecorationLine: 'underline' },
  legalDot: { color: '#9DAAB2', fontSize: 13 },
});
