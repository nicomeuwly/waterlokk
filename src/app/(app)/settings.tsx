import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking, Animated, Platform, Modal, TextInput, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle, G } from 'react-native-svg';
import Purchases from 'react-native-purchases';
import { getSetting, setSetting, getAllSettings } from '@/data/settings';
import { deleteAllEntries } from '@/data/entries';
import {
  getBlockerPermissionStatus,
  requestBlockerPermissions,
  openBlockerOverlaySettings,
  openBlockerUsageStatsSettings,
} from '@/services/blocker';
import { scheduleReminders, cancelAllReminders, canAskAgain, requestPermissions } from '@/services/notifications';
import { restorePurchases } from '@/services/purchases';
import { useEntitlement } from '@/hooks/useEntitlement';
import { useDatabase } from '@/providers/DatabaseProvider';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { Fonts } from '@/theme';
import type { Settings } from '@/core/types';

// ─── Icons ───────────────────────────────────────────────────────────────────

function ChevronIcon() {
  return (
    <Svg width={8} height={14} viewBox="0 0 8 14">
      <Path d="M1 1l6 6-6 6" stroke="#C2CDD3" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function SunIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={3.4} fill="#DE9A2F" />
      <G stroke="#DE9A2F" strokeWidth={1.6} strokeLinecap="round">
        <Path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13" />
      </G>
    </Svg>
  );
}

function MoonIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 16 16">
      <Path d="M13 9.5A6 6 0 016.5 3a4.5 4.5 0 100 9A6 6 0 0013 9.5Z" fill="#0B3D5C" />
    </Svg>
  );
}

// ─── Toggle ──────────────────────────────────────────────────────────────────

function AnimatedToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: value ? 1 : 0, useNativeDriver: false, tension: 80, friction: 8 }).start();
  }, [value, anim]);
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [2, 22] });
  const trackColor = anim.interpolate({ inputRange: [0, 1], outputRange: ['#D4DEE3', '#0B3D5C'] });
  return (
    <TouchableOpacity onPress={() => onChange(!value)} activeOpacity={0.85} accessibilityRole="switch" accessibilityState={{ checked: value }} style={toggleStyles.wrapper}>
      <Animated.View style={[toggleStyles.track, { backgroundColor: trackColor }]}>
        <Animated.View style={[toggleStyles.knob, { transform: [{ translateX }] }]} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const toggleStyles = StyleSheet.create({
  wrapper: { padding: 2 },
  track: { width: 50, height: 30, borderRadius: 15, justifyContent: 'center' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 3, elevation: 3 },
});

// ─── Row ─────────────────────────────────────────────────────────────────────

function Section({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function Row({ label, sublabel, right, onPress }: { label: string; sublabel?: string; right?: React.ReactNode; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.7 : 1} style={styles.row} accessibilityRole={onPress ? 'button' : 'none'}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowLabel}>{label}</Text>
        {sublabel !== undefined && <Text style={styles.rowSub}>{sublabel}</Text>}
      </View>
      {right ?? (onPress && <ChevronIcon />)}
    </TouchableOpacity>
  );
}

// ─── Modal base ──────────────────────────────────────────────────────────────

function SettingsModal({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.backdrop}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={modalStyles.card}>
          <Text style={modalStyles.title}>{title}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '88%',
    backgroundColor: '#fff',
    borderRadius: 26,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 20,
  },
  title: { fontFamily: Fonts.bold, fontSize: 18, color: '#0C1C26', marginBottom: 20 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancel: { flex: 1, height: 46, borderRadius: 12, backgroundColor: '#F3F7F9', alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: Fonts.semiBold, fontSize: 15, color: '#5C6F7A' },
  save: { flex: 1, height: 46, borderRadius: 12, backgroundColor: '#0B3D5C', alignItems: 'center', justifyContent: 'center' },
  saveText: { fontFamily: Fonts.bold, fontSize: 15, color: '#fff' },
});

// ─── Weight modal ─────────────────────────────────────────────────────────────

