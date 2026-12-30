import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '../src/theme';
import { useAppStore } from '../src/store/useAppStore';
import { CelebrationOverlay } from '../src/components/CelebrationOverlay';
import { InkThemeWipeProvider } from '../src/components/motion';

/**
 * Once Gilroy font files are placed in app/assets/fonts/:
 *   - Gilroy-Regular.ttf
 *   - Gilroy-Medium.ttf
 *   - Gilroy-SemiBold.ttf
 *   - Gilroy-Bold.ttf
 * Load them with expo-font's useFonts() and set GILROY_LOADED = true in src/theme/typography.ts.
 */
export default function RootLayout() {
  const ready = useAppStore((s) => s.ready);
  const initApp = useAppStore((s) => s.initApp);
  const activeCelebration = useAppStore((s) => s.activeCelebration);
  const dismissCelebration = useAppStore((s) => s.dismissCelebration);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.backgroundColor = COLORS.bg;
      document.body.style.backgroundColor = COLORS.bg;
    }
    initApp().catch(console.error);
  }, [initApp]);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={COLORS.accent} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <InkThemeWipeProvider>
          <View
            style={
              Platform.OS === 'web'
                ? { flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center', overflow: 'hidden' }
                : { flex: 1 }
            }
          >
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.bg },
              }}
            />
            <CelebrationOverlay event={activeCelebration} onDone={dismissCelebration} />
          </View>
        </InkThemeWipeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
