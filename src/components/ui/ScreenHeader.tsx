import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Fonts } from '@/theme';

interface Props {
  title: string;
  subtitle?: string;
  /** Accessory pinned to the trailing edge (e.g. streak pill). */
  right?: React.ReactNode;
  /** Flip text colors for dark/water backgrounds. */
  onDark?: boolean;
}

// The one header used by every top-level screen — same type scale everywhere.
export function ScreenHeader({ title, subtitle, right, onDark = false }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.titles}>
        <Text style={[styles.title, onDark && styles.titleDark]}>{title}</Text>
        {subtitle !== undefined && (
          <Text style={[styles.subtitle, onDark && styles.subtitleDark]}>{subtitle}</Text>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titles: { flex: 1, marginRight: 12 },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    letterSpacing: -0.5,
    color: Colors.textPrimary,
  },
  titleDark: { color: Colors.white },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  subtitleDark: { color: 'rgba(255,255,255,0.55)' },
});
