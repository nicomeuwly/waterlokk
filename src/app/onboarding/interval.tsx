import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingHeader } from '@/components/OnboardingHeader';
import { Button } from '@/components/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { setSetting, getSetting } from '@/data/settings';
import { selectionTick } from '@/lib/haptics';
import { useLocale } from '@/providers/LocaleProvider';
import type { TranslationKey } from '@/core/i18n';
import { Colors, Fonts } from '@/theme';

const OPTIONS = [
  { labelKey: 'interval.every1h', subKey: 'interval.mostRegular', value: 60 },
  { labelKey: 'interval.every1h30', subKey: 'interval.balanced', value: 90 },
  { labelKey: 'interval.every2h', subKey: 'interval.discreet', value: 120 },
] as const satisfies readonly { labelKey: TranslationKey; subKey: TranslationKey; value: number }[];

function fmtHM(totalMin: number): string {
  const h = Math.floor(totalMin / 60) % 24;
  const m = totalMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default function IntervalScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const router = useRouter();
  const [selected, setSelected] = useState(90);
  // Real active window, saved on the previous (schedule) screen.
  const [range, setRange] = useState({ wake: 8 * 60, sleep: 22 * 60 });

  useEffect(() => {
    void (async () => {
      const [wH, wM, sH, sM] = await Promise.all([
        getSetting('wake_hour'),
        getSetting('wake_minute'),
        getSetting('sleep_hour'),
        getSetting('sleep_minute'),
      ]);
      setRange({ wake: wH * 60 + (wM ?? 0), sleep: sH * 60 + (sM ?? 0) });
    })();
  }, []);

  async function handleNext() {
    await setSetting('interval_min', selected);
    router.push('/onboarding/location');
  }

  const activeMin = Math.max(60, range.sleep - range.wake);
  const reminders = Math.max(1, Math.floor(activeMin / selected));

  return (
    <View style={styles.container}>
      <View style={[styles.safeArea, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <OnboardingHeader step={3} />

        <Text style={styles.title}>{t('interval.title')}</Text>
        <Text style={styles.subtitle}>{t('interval.subtitle')}</Text>

        <View style={styles.options}>
          {OPTIONS.map((opt) => {
            const isActive = opt.value === selected;
            return (
              <PressableScale
                key={opt.value}
                onPress={() => {
                  selectionTick();
                  setSelected(opt.value);
                }}
                scaleTo={0.98}
                style={[
                  styles.option,
                  { backgroundColor: isActive ? '#E3EFF2' : Colors.white, borderColor: isActive ? Colors.primaryDark : Colors.border },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ checked: isActive }}
                accessibilityLabel={t(opt.labelKey)}
              >
                <Text style={styles.optLabel}>{t(opt.labelKey)}</Text>
                <Text style={styles.optSub}>{t(opt.subKey)}</Text>
              </PressableScale>
            );
          })}
        </View>

        <Text style={styles.info}>
          {t('interval.summary', {
            count: reminders,
            start: fmtHM(range.wake),
            end: fmtHM(range.sleep),
          })}
        </Text>

        <Button label={t('common.continue')} onPress={() => void handleNext()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7F9' },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  title: { fontFamily: Fonts.bold, fontSize: 27, letterSpacing: -0.6, color: '#0C1C26' },
  subtitle: { marginTop: 8, fontSize: 15.5, color: '#5C6F7A', lineHeight: 22 },
  options: { flex: 1, justifyContent: 'center', gap: 14 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 22,
    paddingHorizontal: 24,
    borderRadius: 22,
    borderWidth: 2,
  },
  optLabel: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.textPrimary },
  optSub: { fontSize: 14, color: Colors.textSecondary, fontFamily: Fonts.semiBold },
  info: { fontFamily: Fonts.regular, textAlign: 'center', fontSize: 15, color: Colors.textSecondary, marginBottom: 18 },
  infoBold: { fontFamily: Fonts.bold, color: Colors.primaryDark },
});
