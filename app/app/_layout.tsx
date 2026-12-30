import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  BricolageGrotesque_700Bold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from '@expo-google-fonts/instrument-sans';
import {
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { COLORS } from '../src/theme';
import { useAppStore } from '../src/store/useAppStore';
import { CelebrationOverlay } from '../src/components/CelebrationOverlay';

export default function RootLayout() {
  const ready = useAppStore((s) => s.ready);
  const initApp = useAppStore((s) => s.initApp);
  const activeCelebration = useAppStore((s) => s.activeCelebration);
  const dismissCelebration = useAppStore((s) => s.dismissCelebration);

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    JetBrainsMono_500Medium,
    JetBrainsMono_600SemiBold,
    JetBrainsMono_700Bold,
  });

  useEffect(() => {
    initApp().catch(console.error);
  }, [initApp]);

  if (!fontsLoaded || !ready) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={COLORS.accentStart} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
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
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
