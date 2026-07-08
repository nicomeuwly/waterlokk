import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { purchaseMonthly, purchaseYearly, restorePurchases } from '@/services/purchases';
import { setSetting } from '@/data/settings';
import { Fonts } from '@/theme';

function CheckIcon() {
  return (
    <Svg width={14} height={11} viewBox="0 0 14 11">
      <Path d="M1 5.5L5 9.5L13 1.5" stroke="#0B3D5C" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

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

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan>('monthly');

  const now = new Date();
  const chargeDate = new Date(now);
  chargeDate.setDate(chargeDate.getDate() + 7);
  const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const chargeDateStr = `${chargeDate.getDate()} ${months[chargeDate.getMonth()]} ${chargeDate.getFullYear()}`;

  async function handlePurchase() {
    setLoading(true);
    try {
      const ok = selectedPlan === 'yearly' ? await purchaseYearly() : await purchaseMonthly();
      if (ok) await finishOnboarding();
      else Alert.alert('Erreur', "L'achat n'a pas pu être complété.");
    } catch {
      Alert.alert('Erreur', "L'achat n'a pas pu être complété.");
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
    await setSetting('onboarding_done', true);
    router.replace('/(app)/home');
  }

  const yearlyMonthly = (17.99 / 12).toFixed(2).replace('.', ',');

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoRow}>
          <DropletIcon />
          <Text style={styles.logoText}>WaterLokk</Text>
        </View>

        <Text style={styles.title}>Essaie WaterLokk{'\n'}gratuitement</Text>

        <View style={styles.features}>
          {FEATURES.map((f) => (
            <View key={f} style={styles.featureRow}>
              <View style={styles.checkCircle}>
                <CheckIcon />
              </View>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>

        <View style={styles.spacer} />

        {/* Plan selector */}
        <View style={styles.plans}>
          {/* Monthly */}
          <TouchableOpacity
            onPress={() => setSelectedPlan('monthly')}
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardActive]}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityState={{ checked: selectedPlan === 'monthly' }}
          >
            <View style={styles.planCardTop}>
              <Text style={[styles.planName, selectedPlan === 'monthly' && styles.planNameActive]}>7 jours gratuits</Text>
              <View style={[styles.planBadge, selectedPlan === 'monthly' ? styles.planBadgeActive : styles.planBadgeInactive]}>
                <Text style={[styles.planBadgeText, selectedPlan !== 'monthly' && styles.planBadgeTextDark]}>PUIS 1,99 €/MOIS</Text>
              </View>
            </View>
            {selectedPlan === 'monthly' && (
              <Text style={styles.planLegal}>
                Renouvellement automatique. Premier prélèvement le <Text style={styles.planLegalBold}>{chargeDateStr}</Text>. Annulable à tout moment depuis les réglages.
              </Text>
            )}
          </TouchableOpacity>

          {/* Yearly */}
          <TouchableOpacity
            onPress={() => setSelectedPlan('yearly')}
            style={[styles.planCard, selectedPlan === 'yearly' && styles.planCardActive]}
            activeOpacity={0.8}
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
                Renouvellement automatique. Premier prélèvement le <Text style={styles.planLegalBold}>{chargeDateStr}</Text>. Annulable à tout moment depuis les réglages.
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handlePurchase}
          style={[styles.btn, loading && { opacity: 0.6 }]}
          disabled={loading}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Démarrer l'essai gratuit"
        >
          <Text style={styles.btnText}>Démarrer l'essai gratuit</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => finishOnboarding()} style={styles.skipBtn} activeOpacity={0.7} accessibilityRole="button">
          <Text style={styles.skipText}>Peut-être plus tard</Text>
        </TouchableOpacity>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  scroll: { paddingHorizontal: 26 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 26 },
  logoText: { fontFamily: Fonts.bold, fontSize: 18, color: '#0C1C26' },
  title: { fontFamily: Fonts.bold, fontSize: 30, lineHeight: 33, letterSpacing: -0.7, color: '#0C1C26', marginBottom: 24 },
  features: { gap: 16 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  checkCircle: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#E3EFF2',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  featureText: { fontFamily: Fonts.regular, fontSize: 16, color: '#1E2F38', flex: 1 },
  spacer: { minHeight: 28 },
  plans: { gap: 12, marginBottom: 18 },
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
  skipBtn: { marginTop: 6, alignItems: 'center', padding: 10 },
  skipText: { fontFamily: Fonts.medium, color: '#9DAAB2', fontSize: 14 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, alignItems: 'center', marginTop: 16 },
  legalLink: { fontFamily: Fonts.regular, fontSize: 13, color: '#5C6F7A', textDecorationLine: 'underline' },
  legalDot: { color: '#9DAAB2', fontSize: 13 },
});
