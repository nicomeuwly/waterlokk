import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, type LayoutChangeEvent } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { WaterLevel } from '@/components/WaterLevel';
import { useHydration } from '@/hooks/useHydration';
import { getSetting } from '@/data/settings';
import { getWeekStats } from '@/data/entries';
import { useDatabase } from '@/providers/DatabaseProvider';
import { getReminderFired, subscribeReminderFired } from '@/stores/reminderStore';
import { Fonts } from '@/theme';

function DropletIcon({ size = 14, color = '#0B3D5C' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size * (24 / 20)} viewBox="0 0 20 24">
      <Path d="M10 2C10 2 2.5 11.5 2.5 16.5C2.5 20.6 5.9 23.5 10 23.5C14.1 23.5 17.5 20.6 17.5 16.5C17.5 11.5 10 2 10 2Z" fill={color} />
    </Svg>
  );
}

function PlusIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Path d="M9 2v14M2 9h14" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

function ChevronIcon() {
  return (
    <Svg width={8} height={14} viewBox="0 0 8 14">
      <Path d="M1 1l6 6-6 6" stroke="#9DAAB2" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function BellIcon() {
  // viewBox 0 0 24 24 — everything drawn in a 24×24 unit square for perfect centering
  // Bell body spans roughly x:2–22, y:4–21; clapper at y:21–23; stem at y:0–4
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {/* Tige au sommet */}
      <Path d="M10.5 2 C10.5 0.9 11.1 0 12 0 C12.9 0 13.5 0.9 13.5 2" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      {/* Corps de la cloche */}
      <Path d="M12 2 A7 7 0 0 0 5 9 C5 14 3.5 15.5 2.5 17 C2 17.8 2.4 19 3.5 19 H20.5 C21.6 19 22 17.8 21.5 17 C20.5 15.5 19 14 19 9 A7 7 0 0 0 12 2 Z" fill="#fff" />
      {/* Battant */}
      <Path d="M9.5 19 C9.5 21.2 10.6 23 12 23 C13.4 23 14.5 21.2 14.5 19" fill="#fff" />
    </Svg>
  );
}

function PulsingDot() {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.15, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.delay(1400),
      ]),
    ).start();
  }, [pulse]);

  return (
    <Animated.View style={[styles.reminderDot, { opacity: pulse }]} />
  );
}

function fmt(n: number) {
  return n.toLocaleString('fr-FR').replace(/ /g, ' ');
}

