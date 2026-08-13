import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Dimensions, type LayoutChangeEvent } from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableScale } from '@/components/ui/PressableScale';
import { addEntry } from '@/data/entries';
import { notifySuccess } from '@/lib/haptics';
import { useLocale } from '@/providers/LocaleProvider';
import { Colors, Fonts, Radius, Spacing } from '@/theme';

// Labels are built from the value + the localised unit, so they need no
// catalogue entry of their own.
const PRESETS = [
  { value: 200, fillPct: 40 },
  { value: 330, fillPct: 62 },
  { value: 500, fillPct: 88 },
];

const MAX_CUSTOM_ML = 2000;

export default function AddWaterSheet() {
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { t, formatMl } = useLocale();
  const [custom, setCustom] = useState('');
  const [error, setError] = useState<string | null>(null);

  const presetLabel = (ml: number) => `${formatMl(ml)} ${t('common.ml')}`;

  // Size the detent to the measured content so the sheet hugs it exactly
  // while staying attached to the bottom edge of the screen.
  function handleLayout(e: LayoutChangeEvent) {
    const winH = Dimensions.get('window').height;
    const h = e.nativeEvent.layout.height;
    if (winH > 0 && h > 0) {
      navigation.setOptions({
        sheetAllowedDetents: [Math.min(0.9, h / winH)],
      });
    }
  }

  async function handleAdd(ml: number) {
    await addEntry(ml, 'manual');
    notifySuccess();
    router.back();
  }

  async function handleCustom() {
    const ml = parseInt(custom, 10);
    if (!isNaN(ml) && ml > 0 && ml <= MAX_CUSTOM_ML) {
      setError(null);
      await handleAdd(ml);
      return;
    }
    // Silently doing nothing reads as a broken button: 4 digits fit in the
    // field, so "9999" is typable and used to be swallowed without a word.
    setError(t('addWater.outOfRange', { max: MAX_CUSTOM_ML }));
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 8 }]} onLayout={handleLayout}>
      <Text style={styles.title}>{t('addWater.title')}</Text>

      <View style={styles.presetsRow}>
        {PRESETS.map((p) => (
          <PressableScale
            key={p.value}
            onPress={() => void handleAdd(p.value)}
            style={styles.presetCard}
            scaleTo={0.95}
            accessibilityRole="button"
            accessibilityLabel={presetLabel(p.value)}
          >
            <View style={styles.bottleOuter}>
              <View style={[styles.bottleFill, { height: `${p.fillPct}%` }]} />
            </View>
            <Text style={styles.presetLabel}>{presetLabel(p.value)}</Text>
          </PressableScale>
        ))}
      </View>

      <View style={styles.customRow}>
        <TextInput
          style={styles.input}
          placeholder={t('addWater.placeholder')}
          placeholderTextColor={Colors.textTertiary}
          keyboardType="number-pad"
          value={custom}
          onChangeText={(text: string) => {
            setCustom(text);
            if (error) setError(null);
          }}
          maxLength={4}
          accessibilityLabel={t('addWater.a11yCustom')}
          autoFocus={false}
        />
        <PressableScale
          onPress={() => void handleCustom()}
          style={[styles.addBtn, !custom && styles.addBtnDisabled]}
          disabled={!custom}
          accessibilityRole="button"
          accessibilityLabel={t('addWater.add')}
        >
          <Text style={styles.addBtnText}>{t('addWater.add')}</Text>
        </PressableScale>
      </View>

      {error !== null && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  // No flex: 1 — the sheet uses fitToContents, so the container must
  // report its natural height.
  container: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.screen,
    gap: Spacing.xxl,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: Colors.textPrimary,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  presetCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderCurve: 'continuous',
    paddingVertical: 22,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 14,
    boxShadow: '0 4px 14px rgba(11,61,92,0.06)',
  },
  bottleOuter: {
    width: 44,
    height: 64,
    borderRadius: Radius.sm,
    borderCurve: 'continuous',
    backgroundColor: Colors.backgroundElement,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bottleFill: {
    width: '100%',
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius.sm,
  },
  presetLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  customRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 58,
    borderWidth: 1.5,
    borderColor: '#D4DEE4',
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    fontSize: 17,
    color: Colors.textPrimary,
    backgroundColor: Colors.white,
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    width: 110,
    height: 58,
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    opacity: 0.45,
  },
  addBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.white,
  },
  // The container uses `gap`, so the row above already provides the spacing.
  error: {
    fontFamily: Fonts.medium,
    fontSize: 13.5,
    color: Colors.error,
  },
});
