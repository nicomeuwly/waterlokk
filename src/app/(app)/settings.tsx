import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking,
  Platform, Modal, TextInput, KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useDerivedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
} from 'react-native-reanimated';
import { ChevronRight, Sun, Moon, Minus, Plus } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import Purchases from 'react-native-purchases';
import * as Location from 'expo-location';
import { PressableScale } from '@/components/ui/PressableScale';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { setSetting, getAllSettings } from '@/data/settings';
import { deleteAllEntries } from '@/data/entries';
import {
  getBlockerPermissionStatus,
  requestBlockerPermissions,
  openBlockerOverlaySettings,
  openBlockerUsageStatsSettings,
  pickAndConfigureBlockedApps,
  getBlockedItemsCount,
  updateBlockerSchedule,
} from '@/services/blocker';
import { scheduleReminders, cancelAllReminders, canAskAgain, requestPermissions } from '@/services/notifications';
import { restorePurchases } from '@/services/purchases';
import { useEntitlement } from '@/hooks/useEntitlement';
import { useDatabase } from '@/providers/DatabaseProvider';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { useLocale } from '@/providers/LocaleProvider';
import type { TranslationKey } from '@/core/i18n';
import { estCoucheTardif } from '@/core/schedule';
import { setReminderFired } from '@/stores/reminderStore';
import { selectionTick } from '@/lib/haptics';
import { DEV_MODE } from '@/lib/devMode';
import { Colors, Fonts, Motion, Radius, Shadow, TabBarHeight } from '@/theme';
import type { Settings } from '@/core/types';

// ─── Status-bar fade ─────────────────────────────────────────────────────────
// The only scrollable screen: content fades out under the status bar instead
// of colliding with it, the way native iOS scroll views read.

function TopFade({ height }: { height: number }) {
  return (
    <View style={[fadeStyles.wrap, { height }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Colors.background} stopOpacity="1" />
            <Stop offset="0.5" stopColor={Colors.background} stopOpacity="0.92" />
            <Stop offset="1" stopColor={Colors.background} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#topFade)" />
      </Svg>
    </View>
  );
}

const fadeStyles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
});

// ─── Toggle ──────────────────────────────────────────────────────────────────

function AnimatedToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const progress = useDerivedValue(() => withSpring(value ? 1 : 0, Motion.spring.gentle));

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], ['#D4DEE3', Colors.primaryDark]),
  }));
  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: 2 + progress.value * 20 }],
  }));

  return (
    <TouchableOpacity
      onPress={() => {
        selectionTick();
        onChange(!value);
      }}
      activeOpacity={0.85}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={toggleStyles.wrapper}
    >
      <Animated.View style={[toggleStyles.track, trackStyle]}>
        <Animated.View style={[toggleStyles.knob, knobStyle]} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const toggleStyles = StyleSheet.create({
  wrapper: { padding: 2 },
  track: { width: 50, height: 30, borderRadius: 15, justifyContent: 'center' },
  knob: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.white,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 3, elevation: 3,
  },
});

// ─── Section & Row ───────────────────────────────────────────────────────────

function Section({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function Row({ label, sublabel, right, onPress }: { label: string; sublabel?: string; right?: React.ReactNode; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.6 : 1} style={styles.row} accessibilityRole={onPress ? 'button' : 'none'}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowLabel}>{label}</Text>
        {sublabel !== undefined && <Text style={styles.rowSub}>{sublabel}</Text>}
      </View>
      {right ?? (onPress && <ChevronRight size={17} color="#C2CDD3" strokeWidth={2.4} />)}
    </TouchableOpacity>
  );
}

// ─── Modal base ──────────────────────────────────────────────────────────────

function ModalButtons({ onCancel, onSave }: { onCancel: () => void; onSave: () => void }) {
  const { t } = useLocale();
  return (
    <View style={modalStyles.btnRow}>
      <PressableScale onPress={onCancel} style={modalStyles.cancel} accessibilityRole="button">
        <Text style={modalStyles.cancelText}>{t('common.cancel')}</Text>
      </PressableScale>
      <PressableScale onPress={onSave} style={modalStyles.save} haptic accessibilityRole="button">
        <Text style={modalStyles.saveText}>{t('common.save')}</Text>
      </PressableScale>
    </View>
  );
}

