import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "CreamCollar",
  slug: "app-dev",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/favicon.png",
  userInterfaceStyle: "light",
  newArchEnabled: false,
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff"
  },
  ios: {
    supportsTablet: true
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/favicon.png",
      backgroundColor: "#ffffff"
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: "com.awaisn.appdev"
  },
  web: {
    favicon: "./assets/favicon.png"
  },
  extra: {
    eas: {
      projectId: "c45175af-f15b-4e14-80d2-e6b1c11d8a11"
    },
    API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
    ENV: process.env.EXPO_PUBLIC_ENV
  },
  updates: {
    fallbackToCacheTimeout: 0
  },
  assetBundlePatterns: [
    "**/*"
  ]
});