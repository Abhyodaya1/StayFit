import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Home, Dumbbell, Zap, BarChart2 } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { GlassSurface } from '../../src/components/glass';

const TAB_ITEMS = [
  { name: 'index', label: 'Today', Icon: Home },
  { name: 'train', label: 'Train', Icon: Dumbbell },
  { name: 'pulse', label: 'Pulse', Icon: Zap },
  { name: 'progress', label: 'Progress', Icon: BarChart2 },
] as const;

function FloatingPillTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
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

  const tabWidth = barWidth > 0 ? (barWidth - 12) / Math.max(1, visibleTabs.length) : 0;
  const slideX = useSharedValue(0);

  useEffect(() => {
    if (tabWidth > 0) {
      slideX.value = withSpring(activeIdx * tabWidth, {
        damping: 20,
        stiffness: 220,
      });
    }
  }, [activeIdx, tabWidth]);

  const pillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slideX.value }],
  }));

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { bottom: Math.max(14, insets.bottom + 8) },
      ]}
    >
      <GlassSurface
        style={styles.pill}
        intensity={32}
      >
        <View
          onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
          style={styles.innerRow}
        >
          {tabWidth > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activeSlider,
                {
                  width: tabWidth,
                  backgroundColor: colors.lime,
                },
                pillAnimStyle,
              ]}
            />
          )}

          {visibleTabs.map(({ name, label, Icon }) => {
            const focused = activeRouteName === name;
            const fg = focused ? colors.deepPurple : colors.muted;
            return (
              <TouchableOpacity
                key={name}
                activeOpacity={0.85}
                onPress={() => {
                  if (navigation?.navigate) {
                    navigation.navigate(name);
                  } else {
                    router.navigate((name === 'index' ? '/(tabs)' : `/(tabs)/${name}`) as any);
                  }
                }}
                style={styles.tabBtn}
              >
                <Icon size={19} color={fg} />
                <Text
                  style={[
                    TYPOGRAPHY.labelSm,
                    {
                      fontSize: 11,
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
      tabBar={(props) => <FloatingPillTabBar {...props} />}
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
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  pill: {
    width: '100%',
    height: 64,
    borderRadius: RADII.pill,
  },
  innerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    position: 'relative',
  },
  activeSlider: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 6,
    borderRadius: RADII.pill,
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
