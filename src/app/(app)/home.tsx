import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, type LayoutChangeEvent } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Bell, BellOff, Plus, ChevronRight, Droplets, Sparkles } from 'lucide-react-native';
import { WaterLevel } from '@/components/WaterLevel';
import { CelebrationBubbles } from '@/components/CelebrationBubbles';
import { useDeviceRoll, MAX_TILT_FRACTION } from '@/hooks/useDeviceRoll';
import { GlassCard } from '@/components/ui/GlassCard';
import { PressableScale } from '@/components/ui/PressableScale';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { useHydration } from '@/hooks/useHydration';
import { getSetting } from '@/data/settings';
import { getWeekStats } from '@/data/entries';
import { calculerSerieEnCours } from '@/core/streak';
import { useDatabase } from '@/providers/DatabaseProvider';
import { useLocale } from '@/providers/LocaleProvider';
import { getReminderFired, subscribeReminderFired } from '@/stores/reminderStore';
import { useEntitlement } from '@/hooks/useEntitlement';
import { celebrate } from '@/lib/haptics';
import { DEV_MODE } from '@/lib/devMode';
import { Colors, Fonts, Motion, Radius, Shadow, TabBarHeight } from '@/theme';

const WINDOW = Dimensions.get('window');

// The phone is the glass: 0% keeps a visible sliver of water at the bottom
// (above the frosted tab bar the water now flows behind), 100% floods the
// screen to the very top.
const LEVEL_MIN_PCT = 13;

function PulsingDot() {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.15, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withDelay(1400, withTiming(1, { duration: 1 })),
      ),
      -1,
    );
  }, [pulse]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return <Animated.View style={[styles.reminderDot, style]} />;
}