function WeightModal({ visible, weight, onClose, onSave }: { visible: boolean; weight: number; onClose: () => void; onSave: (w: number) => void }) {
  const [val, setVal] = useState(String(weight));
  useEffect(() => { setVal(String(weight)); }, [weight, visible]);

  function handleSave() {
    const n = parseInt(val, 10);
    if (!isNaN(n) && n >= 30 && n <= 250) onSave(n);
    else Alert.alert('Valeur invalide', 'Entre un poids entre 30 et 250 kg.');
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={modalStyles.backdrop}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={modalStyles.card}>
          <Text style={modalStyles.title}>Modifier le poids</Text>
          <View style={weightStyles.inputRow}>
            <TextInput
              style={weightStyles.input}
              value={val}
              onChangeText={setVal}
              keyboardType="number-pad"
              autoFocus
              maxLength={3}
              selectTextOnFocus
              accessibilityLabel="Poids en kilogrammes"
            />
            <Text style={weightStyles.unit}>kg</Text>
          </View>
          <Text style={weightStyles.hint}>L'objectif est recalculé automatiquement.</Text>
          <View style={modalStyles.btnRow}>
            <TouchableOpacity onPress={onClose} style={modalStyles.cancel} activeOpacity={0.7}>
              <Text style={modalStyles.cancelText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} style={modalStyles.save} activeOpacity={0.85}>
              <Text style={modalStyles.saveText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const weightStyles = StyleSheet.create({
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1, height: 54, borderRadius: 14, backgroundColor: '#F3F7F9',
    textAlign: 'center', fontFamily: Fonts.bold, fontSize: 28, color: '#0B3D5C', paddingHorizontal: 16,
  },
  unit: { fontFamily: Fonts.medium, fontSize: 18, color: '#5C6F7A' },
  hint: { fontFamily: Fonts.regular, fontSize: 13, color: '#9DAAB2', marginTop: 10 },
});

// ─── Schedule modal ───────────────────────────────────────────────────────────

const STEP = 15;

function toHM(totalMin: number) { return { h: Math.floor(totalMin / 60) % 24, m: totalMin % 60 }; }
function fmtHM(totalMin: number) { const { h, m } = toHM(totalMin); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }

function ScheduleModal({ visible, wakeH, wakeM, sleepH, sleepM, onClose, onSave }: {
  visible: boolean;
  wakeH: number; wakeM: number; sleepH: number; sleepM: number;
  onClose: () => void;
  onSave: (wakeH: number, wakeM: number, sleepH: number, sleepM: number) => void;
}) {
  const [wakeMin, setWakeMin]   = useState(wakeH * 60 + wakeM);
  const [sleepMin, setSleepMin] = useState(sleepH * 60 + sleepM);

  useEffect(() => {
    if (visible) {
      setWakeMin(wakeH * 60 + wakeM);
      setSleepMin(sleepH * 60 + sleepM);
    }
  }, [visible, wakeH, wakeM, sleepH, sleepM]);

  const incWake  = () => setWakeMin(v => Math.min(sleepMin - STEP, v + STEP));
  const decWake  = () => setWakeMin(v => Math.max(0, v - STEP));
  const incSleep = () => setSleepMin(v => Math.min(24 * 60 - STEP, v + STEP));
  const decSleep = () => setSleepMin(v => Math.max(wakeMin + STEP, v - STEP));

  const activeH = ((sleepMin - wakeMin) / 60).toFixed(1);

  function handleSave() {
    const wk = toHM(wakeMin);
    const sl = toHM(sleepMin);
    onSave(wk.h, wk.m, sl.h, sl.m);
  }

  return (
    <SettingsModal visible={visible} title="Horaires actifs" onClose={onClose}>
      <View style={schedStyles.cards}>
        {/* Wake */}
        <View style={schedStyles.card}>
          <View style={schedStyles.cardLabel}>
            <SunIcon /><Text style={schedStyles.cardLabelText}>Réveil</Text>
          </View>
          <View style={schedStyles.timeRow}>
            <TouchableOpacity onPress={decWake} style={schedStyles.btn} activeOpacity={0.7}>
              <Text style={schedStyles.btnTxt}>−</Text>
            </TouchableOpacity>
            <Text style={schedStyles.timeVal}>{fmtHM(wakeMin)}</Text>
            <TouchableOpacity onPress={incWake} style={schedStyles.btn} activeOpacity={0.7}>
              <Text style={schedStyles.btnTxt}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Sleep */}
        <View style={schedStyles.card}>
          <View style={schedStyles.cardLabel}>
            <MoonIcon /><Text style={schedStyles.cardLabelText}>Coucher</Text>
          </View>
          <View style={schedStyles.timeRow}>
            <TouchableOpacity onPress={decSleep} style={schedStyles.btn} activeOpacity={0.7}>
              <Text style={schedStyles.btnTxt}>−</Text>
            </TouchableOpacity>
            <Text style={schedStyles.timeVal}>{fmtHM(sleepMin)}</Text>
            <TouchableOpacity onPress={incSleep} style={schedStyles.btn} activeOpacity={0.7}>
              <Text style={schedStyles.btnTxt}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <Text style={schedStyles.summary}>
        Fenêtre active de <Text style={schedStyles.summaryBold}>{fmtHM(wakeMin)}</Text> à <Text style={schedStyles.summaryBold}>{fmtHM(sleepMin)}</Text> · <Text style={schedStyles.summaryBold}>{activeH} h</Text>
      </Text>
      <View style={modalStyles.btnRow}>
        <TouchableOpacity onPress={onClose} style={modalStyles.cancel} activeOpacity={0.7}>
          <Text style={modalStyles.cancelText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSave} style={modalStyles.save} activeOpacity={0.85}>
          <Text style={modalStyles.saveText}>Enregistrer</Text>
        </TouchableOpacity>
      </View>
    </SettingsModal>
  );
}

const schedStyles = StyleSheet.create({
  cards: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1, backgroundColor: '#F3F7F9', borderRadius: 16, padding: 14,
  },
  cardLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  cardLabelText: { fontFamily: Fonts.semiBold, fontSize: 12.5, color: '#5C6F7A' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0B3D5C', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 2,
  },
  btnTxt: { fontSize: 20, color: '#0B3D5C', lineHeight: 24 },
  timeVal: { fontFamily: Fonts.bold, fontSize: 18, color: '#0C1C26' },
  summary: { fontFamily: Fonts.regular, fontSize: 13, color: '#9DAAB2', textAlign: 'center', marginTop: 14 },
  summaryBold: { fontFamily: Fonts.semiBold, color: '#0C1C26' },
});

