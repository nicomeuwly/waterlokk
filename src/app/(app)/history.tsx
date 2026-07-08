import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { getWeekStats } from '@/data/entries';
import { getSetting } from '@/data/settings';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { useDatabase } from '@/providers/DatabaseProvider';
import { Fonts } from '@/theme';

interface DayStat { date: string; total: number; }

function fmt(n: number) { return n.toLocaleString('fr-FR').replace(/ /g, ' '); }

// Bar chart with gradient fill — exactly matching the design
function WeekBarChart({ stats, goal }: { stats: DayStat[]; goal: number }) {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const dayLabels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  const last7: DayStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const stat = stats.find((s) => s.date === dateStr);
    last7.push({ date: dateStr, total: stat?.total ?? 0 });
  }

  const totalMl = last7.reduce((s, d) => s + d.total, 0);
  const avgL = totalMl > 0 ? (totalMl / last7.filter(d => d.total > 0).length / 1000).toFixed(1) : '0.0';

  return (
    <View style={barStyles.card}>
      <View style={barStyles.headerRow}>
        <Text style={barStyles.title}>Cette semaine</Text>
        <Text style={barStyles.avg}>moy. <Text style={barStyles.avgBold}>{avgL} L</Text></Text>
      </View>
      <View style={barStyles.barsRow}>
        {last7.map((day, i) => {
          const pct = goal > 0 ? Math.min(100, (day.total / goal) * 100) : 0;
          const isToday = day.date === todayStr;
          return (
            <View key={day.date} style={barStyles.col}>
              <View style={barStyles.barTrack}>
                {pct > 0 && (
                  <View style={[barStyles.barFill, { height: `${pct}%` }]}>
                    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
                      <Defs>
                        <LinearGradient id={`bg${i}`} x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0" stopColor="#1F6E8C" />
                          <Stop offset="1" stopColor="#0B3D5C" />
                        </LinearGradient>
                      </Defs>
                      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#bg${i})`} rx={9} />
                    </Svg>
                  </View>
                )}
              </View>
              <Text style={[barStyles.dayLabel, isToday && barStyles.dayLabelActive]}>
                {dayLabels[i]}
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
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 22,
    paddingHorizontal: 20,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 18,
  },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: '#0C1C26' },
  avg: { fontSize: 13.5, color: '#5C6F7A' },
  avgBold: { fontFamily: Fonts.bold, color: '#0B3D5C' },
  barsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  col: { flex: 1, alignItems: 'center', gap: 8 },
  barTrack: {
    flex: 1,
    width: 18,
    borderRadius: 99,
    overflow: 'hidden',
    backgroundColor: '#EAF1F4',
    justifyContent: 'flex-end',
  },
  barFill: { width: '100%', borderRadius: 99, overflow: 'hidden' },
  dayLabel: { fontSize: 12, fontFamily: Fonts.semiBold, color: '#9DAAB2' },
  dayLabelActive: { color: '#0B3D5C', fontFamily: Fonts.bold },
});

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const dbState = useDatabase();
  const [weekStats, setWeekStats] = useState<DayStat[]>([]);
  const [goal, setGoal] = useState(2000);
  const [streak, setStreak] = useState(0);
  const [daysReached, setDaysReached] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (dbState !== 'ready') return;
    setLoading(true);
    const [stats, weight] = await Promise.all([getWeekStats(), getSetting('weight_kg')]);
    const g = calculerObjectifQuotidien(weight);
    setGoal(g);
    setWeekStats(stats);

    const today = new Date().toISOString().slice(0, 10);
    let cur = 0, best = 0, days = 0;
    for (const stat of stats) {
      if (stat.date !== today && stat.total >= g) {
        cur++;
        days++;
        best = Math.max(best, cur);
      } else if (stat.date !== today) {
        cur = 0;
      }
    }
    setStreak(cur);
    setDaysReached(days);
    setBestStreak(best);
    setLoading(false);
  }, [dbState]);

  useEffect(() => { void load(); }, [load]);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color="#0B3D5C" />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.screenTitle}>Ta régularité</Text>

        {/* Two stat cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{streak}</Text>
            <Text style={styles.statLabel}>série en cours</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statValueRow}>
              <Text style={styles.statValue}>{daysReached}</Text>
              <Text style={styles.statValueSub}>/30</Text>
            </View>
            <Text style={styles.statLabel}>jours atteints</Text>
          </View>
        </View>

        {/* Week bar chart */}
        <WeekBarChart stats={weekStats} goal={goal} />

        {/* Best streak row */}
        <View style={styles.bestRow}>
          <Text style={styles.bestLabel}>Meilleure série</Text>
          <Text style={styles.bestValue}>{bestStreak} jours</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 22, paddingBottom: 96 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screenTitle: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    letterSpacing: -0.5,
    color: '#0C1C26',
    marginBottom: 20,
  },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 18,
    paddingHorizontal: 16,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  statValue: { fontFamily: Fonts.bold, fontSize: 34, color: '#0B3D5C', lineHeight: 38 },
  statValueSub: { fontSize: 18, color: '#9DAAB2', fontFamily: Fonts.medium },
  statLabel: { fontSize: 13, color: '#5C6F7A', marginTop: 6 },
  bestRow: {
    marginTop: 16,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  bestLabel: { fontSize: 15, color: '#1E2F38' },
  bestValue: { fontFamily: Fonts.bold, fontSize: 18, color: '#0B3D5C' },
});