function fmtHM(totalMin: number): string {
  const h = Math.floor(totalMin / 60) % 24;
  const m = totalMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Mirror of scheduleReminders: reminders fire at wake+interval, wake+2×interval,
// …, strictly before sleep. Anything else shown here would be a lie.
function getNextReminderStr(
  wakeH: number,
  wakeM: number,
  sleepH: number,
  sleepM: number,
  intervalMin: number,
  tomorrowAt: (time: string) => string,
): string {
  const wakeMin = wakeH * 60 + wakeM;
  const sleepMin = sleepH * 60 + sleepM;
  const firstMin = wakeMin + intervalMin;
  if (firstMin >= sleepMin) return '—'; // window too short: nothing scheduled

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let next = firstMin;
  while (next <= nowMin) next += intervalMin;
  if (next < sleepMin) return fmtHM(next);
  return tomorrowAt(fmtHM(firstMin));
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { goalMl, consumedMl, progressPct, refresh } = useHydration();
  const dbState = useDatabase();
  const { t, formatMl: fmt, formatDate } = useLocale();
  const { isPremium } = useEntitlement();
  // The ritual (reminders + lock) is premium; DEV_MODE keeps it testable
  // without a sandbox purchase.
  const ritualLocked = !isPremium && !DEV_MODE;

  const [streak, setStreak] = useState(0);
  const [todayStr] = useState(() => formatDate(new Date()));
  const [nextReminder, setNextReminder] = useState('--:--');
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [reminderFired, setReminderFiredState] = useState(getReminderFired);
  const [containerSize, setContainerSize] = useState({ w: WINDOW.width, h: WINDOW.height });

  useEffect(() => subscribeReminderFired(setReminderFiredState), []);

  // goalMl is read through a ref so it never enters loadDaily's dependency
  // list. It only feeds the streak comparison below, but as a dependency it
  // made loadDaily — and therefore the useFocusEffect callback — a new
  // identity every time refresh() updated the goal. That re-ran the focus
  // effect's cleanup, flipping `focused` false→true in a single batch, which
  // cancelled WaterLevel's wave loops without ever restarting them (`paused`
  // ends up unchanged, so its effect never re-fires).
  const goalMlRef = useRef(goalMl);
  goalMlRef.current = goalMl;

  // Reloaded on every focus so schedule changes made in settings show up
  // immediately when coming back to this tab.
  const loadDaily = useCallback(async () => {
    if (dbState !== 'ready') return;
    const [wH, wM, sH, sM, interval, notif] = await Promise.all([
      getSetting('wake_hour'),
      getSetting('wake_minute'),
      getSetting('sleep_hour'),
      getSetting('sleep_minute'),
      getSetting('interval_min'),
      getSetting('notifications_enabled'),
    ]);
    setNotifEnabled(notif);
    setNextReminder(
      getNextReminderStr(wH, wM, sH, sM ?? 0, interval, (time) => t('home.tomorrowAt', { time })),
    );

    const stats = await getWeekStats();
    setStreak(calculerSerieEnCours(stats, goalMlRef.current, new Date()));
  }, [dbState, t]);

  // Focus tracking: reload the daily data on every return to this tab, and
  // freeze the water (waves + gyro) while another tab is showing — tabs keep
  // their screens mounted, so without this the animation burns battery
  // invisibly behind Réglages/Régularité.
  const [focused, setFocused] = useState(true);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    void refresh();
    void loadDaily();
    return () => setFocused(false);
  }, [refresh, loadDaily]));

  // Water level across the whole screen.
  const displayPct = Math.min(100, LEVEL_MIN_PCT + progressPct * (1 - LEVEL_MIN_PCT / 100));

  // Mirror of WaterLevel's internal level animation (same timing curve), plus
  // the live tilt — lets the header mask track the actual waterline per frame.
  const levelSv = useSharedValue(0);
  useEffect(() => {
    levelSv.value = withTiming(displayPct / 100, {
      duration: 1100,
      easing: Easing.out(Easing.cubic),
    });
  }, [displayPct, levelSv]);
  const rollSv = useDeviceRoll(focused);

  // Header text is rendered twice: dark base + white copy clipped below the
  // waterline. Each glyph turns white exactly when the water covers it,
  // instead of a global flip that leaves half-covered text unreadable.
  const [headerBox, setHeaderBox] = useState({ top: 0, h: 56 });
  const containerH = containerSize.h;

  const whiteClipStyle = useAnimatedStyle(() => {
    const surfaceY =
      containerH * (1 - levelSv.value) + rollSv.value * containerH * MAX_TILT_FRACTION;
    const clip = Math.min(headerBox.h, Math.max(0, surfaceY - headerBox.top));
    return { top: clip };
  });
  const whiteOffsetStyle = useAnimatedStyle(() => {
    const surfaceY =
      containerH * (1 - levelSv.value) + rollSv.value * containerH * MAX_TILT_FRACTION;
    const clip = Math.min(headerBox.h, Math.max(0, surfaceY - headerBox.top));
    return { transform: [{ translateY: -clip }] };
  });

  // Status bar flips to light once the water reaches the very top of the screen.
  const statusThresholdPct =
    containerH > 0 ? (1 - insets.top / containerH) * 100 : 95;
  const submerged = displayPct >= statusThresholdPct;

  // Goal-reached celebration: ceremonial haptic, a proud pulse of the stats
  // card, and a swarm of bubbles rising through the (now full) water.
  const cardScale = useSharedValue(1);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const prevPctRef = useRef<number | null>(null);
  useEffect(() => {
    if (prevPctRef.current !== null && prevPctRef.current < 100 && progressPct >= 100) {
      void celebrate();
      setCelebrationKey((k) => k + 1);
      cardScale.value = withSequence(
        withSpring(1.06, Motion.spring.bouncy),
        withSpring(1, Motion.spring.gentle),
      );
    }
    prevPctRef.current = progressPct;
  }, [progressPct, cardScale]);
  const endCelebration = useCallback(() => setCelebrationKey(0), []);

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));

  const remaining = Math.max(0, goalMl - consumedMl);
  const over = Math.max(0, consumedMl - goalMl);
  const homeSub = over > 0
    ? t('home.over', { amount: fmt(over) })
    : t('home.remaining', { amount: fmt(remaining) });

  return (
    <View
      style={styles.container}
      onLayout={(e: LayoutChangeEvent) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        setContainerSize({ w, h });
      }}
    >
      <StatusBar style={submerged ? 'light' : 'dark'} animated />

      {/* The phone is the glass — water fills the whole screen behind the UI */}
      <View style={StyleSheet.absoluteFill}>
        <WaterLevel pct={displayPct} width={containerSize.w} height={containerSize.h} paused={!focused} />
      </View>

      {/* Goal celebration: bubbles rise through the water, behind the UI */}
      {celebrationKey > 0 && (
        <CelebrationBubbles
          key={celebrationKey}
          width={containerSize.w}
          height={containerSize.h}
          onDone={endCelebration}
        />
      )}

      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + TabBarHeight + 30 }]}>
        {/* Header row */}
        <View
          style={styles.headerRow}
          onLayout={(e: LayoutChangeEvent) => {
            const { y, height: h } = e.nativeEvent.layout;
            setHeaderBox({ top: y, h });
          }}
        >
          <View>
            <Text style={styles.title}>{t('home.title')}</Text>
            <Text style={styles.dateSub}>{todayStr}</Text>
            {/* White copy, revealed only below the waterline */}
            <Animated.View style={[styles.whiteClip, whiteClipStyle]} pointerEvents="none">
              <Animated.View style={whiteOffsetStyle}>
                <Text style={[styles.title, styles.titleWhite]}>{t('home.title')}</Text>
                <Text style={[styles.dateSub, styles.dateWhite]}>{todayStr}</Text>
              </Animated.View>
            </Animated.View>
          </View>
          <GlassCard radius={Radius.full} style={styles.streakPill}>
            <Droplets size={16} color={Colors.primaryDark} strokeWidth={2.4} />
            <Text style={styles.streakCount}>{streak}</Text>
            <Text style={styles.streakLabel}>{streak === 1 ? t('common.day') : t('common.days')}</Text>
          </GlassCard>
        </View>

        {/* Center stats — frosted card floating on the water */}
        <View style={styles.centerZone}>
          <Animated.View style={cardStyle}>
            {/* Denser fill than the default glass: this card ends up fully
                submerged once the goal is reached, and the standard
                translucency let the dark water wash out "/ 2 500 ml" and the
                sub-label. */}
            <GlassCard radius={Radius.xl} fillColor="rgba(255,255,255,0.88)" style={styles.statsCard}>
              <View style={styles.statsRow}>
                <AnimatedNumber value={consumedMl} style={styles.statsConsumed} />
                <Text style={styles.statsGoal}>/ {fmt(goalMl)} ml</Text>
              </View>
              <Text style={[styles.statsSub, over > 0 && styles.statsSubOver]}>{homeSub}</Text>
            </GlassCard>
          </Animated.View>
        </View>

        {/* Ritual card. Free users: the ritual is paused — tapping opens the
            paywall at the hottest moment. Premium (or dev mode): next
            reminder, and the unlock when one has fired. */}
        {ritualLocked ? (
          <PressableScale
            onPress={() => router.push({ pathname: '/onboarding/paywall', params: { source: 'app' } })}
            accessibilityRole="button"
            accessibilityLabel={t('home.a11yActivateRitual')}
          >
            <GlassCard radius={Radius.lg} style={styles.reminderCard}>
              <View style={styles.reminderIconWrap}>
                <Sparkles size={21} color={Colors.white} strokeWidth={2.2} />
              </View>
              <View style={styles.reminderText}>
                <Text style={styles.reminderSubLabel}>{t('home.ritualPaused')}</Text>
                <Text style={styles.reminderTime}>{t('home.ritualUnlock')}</Text>
              </View>
              <ChevronRight size={18} color={Colors.textTertiary} strokeWidth={2.4} />
            </GlassCard>
          </PressableScale>
        ) : (
          <PressableScale
            onPress={() => (reminderFired || DEV_MODE) && router.push('/unlock')}
            disabled={!reminderFired && !DEV_MODE}
            accessibilityRole="button"
            accessibilityLabel={t('home.a11yNextReminder')}
          >
            <GlassCard radius={Radius.lg} style={[styles.reminderCard, !reminderFired && styles.reminderCardLocked]}>
              <View style={[styles.reminderIconWrap, !reminderFired && styles.reminderIconLocked]}>
                {notifEnabled ? (
                  <Bell size={21} color={Colors.white} strokeWidth={2.2} />
                ) : (
                  <BellOff size={21} color={Colors.white} strokeWidth={2.2} />
                )}
                {notifEnabled && reminderFired && <PulsingDot />}
              </View>
              <View style={styles.reminderText}>
                <Text style={styles.reminderSubLabel}>
                  {reminderFired ? t('home.reminderFired') : t('home.nextReminder')}
                </Text>
                <Text style={[styles.reminderTime, !reminderFired && styles.reminderTimeLocked]}>
                  {reminderFired ? t('home.drinkYourDose') : (notifEnabled ? nextReminder : t('home.remindersOff'))}
                </Text>
              </View>
              {reminderFired && <ChevronRight size={18} color={Colors.textTertiary} strokeWidth={2.4} />}
            </GlassCard>
          </PressableScale>
        )}

        {/* Add water button */}
        <PressableScale
          style={styles.addBtn}
          onPress={() => router.push('/add-water')}
          haptic
          accessibilityRole="button"
          accessibilityLabel={t('home.addWater')}
        >
          <Plus size={20} color={Colors.primaryDark} strokeWidth={2.6} />
          <Text style={styles.addBtnText}>{t('home.addWater')}</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  safeArea: { flex: 1, paddingHorizontal: 22 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: { fontFamily: Fonts.bold, fontSize: 26, letterSpacing: -0.5, color: Colors.textPrimary },
  titleWhite: { color: Colors.white },
  dateSub: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.textTertiary, marginTop: 1 },
  dateWhite: { color: 'rgba(255,255,255,0.72)' },
  whiteClip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  streakCount: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.textPrimary },
  streakLabel: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  centerZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCard: {
    paddingHorizontal: 28,
    paddingVertical: 20,
    alignItems: 'center',
    ...Shadow.medium,
  },
  statsRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  // No lineHeight here: AnimatedNumber strips it anyway (see its comment), and
  // leaving a dead property in would just invite someone to "fix" the value.
  statsConsumed: {
    fontFamily: Fonts.bold,
    fontSize: 46,
    letterSpacing: -1.5,
    color: Colors.primaryDark,
  },
  statsGoal: { fontFamily: Fonts.medium, fontSize: 18, color: Colors.textSecondary },
  statsSub: {
    marginTop: 6,
    fontSize: 13.5,
    fontFamily: Fonts.semiBold,
    color: Colors.textSecondary,
  },
  statsSubOver: { color: Colors.primaryDark },
  reminderCard: {
    padding: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  reminderCardLocked: {
    opacity: 0.55,
  },
  reminderIconWrap: {
    position: 'relative',
    width: 42,
    height: 42,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: Colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  reminderIconLocked: {
    backgroundColor: '#B6C2C9',
  },
  reminderTimeLocked: {
    color: Colors.textTertiary,
  },
  reminderDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  reminderText: { flex: 1 },
  reminderSubLabel: { fontSize: 13, color: Colors.textTertiary, fontFamily: Fonts.semiBold },
  reminderTime: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.textPrimary, marginTop: 1 },
  // White on purpose: the button lives at the bottom, so it sits on dark
  // water most of the time — same language as the unlock screen's CTA.
  addBtn: {
    marginTop: 14,
    width: '100%',
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: 'rgba(11,61,92,0.10)',
    ...Shadow.heavy,
  },
  addBtnText: { color: Colors.primaryDark, fontFamily: Fonts.bold, fontSize: 17 },
});