function SettingsModal({ title, onClose, children, avoidKeyboard }: { title: string; onClose: () => void; children: React.ReactNode; avoidKeyboard?: boolean }) {
  const Wrapper = avoidKeyboard ? KeyboardAvoidingView : View;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Wrapper
        behavior={avoidKeyboard && Platform.OS === 'ios' ? 'padding' : undefined}
        style={modalStyles.backdrop}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={modalStyles.card}>
          <Text style={modalStyles.title}>{title}</Text>
          {children}
        </View>
      </Wrapper>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '88%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xxl,
    borderCurve: 'continuous',
    padding: 24,
    ...Shadow.heavy,
  },
  title: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.textPrimary, marginBottom: 20 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancel: { flex: 1, height: 46, borderRadius: Radius.sm, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.textSecondary },
  save: { flex: 1, height: 46, borderRadius: Radius.sm, backgroundColor: Colors.primaryDark, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.white },
});

// ─── Weight modal ─────────────────────────────────────────────────────────────

function WeightModal({ weight, onClose, onSave }: { weight: number; onClose: () => void; onSave: (w: number) => void }) {
  const { t } = useLocale();
  const [val, setVal] = useState(String(weight));

  function handleSave() {
    const n = parseInt(val, 10);
    if (!isNaN(n) && n >= 30 && n <= 250) onSave(n);
    else Alert.alert('Valeur invalide', 'Entre un poids entre 30 et 250 kg.');
  }

  return (
    <SettingsModal title={t('settings.weightModalTitle')} onClose={onClose} avoidKeyboard>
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
      <Text style={weightStyles.hint}>{t('weight.hint')}</Text>
      <ModalButtons onCancel={onClose} onSave={handleSave} />
    </SettingsModal>
  );
}

const weightStyles = StyleSheet.create({
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1, height: 54, borderRadius: Radius.sm, backgroundColor: Colors.background,
    textAlign: 'center', fontFamily: Fonts.bold, fontSize: 28, color: Colors.primaryDark, paddingHorizontal: 16,
  },
  unit: { fontFamily: Fonts.medium, fontSize: 18, color: Colors.textSecondary },
  hint: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textTertiary, marginTop: 10 },
});

// ─── Schedule modal ───────────────────────────────────────────────────────────

const STEP = 15;

function toHM(totalMin: number) { return { h: Math.floor(totalMin / 60) % 24, m: totalMin % 60 }; }
function fmtHM(totalMin: number) { const { h, m } = toHM(totalMin); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }

function StepperButton({ onPress, icon }: { onPress: () => void; icon: React.ReactNode }) {
  return (
    <PressableScale onPress={onPress} scaleTo={0.9} style={schedStyles.btn} accessibilityRole="button">
      {icon}
    </PressableScale>
  );
}

function ScheduleModal({ wakeH, wakeM, sleepH, sleepM, onClose, onSave }: {
  wakeH: number; wakeM: number; sleepH: number; sleepM: number;
  onClose: () => void;
  onSave: (wakeH: number, wakeM: number, sleepH: number, sleepM: number) => void;
}) {
  const { t, formatDecimal } = useLocale();
  const [wakeMin, setWakeMin] = useState(wakeH * 60 + wakeM);
  const [sleepMin, setSleepMin] = useState(sleepH * 60 + sleepM);

  const incWake = () => setWakeMin(v => Math.min(sleepMin - STEP, v + STEP));
  const decWake = () => setWakeMin(v => Math.max(0, v - STEP));
  const incSleep = () => setSleepMin(v => Math.min(24 * 60 - STEP, v + STEP));
  const decSleep = () => setSleepMin(v => Math.max(wakeMin + STEP, v - STEP));

  const activeH = formatDecimal((sleepMin - wakeMin) / 60);
  // The window can't cross midnight (the steppers keep sleep > wake), so a
  // late sleep time silently means "no reminders after midnight". Saying it
  // out loud beats letting a night owl think the app is broken.
  const lateSleeper = estCoucheTardif(sleepMin);

  function handleSave() {
    const wk = toHM(wakeMin);
    const sl = toHM(sleepMin);
    onSave(wk.h, wk.m, sl.h, sl.m);
  }

  return (
    <SettingsModal title={t('settings.scheduleModalTitle')} onClose={onClose}>
      <View style={schedStyles.cards}>
        {/* Wake */}
        <View style={schedStyles.card}>
          <View style={schedStyles.cardLabel}>
            <Sun size={15} color={Colors.accent} strokeWidth={2.4} />
            <Text style={schedStyles.cardLabelText}>{t('schedule.wake')}</Text>
          </View>
          <View style={schedStyles.timeRow}>
            <StepperButton onPress={decWake} icon={<Minus size={16} color={Colors.primaryDark} strokeWidth={2.6} />} />
            <Text style={schedStyles.timeVal}>{fmtHM(wakeMin)}</Text>
            <StepperButton onPress={incWake} icon={<Plus size={16} color={Colors.primaryDark} strokeWidth={2.6} />} />
          </View>
        </View>
        {/* Sleep */}
        <View style={schedStyles.card}>
          <View style={schedStyles.cardLabel}>
            <Moon size={15} color={Colors.primaryDark} strokeWidth={2.4} />
            <Text style={schedStyles.cardLabelText}>{t('schedule.sleep')}</Text>
          </View>
          <View style={schedStyles.timeRow}>
            <StepperButton onPress={decSleep} icon={<Minus size={16} color={Colors.primaryDark} strokeWidth={2.6} />} />
            <Text style={schedStyles.timeVal}>{fmtHM(sleepMin)}</Text>
            <StepperButton onPress={incSleep} icon={<Plus size={16} color={Colors.primaryDark} strokeWidth={2.6} />} />
          </View>
        </View>
      </View>
      <Text style={schedStyles.summary}>
        {t('settings.scheduleSummary', {
          start: fmtHM(wakeMin),
          end: fmtHM(sleepMin),
          hours: activeH,
        })}
      </Text>
      {lateSleeper && (
        <Text style={schedStyles.note}>
          {t('schedule.midnightNote')}
        </Text>
      )}
      <ModalButtons onCancel={onClose} onSave={handleSave} />
    </SettingsModal>
  );
}

