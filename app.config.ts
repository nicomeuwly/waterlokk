import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'WaterLokk',
  slug: 'waterlokk',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'waterlokk',
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.nicomeuwly.waterlokk',
    supportsTablet: false,
    appleTeamId: process.env.APPLE_TEAM_ID ?? '',
    entitlements: {
      'com.apple.developer.family-controls': true,
      'com.apple.security.application-groups': ['group.com.nicomeuwly.waterlokk.blocker'],
    },
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'WaterLokk utilise ta localisation pour adapter ta dose à la température.',
      NSUserNotificationUsageDescription:
        'WaterLokk t\'envoie des rappels pour boire à intervalles réguliers.',
    },
  },
  android: {
    package: 'com.nicomeuwly.waterlokk',
    adaptiveIcon: {
      backgroundColor: '#0B3D5C',
      foregroundImage: './assets/images/android-icon-foreground.png',
    },
    permissions: [
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
      'android.permission.PACKAGE_USAGE_STATS',
      'android.permission.RECEIVE_BOOT_COMPLETED',
    ],
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    [
      'expo-build-properties',
      {
        ios: {
          deploymentTarget: '16.4',
          useFrameworks: 'static',
        },
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/images/icon.png',
        color: '#0B3D5C',
        androidMode: 'default',
        androidCollapsedTitle: 'WaterLokk',
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'WaterLokk utilise ta localisation pour adapter ta dose à la température extérieure.',
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#0B3D5C',
        android: {
          image: './assets/images/splash-icon.png',
          imageWidth: 76,
        },
      },
    ],
    [
      'expo-app-blocker',
      {
        ios: {
          appGroup: 'group.com.nicomeuwly.waterlokk.blocker',
          shield: {
            title: 'Temps de boire 💧',
            primaryButtonColor: '#0B3D5C',
          },
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    revenuecatIosKey: process.env.REVENUE_CAT_API_KEY ?? '',
    revenuecatAndroidKey: process.env.REVENUE_CAT_ANDROID_KEY ?? process.env.REVENUE_CAT_API_KEY ?? '',
    eas: {
      projectId: '',
    },
  },
});
