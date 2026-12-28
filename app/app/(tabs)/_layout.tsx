import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Dumbbell, Zap, BarChart2 } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { appearance } = useAppStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: Math.max(14, insets.bottom + 8),
          left: 16,
          right: 16,
          height: 68,
          borderRadius: RADII.pill,
          backgroundColor: 'rgba(14, 15, 18, 0.94)',
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: colors.softEdge,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 8,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
          justifyContent: 'center',
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          ...TYPOGRAPHY.labelSm,
          fontSize: 11,
          lineHeight: 14,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color }) => <Home size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="train"
        options={{
          title: 'Train',
          tabBarIcon: ({ color }) => <Dumbbell size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="pulse"
        options={{
          title: 'Pulse',
          href: appearance.hidePulseTab ? null : undefined,
          tabBarIcon: ({ color }) => <Zap size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          href: appearance.hideProgressTab ? null : undefined,
          tabBarIcon: ({ color }) => <BarChart2 size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
