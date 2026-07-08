import React from 'react';
import { View, Text, StyleSheet, StatusBar, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { WaterLevel } from '@/components/WaterLevel';
import { Fonts } from '@/theme';

const { width: W, height: H } = Dimensions.get('window');

function DropletLogo() {
  return (
    <Svg width={20} height={24} viewBox="0 0 20 24">
      <Path
        fillRule="evenodd"
        d="M10 2C10 2 2.5 11.5 2.5 16.5C2.5 20.6 5.9 23.5 10 23.5C14.1 23.5 17.5 20.6 17.5 16.5C17.5 11.5 10 2 10 2ZM10 11.3a2.4 2.4 0 00-1.5 4.27L7.7 19.2a0.5 0.5 0 00.48.66h3.64a0.5 0.5 0 00.48-.66L11.5 15.57A2.4 2.4 0 0010 11.3Z"
        fill="#0B3D5C"
      />
      <Path d="M14.6 9.4C16 11.4 16.8 13.3 16.8 15" stroke="#3E9BC7" strokeWidth={1.5} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Water fills from bottom, full screen */}
      <View style={StyleSheet.absoluteFill}>
        <WaterLevel pct={38} width={W} height={H} />
      </View>

      {/* Content layer on top */}
      <View style={[styles.inner, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}>
        {/* Logo row */}
        <View style={styles.header}>
          <DropletLogo />
          <Text style={styles.logo}>WaterLokk</Text>
        </View>

        {/* Headline + body */}
        <View style={styles.content}>
          <Text style={styles.headline}>Bois.{'\n'}Débloque.{'\n'}Avance.</Text>
          <Text style={styles.body}>
            Un rituel d'hydratation, pas un compteur. À l'heure du rappel, ton téléphone se verrouille — bois ton verre pour le débloquer et reprendre.
          </Text>
        </View>

        {/* Spacer pushes buttons to bottom */}
        <View style={styles.spacer} />

        {/* Buttons */}
        <TouchableOpacity
          onPress={() => router.push('/onboarding/weight')}
          style={styles.primaryBtn}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Commencer"
        >
          <Text style={styles.primaryBtnText}>Commencer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/onboarding/weight')}
          style={styles.secondaryBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="J'ai déjà un compte"
        >
          <Text style={styles.secondaryBtnText}>J'ai déjà un compte</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F9',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  logo: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    letterSpacing: -0.3,
    color: '#0C1C26',
  },
  content: {
    marginTop: 48,
  },
  headline: {
    fontFamily: Fonts.bold,
    fontSize: 44,
    lineHeight: 45,
    letterSpacing: -1.2,
    color: '#0C1C26',
    marginBottom: 20,
  },
  body: {
    fontSize: 16.5,
    lineHeight: 25,
    color: '#42555F',
    maxWidth: 300,
  },
  spacer: { flex: 1 },
  primaryBtn: {
    width: '100%',
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#07314A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 30,
    elevation: 10,
  },
  primaryBtnText: {
    color: '#0B3D5C',
    fontFamily: Fonts.bold,
    fontSize: 17,
  },
  secondaryBtn: {
    marginTop: 6,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  secondaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontFamily: Fonts.semiBold,
  },
});