const schedStyles = StyleSheet.create({
  cards: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1, backgroundColor: Colors.background, borderRadius: Radius.md, borderCurve: 'continuous', padding: 14,
  },
  cardLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  cardLabelText: { fontFamily: Fonts.semiBold, fontSize: 12.5, color: Colors.textSecondary },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
    ...Shadow.light,
  },
  timeVal: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.textPrimary },
  summary: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textTertiary, textAlign: 'center', marginTop: 14 },
  summaryBold: { fontFamily: Fonts.semiBold, color: Colors.textPrimary },
  note: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    lineHeight: 17,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 8,
  },
});

// ─── Interval modal ───────────────────────────────────────────────────────────

const INTERVAL_OPTIONS = [
  { v: 60, labelKey: 'interval.every1h', subKey: 'interval.mostRegular' },
  { v: 90, labelKey: 'interval.every1h30', subKey: 'interval.balanced' },
  { v: 120, labelKey: 'interval.every2h', subKey: 'interval.discreet' },
] as const satisfies readonly { v: number; labelKey: TranslationKey; subKey: TranslationKey }[];

function IntervalModal({ current, onClose, onSave }: { current: number; onClose: () => void; onSave: (v: number) => void }) {
  const { t } = useLocale();
  const [selected, setSelected] = useState(current);

  return (
    <SettingsModal title={t('settings.intervalModalTitle')} onClose={onClose}>
      <View style={intStyles.options}>
        {INTERVAL_OPTIONS.map(opt => {
          const active = selected === opt.v;
          return (
            <PressableScale
              key={opt.v}
              onPress={() => {
                selectionTick();
                setSelected(opt.v);
              }}
              scaleTo={0.98}
              style={[intStyles.option, active && intStyles.optionActive]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
            >
              <Text style={[intStyles.optLabel, active && intStyles.optLabelActive]}>{t(opt.labelKey)}</Text>
              <Text style={[intStyles.optSub, active && intStyles.optSubActive]}>{t(opt.subKey)}</Text>
            </PressableScale>
          );
        })}
      </View>
      <ModalButtons onCancel={onClose} onSave={() => onSave(selected)} />
    </SettingsModal>
  );
}

const intStyles = StyleSheet.create({
  options: { gap: 8 },
  option: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderRadius: Radius.sm, borderCurve: 'continuous',
    backgroundColor: Colors.background,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  optionActive: { backgroundColor: '#E3EFF2', borderColor: Colors.primaryDark },
  optLabel: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.textSecondary },
  optLabelActive: { color: Colors.textPrimary },
  optSub: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textTertiary },
  optSubActive: { color: Colors.primaryDark },
});

// ─── RevenueCat subscription management ──────────────────────────────────────

