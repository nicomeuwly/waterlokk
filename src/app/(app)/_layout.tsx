import React, { useEffect, useState } from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Platform, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Droplets, BarChart3, Settings, type LucideIcon } from 'lucide-react-native';
import { selectionTick } from '@/lib/haptics';
import { useLocale } from '@/providers/LocaleProvider';
import type { TranslationKey } from '@/core/i18n';
import { Colors, Fonts, Motion } from '@/theme';

const BAR_HEIGHT = 64;
const BAR_PAD = 6;

const TABS: Record<string, { icon: LucideIcon; labelKey: TranslationKey }> = {
  home: { icon: Droplets, labelKey: 'tabs.home' },
  history: { icon: BarChart3, labelKey: 'tabs.history' },
  settings: { icon: Settings, labelKey: 'tabs.settings' },
};

// Structural subset of React Navigation's BottomTabBarProps — expo-router
// vendors bottom-tabs without re-exporting its types publicly.
interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
}

// Floating glass island: detached from the screen edge so the water flows
// behind and around it, with a dark pill that springs between tabs.
function FloatingTabBar({ state, navigation }: TabBarProps) {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const [barW, setBarW] = useState(0);
  const segW = barW > 0 ? (barW - BAR_PAD * 2) / state.routes.length : 0;

  const idx = useSharedValue(state.index);
  useEffect(() => {
    idx.value = withSpring(state.index, Motion.spring.gentle);
  }, [state.index, idx]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: BAR_PAD + idx.value * segW }],
  }));

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + 10 }]} pointerEvents="box-none">
      <View style={styles.shadowHost}>
        <View
          style={styles.bar}
          onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
        >
          {Platform.OS === 'ios' && (
            <>
              <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
              <View style={[StyleSheet.absoluteFill, styles.frost]} />
            </>
          )}
          {segW > 0 && (
            <Animated.View style={[styles.indicator, { width: segW }, indicatorStyle]} />
          )}
          {state.routes.map((route, i) => {
            const tab = TABS[route.name];
            if (!tab) return null;
            const focused = state.index === i;
            const Icon = tab.icon;
            return (
              <Pressable
                key={route.key}
                style={styles.item}
                accessibilityRole="button"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={t(tab.labelKey)}
                onPress={() => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    selectionTick();
                    navigation.navigate(route.name);
                  }
                }}
              >
                <Icon size={21} color={focused ? Colors.white : Colors.textSecondary} strokeWidth={2.2} />
                <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
                  {t(tab.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  // Shadow lives on an unclipped host — the inner bar clips the blur.
  shadowHost: {
    borderRadius: BAR_HEIGHT / 2,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  bar: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: BAR_PAD,
    backgroundColor: Platform.OS === 'ios' ? 'transparent' : Colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(11,61,92,0.14)',
  },
  frost: {
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  indicator: {
    position: 'absolute',
    top: BAR_PAD,
    bottom: BAR_PAD,
    borderRadius: (BAR_HEIGHT - BAR_PAD * 2) / 2,
    backgroundColor: Colors.primaryDark,
  },
  item: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    fontSize: 10.5,
    fontFamily: Fonts.semiBold,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  labelActive: { color: Colors.white },
});
