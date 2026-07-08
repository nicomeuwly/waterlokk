import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

function DropletIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={26} viewBox="0 0 20 24">
      <Path
        fillRule="evenodd"
        d="M10 2C10 2 2.5 11.5 2.5 16.5C2.5 20.6 5.9 23.5 10 23.5C14.1 23.5 17.5 20.6 17.5 16.5C17.5 11.5 10 2 10 2ZM10 11.3a2.4 2.4 0 00-1.5 4.27L7.7 19.2a0.5 0.5 0 00.48.66h3.64a0.5 0.5 0 00.48-.66L11.5 15.57A2.4 2.4 0 0010 11.3Z"
        fill={color}
      />
    </Svg>
  );
}

function BarChartIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22">
      <Path d="M2 18V10" stroke={color} strokeWidth={2.8} strokeLinecap="round" />
      <Path d="M8 18V6" stroke={color} strokeWidth={2.8} strokeLinecap="round" />
      <Path d="M14 18V12" stroke={color} strokeWidth={2.8} strokeLinecap="round" />
      <Path d="M20 18V4" stroke={color} strokeWidth={2.8} strokeLinecap="round" />
    </Svg>
  );
}

function GearIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={3.2} stroke={color} strokeWidth={2} fill="none" />
      <Path
        d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function TabIcon({ focused, label, children }: { focused: boolean; label: string; children: React.ReactNode }) {
  return (
    <View style={styles.tab}>
      {children}
      <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Accueil">
              <DropletIcon color={focused ? '#0B3D5C' : '#B6C2C9'} />
            </TabIcon>
          ),
          tabBarAccessibilityLabel: 'Accueil',
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Régularité">
              <BarChartIcon color={focused ? '#0B3D5C' : '#B6C2C9'} />
            </TabIcon>
          ),
          tabBarAccessibilityLabel: 'Régularité',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} label="Réglages">
              <GearIcon color={focused ? '#0B3D5C' : '#B6C2C9'} />
            </TabIcon>
          ),
          tabBarAccessibilityLabel: 'Réglages',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopColor: '#EFF3F5',
    borderTopWidth: 1,
    height: 80,
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 10,
  },
  tabBarItem: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 64,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B6C2C9',
    textAlign: 'center',
  },
  labelActive: { color: '#0B3D5C' },
});
