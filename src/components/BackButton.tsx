import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import { Colors, Shadow } from '@/theme';

export function BackButton() {
  const router = useRouter();
  return (
    <PressableScale
      onPress={() => router.back()}
      scaleTo={0.92}
      style={styles.btn}
      accessibilityRole="button"
      accessibilityLabel="Retour"
    >
      <ChevronLeft size={20} color={Colors.textPrimary} strokeWidth={2.4} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.light,
  },
});
