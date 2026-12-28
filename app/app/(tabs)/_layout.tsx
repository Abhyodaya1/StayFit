import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Dumbbell, BarChart2, BookOpen } from 'lucide-react-native';
import { COLORS, RADII, TYPOGRAPHY } from '../../src/theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: Math.max(14, insets.bottom + 8),
          left: 16,
          right: 16,
          height: 62,
          borderRadius: RADII.pill,
          backgroundColor: 'rgba(13, 36, 36, 0.92)',
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: COLORS.glassBorderElevated,
          paddingBottom: 6,
          paddingTop: 6,
          elevation: 8,
        },
        tabBarActiveTintColor: COLORS.champagneGold,
        tabBarInactiveTintColor: COLORS.mutedText,
        tabBarLabelStyle: {
          ...TYPOGRAPHY.labelSm,
          fontSize: 11,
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
          title: 'Body Map',
          tabBarIcon: ({ color }) => <Dumbbell size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => <BarChart2 size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Library',
          tabBarIcon: ({ color }) => <BookOpen size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}
