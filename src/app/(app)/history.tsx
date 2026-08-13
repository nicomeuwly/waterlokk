import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Flame, CalendarCheck, Trophy } from 'lucide-react-native';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { getWeekStats } from '@/data/entries';
import { getSetting } from '@/data/settings';
import { calculerObjectifQuotidien } from '@/core/hydration';
import {
  calculerSerieEnCours,
  compterJoursAtteints,
  calculerMeilleureSerie,
  toLocalDateStr,
} from '@/core/streak';
import { useDatabase } from '@/providers/DatabaseProvider';
import { useLocale } from '@/providers/LocaleProvider';
import { intlTag } from '@/core/i18n';
import { Colors, Fonts, Radius, Shadow, TabBarHeight } from '@/theme';

interface DayStat { date: string; total: number; }

const TRACK_H = 108;
// A day with any intake shows at least this much fill — an honest dot
// instead of a stray hairline.
const MIN_FILL_H = 10;

// One animated bar: a solid fill pinned to the bottom of the track, growing
// upward with a small stagger per day. Plain View on purpose: an SVG nested
// inside a Reanimated-sized container doesn't track the animated size and
// leaves stale slivers floating mid-track.
function Bar({ pct, index, isToday }: { pct: number; index: number; isToday: boolean }) {
  const h = useSharedValue(0);

  useEffect(() => {
    const target = pct > 0 ? Math.max(MIN_FILL_H, (pct / 100) * TRACK_H) : 0;
    h.value = withDelay(
      120 + index * 55,
      withTiming(target, { duration: 550, easing: Easing.out(Easing.cubic) }),
    );
  }, [pct, index, h]);

  const fillStyle = useAnimatedStyle(() => ({ height: h.value }));

  return (
    <View style={barStyles.barTrack}>
      {pct > 0 && (
        <Animated.View style={[barStyles.barFill, isToday && barStyles.barFillToday, fillStyle]} />
      )}
    </View>
  );
}

// First letter of the localised weekday name, indexed by Date.getDay()
// (0 = Sunday). Derived from Intl rather than hardcoded so German shows
// S M D M D F S and Spanish D L M M J V S.

