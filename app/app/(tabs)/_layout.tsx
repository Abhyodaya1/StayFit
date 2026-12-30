import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Home, Dumbbell, Zap, BarChart2 } from 'lucide-react-native';
import { RADII, SPACING, TYPOGRAPHY, useThemeColors } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { GlassSurface } from '../../src/components/glass';

const TAB_ITEMS = [
  { name: 'index', label: 'Today', Icon: Home },
  { name: 'train', label: 'Train', Icon: Dumbbell },
  { name: 'pulse', label: 'Pulse', Icon: Zap },
  { name: 'progress', label: 'Progress', Icon: BarChart2 },
] as const;

function FloatingGlassTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { appearance } = useAppStore();
  const [barWidth, setBarWidth] = useState(0);

  const visibleTabs = TAB_ITEMS.filter((item) => {
    if (item.name === 'pulse' && appearance.hidePulseTab) return false;
    if (item.name === 'progress' && appearance.hideProgressTab) return false;
    return true;
  });

  const activeRouteName = state.routes[state.index]?.name;
  const activeIdx = Math.max(
    0,
    visibleTabs.findIndex((t) => t.name === activeRouteName)
  );

  const tabWidth = barWidth > 0 ? (barWidth - 10) / Math.max(1, visibleTabs.length) : 0;
  const slideX = useSharedValue(0);

  useEffect(() => {
    if (tabWidth > 0) {
      slideX.value = reducedMotion
        ? activeIdx * tabWidth
        : withSpring(activeIdx * tabWidth, {
            damping: 22,
            stiffness: 240,
          });
    }
  }, [activeIdx, tabWidth, reducedMotion]);

  const indicatorAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slideX.value }],
  }));

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { bottom: Math.max(SPACING.md, insets.bottom + SPACING.sm) },
      ]}
    >
      <GlassSurface style={styles.bar} intensity={38}>
        <View
          onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
          style={styles.innerRow}
        >
          {tabWidth > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activeIndicator,
                { width: tabWidth },
                indicatorAnimStyle,
              ]}
            >
              <LinearGradient
                colors={[colors.accentStart, colors.accentEnd]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          )}

          {visibleTabs.map(({ name, label, Icon }) => {
            const focused = activeRouteName === name;
            const fg = focused ? colors.onGradient : colors.muted;
            return (
              <TouchableOpacity
                key={name}
                activeOpacity={0.82}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.selectionAsync().catch(() => {});
                  }
                  if (navigation?.navigate) {
                    navigation.navigate(name);
                  } else {
                    router.navigate((name === 'index' ? '/(tabs)' : `/(tabs)/${name}`) as any);
                  }
                }}
                style={styles.tabBtn}
              >
                <Icon size={18} color={fg} />
                <Text
                  style={[
                    TYPOGRAPHY.labelSm,
                    {
                      fontSize: 12,
                      lineHeight: 14,
                      color: fg,
                    },
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </GlassSurface>
    </View>
  );
}

export default function TabsLayout() {
  const { appearance } = useAppStore();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingGlassTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen
        name="pulse"
        options={{
          title: 'Pulse',
          href: appearance.hidePulseTab ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          href: appearance.hideProgressTab ? null : undefined,
        }}
      />
      <Tabs.Screen name="library" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    height: 64,
    borderRadius: RADII.lg,
  },
  innerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    zIndex: 1,
  },
});
