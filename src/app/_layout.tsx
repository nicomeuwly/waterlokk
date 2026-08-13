import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { LocaleProvider } from '@/providers/LocaleProvider';
import { DatabaseProvider, useDatabase } from '@/providers/DatabaseProvider';
import { RevenueCatProvider } from '@/providers/RevenueCatProvider';
import { useNotificationRouter } from '@/hooks/useNotifications';
import { setupNotificationChannel } from '@/services/notifications';
import { useBlockerSetup } from '@/hooks/useBlocker';
import { useEntitlementEnforcement } from '@/hooks/useEntitlementEnforcement';

SplashScreen.preventAutoHideAsync();

function RootContent() {
  const dbState = useDatabase();
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  useNotificationRouter();
  useBlockerSetup();
  useEntitlementEnforcement();

  useEffect(() => {
    void setupNotificationChannel();
  }, []);

  useEffect(() => {
    if (dbState !== 'loading' && fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [dbState, fontsLoaded]);

  if (dbState === 'loading' || !fontsLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(app)" />
      <Stack.Screen name="unlock" options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen
        name="add-water"
        options={{
          presentation: 'formSheet',
          sheetGrabberVisible: true,
          // Initial guess only — the screen measures its content and calls
          // setOptions with the exact detent, so the sheet hugs the content
          // while staying attached to the bottom edge ('fitToContents'
          // floats the sheet above the safe area, leaving a water strip).
          sheetAllowedDetents: [0.45],
          headerShown: false,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <LocaleProvider>
      <DatabaseProvider>
        <RevenueCatProvider>
          <RootContent />
        </RevenueCatProvider>
      </DatabaseProvider>
    </LocaleProvider>
  );
}
