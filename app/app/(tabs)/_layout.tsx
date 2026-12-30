import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Home, Dumbbell, Zap, BarChart2 } from 'lucide-react-native';
import { COLORS, RADII, SPACING, TYPOGRAPHY, useThemeColors } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { GlassSurface } from '../../src/components/glass';

const TAB_ITEMS = [
  { name: 'index', label: 'Today', Icon: Home },
  { name: 'train', label: 'Train', Icon: Dumbbell },
  { name: 'pulse', label: 'Pulse', Icon: Zap },
  { name: 'progress', label: 'Progress', Icon: BarChart2 },
] as const;

function AnimatedTabItem({
  label,
  Icon,
  focused,
  onPress,
}: {
  label: string;
  Icon: typeof Home;
  focused: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = reducedMotion
      ? focused ? 1 : 0
      : withTiming(focused ? 1 : 0, {
          duration: 380,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
  }, [focused, reducedMotion]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    flexGrow: 1 + progress.value * 0.85,
  }));

  const fg = focused ? colors.onAccent : colors.muted;

  return (
    <Animated.View style={[styles.tabSlot, containerAnimStyle]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        style={[
          styles.tabBtn,
          focused && { backgroundColor: colors.accent },
        ]}
      >
        <Icon size={18} color={fg} strokeWidth={focused ? 2.3 : 1.9} />
        {focused && (
          <Text
            numberOfLines={1}
            style={[
              TYPOGRAPHY.labelSm,
              {
                color: fg,
                fontSize: 12,
                lineHeight: 14,
              },
            ]}
          >
            {label}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

function FloatingGlassTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { appearance } = useAppStore();

  const visibleTabs = TAB_ITEMS.filter((item) => {
    if (item.name === 'pulse' && appearance.hidePulseTab) return false;
    if (item.name === 'progress' && appearance.hideProgressTab) return false;
    return true;
  });

  const activeRouteName = state.routes[state.index]?.name;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { bottom: Math.max(SPACING.md, insets.bottom + SPACING.sm) },
      ]}
    >
      <GlassSurface style={styles.bar} intensity={36}>
        <View style={styles.innerRow}>
          {visibleTabs.map(({ name, label, Icon }) => {
            const focused = activeRouteName === name;
            return (
              <AnimatedTabItem
                key={name}
                label={label}
                Icon={Icon}
                focused={focused}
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
              />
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
      screenOptions={{
        headerShown: false,
        lazy: false,
        sceneStyle: { backgroundColor: COLORS.bg },
      }}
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
    height: 62,
    borderRadius: RADII.pill,
  },
  innerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    gap: 6,
  },
  tabSlot: {
    flex: 1,
    height: '100%',
  },
  tabBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
});
