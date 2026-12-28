import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Dumbbell, Zap, BarChart2 } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';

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
        { bottom: Math.max(14, insets.bottom + 8) },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            backgroundColor: 'rgba(14, 15, 18, 0.94)',
            borderColor: colors.softEdge,
          },
        ]}
      >
        {visibleTabs.map(({ name, label, Icon }) => {
          const focused = activeRouteName === name;
          const color = focused ? colors.accent : colors.muted;
          return (
            <TouchableOpacity
              key={name}
              activeOpacity={0.8}
              onPress={() => {
                if (navigation?.navigate) {
                  navigation.navigate(name);
                } else {
                  router.navigate((name === 'index' ? '/(tabs)' : `/(tabs)/${name}`) as any);
                }
              }}
              style={styles.tabBtn}
            >
              <Icon size={20} color={color} />
              <Text
                style={[
                  TYPOGRAPHY.labelSm,
                  {
                    fontSize: 11,
                    lineHeight: 14,
                    color,
                  },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
});