function WeekBarChart({ stats, goal }: { stats: DayStat[]; goal: number }) {
  const { t, locale, formatDecimal } = useLocale();
  const dayLetters = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlTag(locale), { weekday: 'narrow' });
    // 2026-08-09 is a Sunday, matching Date.getDay() index 0.
    return Array.from({ length: 7 }, (_, i) =>
      fmt.format(new Date(2026, 7, 9 + i)).toUpperCase(),
    );
  }, [locale]);
  const today = new Date();
  const todayStr = toLocalDateStr(today);

  // Calendar week, Monday through Sunday. Future days simply stay empty.
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const week: (DayStat & { label: string })[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = toLocalDateStr(d);
    const stat = stats.find((s) => s.date === dateStr);
    week.push({ date: dateStr, total: stat?.total ?? 0, label: dayLetters[d.getDay()] ?? '' });
  }

  const totalMl = week.reduce((s, d) => s + d.total, 0);
  const activeDays = week.filter((d) => d.total > 0).length;
  const avgL = formatDecimal(totalMl > 0 ? totalMl / activeDays / 1000 : 0);

  return (
    <View style={barStyles.card}>
      <View style={barStyles.headerRow}>
        <Text style={barStyles.title}>{t('history.thisWeek')}</Text>
        <Text style={barStyles.avg}>{t('history.average', { value: avgL })}</Text>
      </View>
      <View style={barStyles.barsRow}>
        {week.map((day, i) => {
          const pct = goal > 0 ? Math.min(100, (day.total / goal) * 100) : 0;
          const isToday = day.date === todayStr;
          return (
            <View key={day.date} style={barStyles.col}>
              <Bar pct={pct} index={i} isToday={isToday} />
              <Text style={[barStyles.dayLabel, isToday && barStyles.dayLabelActive]}>
                {day.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const barStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    padding: 22,
    paddingHorizontal: 20,
    ...Shadow.medium,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 18,
  },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.textPrimary },
  avg: { fontFamily: Fonts.regular, fontSize: 13.5, color: Colors.textSecondary },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  col: { flex: 1, alignItems: 'center', gap: 8 },
  barTrack: {
    height: TRACK_H,
    width: 18,
    borderRadius: Radius.full,
    overflow: 'hidden',
    backgroundColor: Colors.backgroundElement,
    justifyContent: 'flex-end',
  },
  barFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: Radius.full,
    backgroundColor: Colors.secondaryBlue,
  },
  barFillToday: { backgroundColor: Colors.primaryDark },
  dayLabel: { fontSize: 12, fontFamily: Fonts.semiBold, color: Colors.textTertiary },
  dayLabelActive: { color: Colors.primaryDark, fontFamily: Fonts.bold },
});

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const dbState = useDatabase();
  const { t } = useLocale();
  const [weekStats, setWeekStats] = useState<DayStat[]>([]);
  const [goal, setGoal] = useState(2000);
  const [streak, setStreak] = useState(0);
  const [daysReached, setDaysReached] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (dbState !== 'ready') return;
    const [stats, weight] = await Promise.all([getWeekStats(), getSetting('weight_kg')]);
    const g = calculerObjectifQuotidien(weight);
    setGoal(g);
    setWeekStats(stats);

    const now = new Date();
    setStreak(calculerSerieEnCours(stats, g, now));
    setDaysReached(compterJoursAtteints(stats, g, now));
    setBestStreak(calculerMeilleureSerie(stats, g, now));
    setLoading(false);
  }, [dbState]);

  // Reloaded on every focus, like home: water added from the sheet or the
  // unlock ritual has to show up when coming back to this tab. Tabs keep
  // their screens mounted, so a mount-only load goes stale for the rest of
  // the session.
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color={Colors.primaryDark} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + TabBarHeight + 12 }]}>
        <View style={styles.header}>
          <ScreenHeader title={t('history.title')} subtitle={t('history.subtitle')} />
        </View>

        {/* Two stat cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconRow}>
              <Flame size={15} color={Colors.accent} strokeWidth={2.4} />
              <Text style={styles.statLabel}>{t('history.currentStreak')}</Text>
            </View>
            <AnimatedNumber from={0} value={streak} style={styles.statValue} />
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIconRow}>
              <CalendarCheck size={15} color={Colors.secondaryBlue} strokeWidth={2.4} />
              <Text style={styles.statLabel}>{t('history.daysReached')}</Text>
            </View>
            <View style={styles.statValueRow}>
              <AnimatedNumber from={0} value={daysReached} style={styles.statValue} />
              {/* Stats are computed over the last 7 days — the label must
                  not promise a month. */}
              <Text style={styles.statValueSub}>/7</Text>
            </View>
          </View>
        </View>

        {/* Week bar chart */}
        <WeekBarChart stats={weekStats} goal={goal} />

        {/* Best streak row */}
        <View style={styles.bestRow}>
          <View style={styles.statIconRow}>
            <Trophy size={16} color={Colors.accent} strokeWidth={2.2} />
            <Text style={styles.bestLabel}>{t('history.bestStreak')}</Text>
          </View>
          <Text style={styles.bestValue}>{bestStreak} {bestStreak === 1 ? t('common.day') : t('common.days')}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  safeArea: { flex: 1, paddingHorizontal: 22 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    padding: 18,
    paddingHorizontal: 16,
    gap: 8,
    ...Shadow.medium,
  },
  statIconRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  // lineHeight omitted on purpose: AnimatedNumber strips it so the counter
  // shares a baseline with the "/7" beside it.
  statValue: { fontFamily: Fonts.bold, fontSize: 34, color: Colors.primaryDark },
  statValueSub: { fontSize: 18, color: Colors.textTertiary, fontFamily: Fonts.medium },
  statLabel: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.textSecondary },
  bestRow: {
    marginTop: 16,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    padding: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.medium,
  },
  bestLabel: { fontFamily: Fonts.regular, fontSize: 15, color: Colors.textPrimary },
  bestValue: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.primaryDark },
});