// ─── Interval modal ───────────────────────────────────────────────────────────

const INTERVAL_OPTIONS = [
  { v: 60,  l: 'Toutes les 1 h',     sub: 'le plus régulier' },
  { v: 90,  l: 'Toutes les 1 h 30',  sub: 'équilibré' },
  { v: 120, l: 'Toutes les 2 h',     sub: 'discret' },
];

function IntervalModal({ visible, current, onClose, onSave }: { visible: boolean; current: number; onClose: () => void; onSave: (v: number) => void }) {
  const [selected, setSelected] = useState(current);
  useEffect(() => { if (visible) setSelected(current); }, [visible, current]);

  return (
    <SettingsModal visible={visible} title="Fréquence des rappels" onClose={onClose}>
      <View style={intStyles.options}>
        {INTERVAL_OPTIONS.map(opt => {
          const active = selected === opt.v;
          return (
            <TouchableOpacity
              key={opt.v}
              onPress={() => setSelected(opt.v)}
              style={[intStyles.option, active && intStyles.optionActive]}
              activeOpacity={0.75}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
            >
              <Text style={[intStyles.optLabel, active && intStyles.optLabelActive]}>{opt.l}</Text>
              <Text style={[intStyles.optSub, active && intStyles.optSubActive]}>{opt.sub}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={modalStyles.btnRow}>
        <TouchableOpacity onPress={onClose} style={modalStyles.cancel} activeOpacity={0.7}>
          <Text style={modalStyles.cancelText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onSave(selected)} style={modalStyles.save} activeOpacity={0.85}>
          <Text style={modalStyles.saveText}>Enregistrer</Text>
        </TouchableOpacity>
      </View>
    </SettingsModal>
  );
}

const intStyles = StyleSheet.create({
  options: { gap: 8 },
  option: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderRadius: 14,
    backgroundColor: '#F3F7F9',
    borderWidth: 1.5, borderColor: 'transparent',
  },
  optionActive: { backgroundColor: '#E3EFF2', borderColor: '#0B3D5C' },
  optLabel: { fontFamily: Fonts.semiBold, fontSize: 15, color: '#5C6F7A' },
  optLabelActive: { color: '#0C1C26' },
  optSub: { fontFamily: Fonts.regular, fontSize: 13, color: '#9DAAB2' },
  optSubActive: { color: '#0B3D5C' },
});

// ─── RevenueCat subscription management ──────────────────────────────────────

async function openSubscriptionManagement() {
  try {
    if (Platform.OS === 'ios') {
      await Linking.openURL('itms-apps://apps.apple.com/account/subscriptions');
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = Purchases as any;
      if (typeof p.showManageSubscriptions === 'function') {
        await p.showManageSubscriptions();
      } else {
        await Linking.openURL('https://play.google.com/store/account/subscriptions');
      }
    }
  } catch {
    Alert.alert('Impossible d\'ouvrir', 'Accède à tes abonnements depuis les Réglages de ton téléphone.');
  }
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dbState = useDatabase();
  const { isPremium } = useEntitlement();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [weatherTemp, setWeatherTemp] = useState<number | null>(null);
  const [weightModal, setWeightModal]     = useState(false);
  const [scheduleModal, setScheduleModal] = useState(false);
  const [intervalModal, setIntervalModal] = useState(false);
  const [blockerGranted, setBlockerGranted] = useState(false);

  const load = useCallback(async () => {
    if (dbState !== 'ready') return;
    const s = await getAllSettings();
    setSettings(s);
    try {
      const { getCurrentTemperature } = await import('@/services/weather');
      const t = await getCurrentTemperature();
      setWeatherTemp(t);
    } catch {}
    const { allGranted } = await getBlockerPermissionStatus();
    setBlockerGranted(allGranted);
  }, [dbState]);

  useEffect(() => { void load(); }, [load]);

  async function toggleNotifications(val: boolean) {
    if (val) {
      const ask = await canAskAgain();
      if (!ask) { await Linking.openSettings(); return; }
      const granted = await requestPermissions();
      if (!granted) return;
    }
    await setSetting('notifications_enabled', val);
    if (val) await scheduleReminders();
    else await cancelAllReminders();
    setSettings(s => s ? { ...s, notifications_enabled: val } : s);
  }

  async function handleSaveWeight(kg: number) {
    await setSetting('weight_kg', kg);
    setSettings(s => s ? { ...s, weight_kg: kg } : s);
    setWeightModal(false);
  }

  async function handleSaveSchedule(wH: number, wM: number, sH: number, sM: number) {
    await Promise.all([
      setSetting('wake_hour', wH),
      setSetting('wake_minute', wM),
      setSetting('sleep_hour', sH),
      setSetting('sleep_minute', sM),
    ]);
    if (settings?.notifications_enabled) await scheduleReminders();
    setSettings(s => s ? { ...s, wake_hour: wH, wake_minute: wM, sleep_hour: sH, sleep_minute: sM } : s);
    setScheduleModal(false);
  }

  async function handleSaveInterval(val: number) {
    await setSetting('interval_min', val);
    if (settings?.notifications_enabled) await scheduleReminders();
    setSettings(s => s ? { ...s, interval_min: val } : s);
    setIntervalModal(false);
  }

  async function handleRestorePurchases() {
    const ok = await restorePurchases();
    Alert.alert(ok ? 'Achats restaurés' : 'Aucun achat trouvé', ok ? 'Ton abonnement est actif.' : 'Aucun abonnement actif à restaurer.');
  }

  async function handleBlockerPermission() {
    if (Platform.OS === 'ios') {
      const granted = await requestBlockerPermissions();
      setBlockerGranted(granted);
      if (!granted) {
        Alert.alert(
          'Accès refusé',
          'Pour l\'activer, va dans Réglages → Temps d\'écran → WaterLokk.',
          [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
          ],
        );
      }
    } else {
      Alert.alert(
        'Autorisations Android',
        'Deux autorisations sont requises pour le verrou des apps.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Overlay', onPress: () => openBlockerOverlaySettings() },
          { text: 'Utilisation', onPress: () => openBlockerUsageStatsSettings() },
        ],
      );
    }
  }

  function handleDeleteAllData() {
    Alert.alert(
      'Supprimer toutes les données',
      'Tout l\'historique de consommation sera effacé définitivement. Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteAllEntries();
            Alert.alert('Données supprimées', 'Ton historique a été effacé.');
          },
        },
      ],
    );
  }

  if (!settings) return <View style={styles.container} />;

  const goal = calculerObjectifQuotidien(settings.weight_kg);
  const goalStr = goal.toLocaleString('fr-FR').replace(/ /g, ' ');
  const scheduleStr = `${String(settings.wake_hour).padStart(2, '0')}:${String(settings.wake_minute ?? 0).padStart(2, '0')} – ${String(settings.sleep_hour).padStart(2, '0')}:${String(settings.sleep_minute ?? 0).padStart(2, '0')}`;
  const intervalLabel = settings.interval_min === 60 ? '1 h' : settings.interval_min === 90 ? '1 h 30' : '2 h';
  const tempLabel = weatherTemp !== null ? `${Math.round(weatherTemp)}°C` : null;
  const planLabel = isPremium ? 'Premium · 1,99 €/mois' : 'Essai gratuit · 1,99 €/mois';

  return (
    <View style={styles.container}>
      <WeightModal
        visible={weightModal}
        weight={settings.weight_kg}
        onClose={() => setWeightModal(false)}
        onSave={handleSaveWeight}
      />
      <ScheduleModal
        visible={scheduleModal}
        wakeH={settings.wake_hour}
        wakeM={settings.wake_minute ?? 0}
        sleepH={settings.sleep_hour}
        sleepM={settings.sleep_minute ?? 0}
        onClose={() => setScheduleModal(false)}
        onSave={handleSaveSchedule}
      />
      <IntervalModal
        visible={intervalModal}
        current={settings.interval_min}
        onClose={() => setIntervalModal(false)}
        onSave={handleSaveInterval}
      />

      <View style={styles.safeArea}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16 }]} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Réglages</Text>

          <Section title="HYDRATATION" />
          <View style={styles.group}>
            <Row
              label="Objectif quotidien"
              right={<Text style={styles.rowValue}>{goalStr} ml</Text>}
              onPress={() => setWeightModal(true)}
            />
            <View style={styles.divider} />
            <Row
              label="Horaires actifs"
              right={<Text style={styles.rowValue}>{scheduleStr}</Text>}
              onPress={() => setScheduleModal(true)}
            />
            <View style={styles.divider} />
            <Row
              label="Intervalle de rappel"
              right={<Text style={styles.rowValue}>{intervalLabel}</Text>}
              onPress={() => setIntervalModal(true)}
            />
          </View>

          <Section title="RAPPELS" />
          <View style={styles.group}>
            <Row
              label="Notifications"
              right={<AnimatedToggle value={settings.notifications_enabled} onChange={toggleNotifications} />}
            />
          </View>

          <Section title="VERROU DES APPS" />
          <View style={styles.group}>
            <Row
              label={Platform.OS === 'ios' ? 'Temps d\'écran' : 'Blocage des apps'}
              sublabel={blockerGranted ? 'Autorisé' : 'Non autorisé — le verrou ne fonctionnera pas'}
              right={
                blockerGranted
                  ? <Text style={styles.rowValueGreen}>Actif</Text>
                  : <Text style={styles.rowDanger}>Configurer</Text>
              }
              onPress={blockerGranted ? undefined : handleBlockerPermission}
            />
          </View>

          <Section title="MÉTÉO & LOCALISATION" />
          <View style={styles.group}>
            <Row
              label="Accès à la position"
              right={<AnimatedToggle value={true} onChange={() => Linking.openSettings()} />}
            />
            {tempLabel && (
              <>
                <View style={styles.divider} />
                <Row label="Météo actuelle" right={<Text style={styles.rowValue}>{tempLabel}</Text>} />
              </>
            )}
          </View>

          <Section title="ABONNEMENT" />
          <View style={styles.group}>
            <Row label="Plan" right={<Text style={styles.rowValue}>{planLabel}</Text>} />
            <View style={styles.divider} />
            <Row label="Gérer l'abonnement" onPress={openSubscriptionManagement} />
          </View>

          <Section title="DONNÉES" />
          <View style={styles.group}>
            <Row
              label="Supprimer l'historique"
              right={<Text style={styles.rowDanger}>Effacer</Text>}
              onPress={handleDeleteAllData}
            />
          </View>

          <TouchableOpacity
            style={styles.onboardingBtn}
            onPress={() => router.push('/onboarding/welcome')}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.onboardingBtnText}>Revoir l'onboarding</Text>
          </TouchableOpacity>

          <View style={styles.legalRow}>
            <TouchableOpacity onPress={() => Linking.openURL('https://waterlokk.app/privacy')} accessibilityRole="link">
              <Text style={styles.legalLink}>Confidentialité</Text>
            </TouchableOpacity>
            <Text style={styles.legalDot}>·</Text>
            <TouchableOpacity onPress={() => Linking.openURL('https://waterlokk.app/terms')} accessibilityRole="link">
              <Text style={styles.legalLink}>CGU</Text>
            </TouchableOpacity>
            <Text style={styles.legalDot}>·</Text>
            <TouchableOpacity onPress={handleRestorePurchases} accessibilityRole="button">
              <Text style={styles.legalLink}>Restaurer</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.version}>WaterLokk v1.0.0</Text>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingBottom: 100, gap: 4 },
  title: { fontFamily: Fonts.bold, fontSize: 26, letterSpacing: -0.5, color: '#0C1C26', marginBottom: 16 },
  sectionHeader: {
    fontFamily: Fonts.bold, fontSize: 12, letterSpacing: 1,
    color: '#9DAAB2', marginTop: 16, marginBottom: 6, paddingHorizontal: 4,
  },
  group: {
    backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden',
    shadowColor: '#0B3D5C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 14, elevation: 3,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingVertical: 14, minHeight: 54,
  },
  rowLeft: { flex: 1, marginRight: 12 },
  rowLabel: { fontFamily: Fonts.medium, fontSize: 15.5, color: '#0C1C26' },
  rowSub: { fontFamily: Fonts.regular, fontSize: 13, color: '#9DAAB2', marginTop: 2 },
  rowValue: { fontFamily: Fonts.medium, fontSize: 14.5, color: '#5C6F7A' },
  rowDanger: { fontFamily: Fonts.semiBold, fontSize: 14.5, color: '#C0392B' },
  rowValueGreen: { fontFamily: Fonts.semiBold, fontSize: 14.5, color: '#2E7D32' },
  divider: { height: 1, backgroundColor: '#F0F4F6', marginHorizontal: 18 },
  onboardingBtn: {
    marginTop: 20, height: 52, borderRadius: 16, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4DEE3',
    shadowColor: '#0B3D5C', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  onboardingBtnText: { fontFamily: Fonts.semiBold, fontSize: 15.5, color: '#0B3D5C' },
  legalRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, alignItems: 'center', marginTop: 18 },
  legalLink: { fontFamily: Fonts.regular, fontSize: 13, color: '#9DAAB2', textDecorationLine: 'underline' },
  legalDot: { color: '#C2CDD3', fontSize: 13 },
  version: { fontFamily: Fonts.regular, fontSize: 13, color: '#C2CDD3', textAlign: 'center', marginTop: 6 },
});
