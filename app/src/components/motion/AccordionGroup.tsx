import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ChevronDown } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { SPACING, TYPOGRAPHY, useThemeColors } from '../../theme';
import { GlassCard } from '../glass/GlassCard';

interface AccordionGroupProps {
  title: string;
  summary?: string;
  isOpen: boolean;
  onToggle: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Single-field Accordion Group with UI-thread chevron rotation and smooth layout transition.
 * Respects useReducedMotion().
 */
export function AccordionGroup({
  title,
  summary,
  isOpen,
  onToggle,
  icon,
  children,
}: AccordionGroupProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(isOpen ? 180 : 0);

  useEffect(() => {
    rotation.value = reducedMotion
      ? isOpen ? 180 : 0
      : withTiming(isOpen ? 180 : 0, {
          duration: 240,
          easing: Easing.out(Easing.cubic),
        });
  }, [isOpen, reducedMotion, rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View layout={reducedMotion ? undefined : LinearTransition.duration(220)}>
      <GlassCard style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            if (Platform.OS !== 'web') {
              Haptics.selectionAsync().catch(() => {});
            }
            onToggle();
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen }}
          style={styles.headerBtn}
        >
          <View style={styles.leftRow}>
            {icon}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>{title}</Text>
              {summary ? (
                <Text numberOfLines={1} style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  {summary}
                </Text>
              ) : null}
            </View>
          </View>
          <Animated.View style={chevronStyle}>
            <ChevronDown size={18} color={isOpen ? colors.accent : colors.muted} />
          </Animated.View>
        </TouchableOpacity>

        {isOpen && (
          <Animated.View
            entering={reducedMotion ? undefined : FadeIn.duration(200)}
            style={styles.body}
          >
            {children}
          </Animated.View>
        )}
      </GlassCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
  },
  headerBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  body: {
    paddingTop: SPACING.md,
    gap: SPACING.md,
  },
});