function getDateStr(d: Date) {
  const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const days = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

function getNextReminderStr(wakeH: number, wakeM: number, sleepH: number, intervalMin: number): string {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const wakeMin = wakeH * 60 + wakeM;
  if (nowMin < wakeMin) return `${String(wakeH).padStart(2, '0')}:${String(wakeM).padStart(2, '0')}`;
  const elapsed = nowMin - wakeMin;
  const nextOffset = intervalMin - (elapsed % intervalMin);
  const nextTotal = nowMin + nextOffset;
  const nextH = Math.floor(nextTotal / 60) % 24;
  const nextM = nextTotal % 60;
  return `${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { goalMl, consumedMl, progressPct, refresh } = useHydration();
  const dbState = useDatabase();

  useFocusEffect(useCallback(() => {
    void refresh();
  }, [refresh]));
  const [streak, setStreak] = useState(0);
  const [todayStr, setTodayStr] = useState('');
  const [nextReminder, setNextReminder] = useState('--:--');
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [reminderFired, setReminderFiredState] = useState(getReminderFired);
  const [containerSize, setContainerSize] = useState({ w: 370, h: 300 });

  useEffect(() => {
    setTodayStr(getDateStr(new Date()));
  }, []);

  useEffect(() => subscribeReminderFired(setReminderFiredState), []);

  useEffect(() => {
    if (dbState !== 'ready') return;
    void (async () => {
      const [wH, wM, sH, interval, notif] = await Promise.all([
        getSetting('wake_hour'),
        getSetting('wake_minute'),
        getSetting('sleep_hour'),
        getSetting('interval_min'),
        getSetting('notifications_enabled'),
      ]);
      setNotifEnabled(notif);
      setNextReminder(getNextReminderStr(wH, wM, sH, interval));

      const stats = await getWeekStats();
      const today = new Date().toISOString().slice(0, 10);
      let s = 0;
      for (let i = stats.length - 1; i >= 0; i--) {
        const stat = stats[i];
        if (stat && stat.date !== today && stat.total >= goalMl) s++;
        else if (stat && stat.date !== today) break;
      }
      setStreak(s);
    })();
  }, [dbState, goalMl]);

  const remaining = Math.max(0, goalMl - consumedMl);
  const over = Math.max(0, consumedMl - goalMl);
  const homeSub = over > 0
    ? `+${fmt(over)} ml au-delà`
    : `il reste ${fmt(remaining)} ml`;
  const homeSubColor = over > 0 ? '#0B3D5C' : '#5C6F7A';

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16 }]}>
        {/* Header row */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Aujourd'hui</Text>
            <Text style={styles.dateSub}>{todayStr}</Text>
          </View>
          <View style={styles.streakPill}>
            <DropletIcon size={14} color="#0B3D5C" />
            <Text style={styles.streakCount}>{streak}</Text>
            <Text style={styles.streakLabel}>jours</Text>
          </View>
        </View>

        {/* Water level — flex:1 takes all remaining height */}
        <View
          style={styles.waterContainer}
          onLayout={(e: LayoutChangeEvent) => {
            const { width: w, height: h } = e.nativeEvent.layout;
            setContainerSize({ w, h });
          }}
        >
          <View style={StyleSheet.absoluteFill}>
            <WaterLevel pct={progressPct} width={containerSize.w} height={containerSize.h} />
          </View>
          {/* Frosted glass card overlay */}
          <View style={styles.waterOverlay}>
            <View style={styles.waterCard}>
              <View style={styles.waterCardRow}>
                <Text style={styles.waterConsumed}>{fmt(consumedMl)}</Text>
                <Text style={styles.waterGoal}>/ {fmt(goalMl)} ml</Text>
              </View>
              <Text style={[styles.waterSub, { color: homeSubColor }]}>{homeSub}</Text>
            </View>
          </View>
        </View>

        {/* Reminder card */}
        <TouchableOpacity
          style={[styles.reminderCard, !reminderFired && styles.reminderCardLocked]}
          onPress={() => reminderFired && router.push('/unlock')}
          activeOpacity={reminderFired ? 0.8 : 1}
          accessibilityRole="button"
          accessibilityLabel="Prochain rappel"
        >
          <View style={[styles.reminderIconWrap, !reminderFired && styles.reminderIconLocked]}>
            <BellIcon />
            {notifEnabled && reminderFired && <PulsingDot />}
          </View>
          <View style={styles.reminderText}>
            <Text style={styles.reminderSubLabel}>
              {reminderFired ? 'Rappel déclenché !' : 'Prochain rappel'}
            </Text>
            <Text style={[styles.reminderTime, !reminderFired && styles.reminderTimeLocked]}>
              {reminderFired ? 'Bois ta dose →' : (notifEnabled ? nextReminder : 'Rappels désactivés')}
            </Text>
          </View>
          {reminderFired && <ChevronIcon />}
        </TouchableOpacity>

        {/* Add water button */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/add-water')}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Ajouter de l'eau"
        >
          <PlusIcon />
          <Text style={styles.addBtnText}>Ajouter de l'eau</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 22, paddingBottom: 24 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  title: { fontFamily: Fonts.bold, fontSize: 26, letterSpacing: -0.5, color: '#0C1C26' },
  dateSub: { fontSize: 14, color: '#9DAAB2', marginTop: 1 },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  streakCount: { fontFamily: Fonts.bold, fontSize: 15, color: '#0C1C26' },
  streakLabel: { fontSize: 13, color: '#5C6F7A' },
  waterContainer: {
    flex: 1,
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: '#EAF1F4',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.07,
    shadowRadius: 0,
    borderWidth: 1.5,
    borderColor: 'rgba(11,61,92,0.07)',
  },
  waterOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterCard: {
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#07314A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  waterCardRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'nowrap' },
  waterConsumed: {
    fontFamily: Fonts.bold,
    fontSize: 46,
    letterSpacing: -1.5,
    color: '#0B3D5C',
    lineHeight: 50,
  },
  waterGoal: { fontFamily: Fonts.medium, fontSize: 18, color: '#5C6F7A' },
  waterSub: { marginTop: 6, fontSize: 13.5, fontFamily: Fonts.semiBold },
  reminderCard: {
    marginTop: 14,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  reminderCardLocked: {
    opacity: 0.5,
  },
  reminderIconWrap: {
    position: 'relative',
    width: 42, height: 42,
    borderRadius: 12,
    backgroundColor: '#0B3D5C',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  reminderIconLocked: {
    backgroundColor: '#B6C2C9',
  },
  reminderTimeLocked: {
    color: '#9DAAB2',
  },
  reminderDot: {
    position: 'absolute',
    top: 6, right: 6,
    width: 8, height: 8,
    borderRadius: 4,
    backgroundColor: '#DE9A2F',
  },
  reminderText: { flex: 1 },
  reminderSubLabel: { fontSize: 13, color: '#9DAAB2', fontFamily: Fonts.semiBold },
  reminderTime: { fontFamily: Fonts.bold, fontSize: 18, color: '#0C1C26', marginTop: 1 },
  addBtn: {
    marginTop: 16,
    width: '100%',
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 18,
    backgroundColor: '#0B3D5C',
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 8,
  },
  addBtnText: { color: '#fff', fontFamily: Fonts.bold, fontSize: 17 },
});
