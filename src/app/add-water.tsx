import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Keyboard,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addEntry } from '@/data/entries';
import { Fonts } from '@/theme';

const PRESETS = [
  { label: '200 ml', value: 200, fillPct: 40 },
  { label: '330 ml', value: 330, fillPct: 62 },
  { label: '500 ml', value: 500, fillPct: 88 },
];

export default function AddWaterSheet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [custom, setCustom] = useState('');

  async function handleAdd(ml: number) {
    await addEntry(ml, 'manual');
    router.back();
  }

  async function handleCustom() {
    const ml = parseInt(custom, 10);
    if (!isNaN(ml) && ml > 0 && ml <= 2000) {
      await handleAdd(ml);
    }
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 16 }]}>
      <Text style={styles.title}>Ajouter de l'eau</Text>

      <View style={styles.presetsRow}>
        {PRESETS.map((p) => (
          <TouchableOpacity
            key={p.value}
            onPress={() => handleAdd(p.value)}
            style={styles.presetCard}
            accessibilityRole="button"
            accessibilityLabel={p.label}
            activeOpacity={0.8}
          >
            <View style={styles.bottleOuter}>
              <View style={[styles.bottleFill, { height: `${p.fillPct}%` }]} />
            </View>
            <Text style={styles.presetLabel}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.customRow}>
        <TextInput
          style={styles.input}
          placeholder="Autre quantité (ml)"
          placeholderTextColor="#9DAAB2"
          keyboardType="numeric"
          value={custom}
          onChangeText={setCustom}
          maxLength={4}
          accessibilityLabel="Quantité personnalisée en millilitres"
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
          autoFocus={false}
        />
        <TouchableOpacity
          onPress={handleCustom}
          style={[styles.addBtn, !custom && { opacity: 0.45 }]}
          disabled={!custom}
          accessibilityRole="button"
          accessibilityLabel="Ajouter"
        >
          <Text style={styles.addBtnText}>Ajouter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F9',
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 24,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: '#0C1C26',
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  presetCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 22,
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
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: '#EAF1F4',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bottleFill: {
    width: '100%',
    backgroundColor: '#0B3D5C',
    borderRadius: 12,
  },
  presetLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: '#0C1C26',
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
    borderRadius: 16,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    fontSize: 17,
    color: '#0C1C26',
    backgroundColor: '#fff',
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    width: 110,
    height: 58,
    backgroundColor: '#0B3D5C',
    borderRadius: 16,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: '#fff',
  },
});