// Called from a Row handler; `t` is passed in because this helper sits
// outside the component (it has no hook access of its own).
async function openSubscriptionManagement(tr: (k: TranslationKey) => string) {
  try {
    if (Platform.OS === 'ios') {
      await Linking.openURL('itms-apps://apps.apple.com/account/subscriptions');
    } else {
      const p = Purchases as unknown as { showManageSubscriptions?: () => Promise<void> };
      if (typeof p.showManageSubscriptions === 'function') {
        await p.showManageSubscriptions();
      } else {
        await Linking.openURL('https://play.google.com/store/account/subscriptions');
      }
    }
  } catch {
    Alert.alert(tr('settings.openFailedTitle'), tr('settings.openFailedBody'));
  }
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dbState = useDatabase();
  const { isPremium } = useEntitlement();
  const { t, formatMl } = useLocale();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [weatherTemp, setWeatherTemp] = useState<number | null>(null);
  const [weightModal, setWeightModal] = useState(false);
  const [scheduleModal, setScheduleModal] = useState(false);
  const [intervalModal, setIntervalModal] = useState(false);
  const [blockerGranted, setBlockerGranted] = useState(false);
  const [blockedCount, setBlockedCount] = useState(0);
  const [locationGranted, setLocationGranted] = useState(false);

  const load = useCallback(async () => {
    if (dbState !== 'ready') return;
    const s = await getAllSettings();
    setSettings(s);
    const { status } = await Location.getForegroundPermissionsAsync();
    setLocationGranted(status === 'granted');
    try {
      const { getCurrentTemperature } = await import('@/services/weather');
      const t = await getCurrentTemperature();
      setWeatherTemp(t);
    } catch {}
    const { allGranted } = await getBlockerPermissionStatus();
    setBlockerGranted(allGranted);
    setBlockedCount(getBlockedItemsCount());
  }, [dbState]);

  // Async data load: every setState happens after an await (post-paint), the
  // sync-setState rule just can't see through the async boundary.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  // The ritual (reminders + lock) is premium: enabling either from here sends
  // free users to the paywall instead. DEV_MODE bypasses for testing.
  const ritualLocked = !isPremium && !DEV_MODE;

  function openPaywall() {
    router.push({ pathname: '/onboarding/paywall', params: { source: 'app' } });
  }

  async function toggleNotifications(val: boolean) {
    if (val && ritualLocked) {
      openPaywall();
      return;
    }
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
    // Keep the native block window aligned with the reminder window.
    await updateBlockerSchedule(wH, Math.min(24, sH + (sM > 0 ? 1 : 0)));
    setSettings(s => s ? { ...s, wake_hour: wH, wake_minute: wM, sleep_hour: sH, sleep_minute: sM } : s);
    setScheduleModal(false);
  }

  async function handlePickBlockedApps() {
    if (ritualLocked) {
      openPaywall();
      return;
    }
    const wake = settings?.wake_hour ?? 8;
    const sleep = Math.min(24, (settings?.sleep_hour ?? 22) + ((settings?.sleep_minute ?? 0) > 0 ? 1 : 0));
    await pickAndConfigureBlockedApps(wake, sleep);
    setBlockedCount(getBlockedItemsCount());
  }

  async function handleSaveInterval(val: number) {
    await setSetting('interval_min', val);
    if (settings?.notifications_enabled) await scheduleReminders();
    setSettings(s => s ? { ...s, interval_min: val } : s);
    setIntervalModal(false);
  }

  // The weather service only ever reads the permission (it used to request it
  // and popped the system dialog over the unlock ritual), so this row is the
  // one place that asks.
  async function handleRequestLocation() {
    const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    const granted = status === 'granted';
    setLocationGranted(granted);
    if (granted) {
      const { clearWeatherCache, getCurrentTemperature } = await import('@/services/weather');
      clearWeatherCache();
      setWeatherTemp(await getCurrentTemperature());
    } else if (!canAskAgain) {
      await Linking.openSettings();
    }
  }

  async function handleRestorePurchases() {
    const ok = await restorePurchases();
    Alert.alert(
      ok ? t('settings.restoredTitle') : t('settings.noPurchaseTitle'),
      ok ? t('settings.restoredBody') : t('settings.noPurchaseBody'),
    );
  }

  async function handleBlockerPermission() {
    if (Platform.OS === 'ios') {
      const granted = await requestBlockerPermissions();
      setBlockerGranted(granted);
      if (!granted) {
        Alert.alert(
          t('settings.blockerDeniedTitle'),
          t('settings.blockerDeniedBody'),
          [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('settings.openSettings'), onPress: () => Linking.openSettings() },
          ],
        );
      }
    } else {
      Alert.alert(
        'Autorisations Android',
        'Deux autorisations sont requises pour le verrou des apps.',
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: 'Overlay', onPress: () => openBlockerOverlaySettings() },
          { text: 'Utilisation', onPress: () => openBlockerUsageStatsSettings() },
        ],
      );
    }
  }

  function handleDeleteAllData() {
    Alert.alert(
      t('settings.deleteConfirmTitle'),
      t('settings.deleteConfirmBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.delete'),
          style: 'destructive',
          onPress: async () => {
            await deleteAllEntries();
            // Home and history read their totals on focus, so they pick the
            // empty database up on the way back — but the reminder-fired flag
            // is module state that would otherwise survive the wipe and still
            // offer an unlock for a dose that no longer exists.
            setReminderFired(false);
            Alert.alert(t('settings.deletedTitle'), t('settings.deletedBody'));
          },
        },
      ],
    );
  }

  if (!settings) return <View style={styles.container} />;

  const goal = calculerObjectifQuotidien(settings.weight_kg);
  const goalStr = formatMl(goal);
  const scheduleStr = `${String(settings.wake_hour).padStart(2, '0')}:${String(settings.wake_minute ?? 0).padStart(2, '0')} – ${String(settings.sleep_hour).padStart(2, '0')}:${String(settings.sleep_minute ?? 0).padStart(2, '0')}`;
  const intervalLabel = settings.interval_min === 60 ? '1 h' : settings.interval_min === 90 ? '1 h 30' : '2 h';
  const tempLabel = weatherTemp !== null ? `${Math.round(weatherTemp)}°C` : null;
  const planLabel = isPremium ? t('settings.planPremium') : t('settings.planFree');

  return (
    <View style={styles.container}>
      {weightModal && (
        <WeightModal
          weight={settings.weight_kg}
          onClose={() => setWeightModal(false)}
          onSave={handleSaveWeight}
        />
      )}
      {scheduleModal && (
        <ScheduleModal
          wakeH={settings.wake_hour}
          wakeM={settings.wake_minute ?? 0}
          sleepH={settings.sleep_hour}
          sleepM={settings.sleep_minute ?? 0}
          onClose={() => setScheduleModal(false)}
          onSave={handleSaveSchedule}
        />
      )}
      {intervalModal && (
        <IntervalModal
          current={settings.interval_min}
          onClose={() => setIntervalModal(false)}
          onSave={handleSaveInterval}
        />
      )}

      <View style={styles.safeArea}>
        <TopFade height={insets.top + 28} />
        <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + TabBarHeight + 24 }]} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ScreenHeader title={t('settings.title')} />
          </View>

          <Section title={t('settings.sectionHydration')} />
          <View style={styles.group}>
            <Row
              label={t('settings.dailyGoal')}
              right={<Text style={styles.rowValue}>{goalStr} ml</Text>}
              onPress={() => setWeightModal(true)}
            />
            <View style={styles.divider} />
            <Row
              label={t('settings.activeHours')}
              right={<Text style={styles.rowValue}>{scheduleStr}</Text>}
              onPress={() => setScheduleModal(true)}
            />
            <View style={styles.divider} />
            <Row
              label={t('settings.reminderInterval')}
              right={<Text style={styles.rowValue}>{intervalLabel}</Text>}
              onPress={() => setIntervalModal(true)}
            />
          </View>

          <Section title={t('settings.sectionReminders')} />
          <View style={styles.group}>
            <Row
              label={t('settings.notifications')}
              right={<AnimatedToggle value={settings.notifications_enabled} onChange={toggleNotifications} />}
            />
          </View>

          <Section title={t('settings.sectionLock')} />
          <View style={styles.group}>
            <Row
              label={Platform.OS === 'ios' ? t('settings.screenTime') : t('settings.appBlocking')}
              sublabel={blockerGranted ? t('settings.permissionGranted') : t('settings.permissionNeeded')}
              right={
                <AnimatedToggle
                  value={blockerGranted}
                  onChange={() => {
                    // Once granted, the permission can only be revoked from
                    // the system settings — same pattern as location below.
                    if (blockerGranted) void Linking.openSettings();
                    else if (ritualLocked) openPaywall();
                    else void handleBlockerPermission();
                  }}
                />
              }
            />
            {Platform.OS === 'ios' && blockerGranted && (
              <>
                <View style={styles.divider} />
                <Row
                  label={t('settings.blockedApps')}
                  sublabel={blockedCount === 0 ? t('settings.noAppsSelected') : undefined}
                  right={<Text style={styles.rowValue}>{blockedCount === 0 ? t('settings.chooseApps') : String(blockedCount)}</Text>}
                  onPress={() => void handlePickBlockedApps()}
                />
              </>
            )}
          </View>

          <Section title={t('settings.sectionWeather')} />
          <View style={styles.group}>
            <Row
              label={t('settings.locationAccess')}
              sublabel={locationGranted ? undefined : t('settings.locationDenied')}
              right={
                <AnimatedToggle
                  value={locationGranted}
                  onChange={() => {
                    // Once answered, iOS only lets the user change this from
                    // the system settings — same pattern as Screen Time above.
                    if (locationGranted) void Linking.openSettings();
                    else void handleRequestLocation();
                  }}
                />
              }
            />
            {tempLabel && (
              <>
                <View style={styles.divider} />
                <Row label={t('settings.currentWeather')} right={<Text style={styles.rowValue}>{tempLabel}</Text>} />
              </>
            )}
          </View>

          <Section title={t('settings.sectionSubscription')} />
          <View style={styles.group}>
            <Row label={t('settings.plan')} right={<Text style={styles.rowValue}>{planLabel}</Text>} />
            <View style={styles.divider} />
            {isPremium ? (
              <Row label={t('settings.manageSubscription')} onPress={() => void openSubscriptionManagement(t)} />
            ) : (
              <Row
                label={t('settings.goPremium')}
                sublabel={t('settings.goPremiumSub')}
                onPress={openPaywall}
              />
            )}
          </View>

          <Section title={t('settings.sectionData')} />
          <View style={styles.group}>
            <Row
              label={t('settings.deleteHistory')}
              right={<Text style={styles.rowDanger}>{t('settings.erase')}</Text>}
              onPress={handleDeleteAllData}
            />
          </View>

          {DEV_MODE && (
            <>
              <Section title="MODE DEV" />
              <View style={styles.group}>
                <Row
                  label="Tester le unlock"
                  sublabel="Ouvre l'écran sans rappel déclenché"
                  onPress={() => router.push('/unlock')}
                />
                <View style={styles.divider} />
                <Row
                  label="Simuler un rappel déclenché"
                  sublabel="Active la carte rappel sur l'accueil"
                  onPress={() => {
                    setReminderFired(true);
                    Alert.alert('Rappel simulé', "La carte rappel est active sur l'accueil.");
                  }}
                />
                <View style={styles.divider} />
                <Row
                  label="Ouvrir le paywall"
                  sublabel="Version in-app (source=app)"
                  onPress={openPaywall}
                />
                <View style={styles.divider} />
                <Row
                  label="Revoir l'onboarding"
                  onPress={() => router.push('/onboarding/welcome')}
                />
              </View>
            </>
          )}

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
  container: { flex: 1, backgroundColor: Colors.background },
  safeArea: { flex: 1 },
  scroll: { paddingHorizontal: 22, gap: 4 },
  header: { marginBottom: 16 },
  sectionHeader: {
    fontFamily: Fonts.bold, fontSize: 12, letterSpacing: 1,
    color: Colors.textTertiary, marginTop: 16, marginBottom: 6, paddingHorizontal: 4,
  },
  group: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, borderCurve: 'continuous', overflow: 'hidden',
    ...Shadow.medium,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, paddingVertical: 14, minHeight: 54,
  },
  rowLeft: { flex: 1, marginRight: 12 },
  rowLabel: { fontFamily: Fonts.medium, fontSize: 15.5, color: Colors.textPrimary },
  rowSub: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textTertiary, marginTop: 2 },
  rowValue: { fontFamily: Fonts.medium, fontSize: 14.5, color: Colors.textSecondary },
  rowDanger: { fontFamily: Fonts.semiBold, fontSize: 14.5, color: Colors.error },
  rowValueGreen: { fontFamily: Fonts.semiBold, fontSize: 14.5, color: Colors.success },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(11,61,92,0.14)', marginHorizontal: 18 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, alignItems: 'center', marginTop: 18 },
  legalLink: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textTertiary, textDecorationLine: 'underline' },
  legalDot: { color: '#C2CDD3', fontSize: 13 },
  version: { fontFamily: Fonts.regular, fontSize: 13, color: '#C2CDD3', textAlign: 'center', marginTop: 6 },
});
