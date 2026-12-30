import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Sparkles, Star } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../theme';
import { DieCutSticker, StickerId } from './Stickers';

export type CelebrationKind = 'xp' | 'cheer' | 'level_up' | 'pr_medal';

export interface CelebrationEvent {
  id: string;
  kind: CelebrationKind;
  title: string;
  xp?: number;
  stickerId?: StickerId;
}

function safeHaptic(heavy = false) {
  if (Platform.OS === 'web') return;
  try {
    Haptics.impactAsync(
      heavy ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium
    ).catch(() => {});
  } catch {
    // Ignore on unsupported platforms
  }
}

/**
 * Reusable celebration overlay rendered at the app root.
 * Never blocks taps (pointerEvents="none"), respects reduce-motion, and fails haptics safely on web.
 */
export function CelebrationOverlay({
  event,
  onDone,
}: {
  event: CelebrationEvent | null;
  onDone: () => void;
}) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const [displayXp, setDisplayXp] = useState(0);

  const ringScale = useSharedValue(0.4);
  const ringOpacity = useSharedValue(0);
  const starY = useSharedValue(0);
  const starOpacity = useSharedValue(0);
  const stickerScale = useSharedValue(1.35);

  useEffect(() => {
    if (!event) return;
    safeHaptic(event.kind === 'level_up' || event.kind === 'pr_medal');

    const targetXp = event.xp ?? 0;
    if (reducedMotion || targetXp <= 0) {
      setDisplayXp(targetXp);
    } else {
      setDisplayXp(0);
      const steps = 8;
      let step = 0;
      const iv = setInterval(() => {
        step += 1;
        setDisplayXp(Math.round((targetXp * step) / steps));
        if (step >= steps) clearInterval(iv);
      }, 55);
      // Clean up interval on unmount
      setTimeout(() => clearInterval(iv), 520);
    }

    if (!reducedMotion) {
      ringScale.value = 0.4;
      ringOpacity.value = 0.9;
      ringScale.value = withTiming(2.1, { duration: 680, easing: Easing.out(Easing.cubic) });
      ringOpacity.value = withTiming(0, { duration: 680 });

      starY.value = 24;
      starOpacity.value = 1;
      starY.value = withTiming(-52, { duration: 850, easing: Easing.out(Easing.quad) });
      starOpacity.value = withDelay(380, withTiming(0, { duration: 420 }));

      stickerScale.value = 1.4;
      stickerScale.value = withSequence(
        withSpring(0.95, { damping: 10, stiffness: 240 }),
        withSpring(1, { damping: 14, stiffness: 180 })
      );
    }

    const duration = event.kind === 'level_up' || event.kind === 'pr_medal' ? 1750 : 1050;
    const timer = setTimeout(onDone, duration);
    return () => clearTimeout(timer);
  }, [event?.id]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const starStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: starY.value }],
    opacity: starOpacity.value,
  }));

  const slapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stickerScale.value }],
  }));

  if (!event) return null;

  const isFullCenter = event.kind === 'level_up' || event.kind === 'pr_medal';
  const sticker: StickerId =
    event.stickerId ||
    (event.kind === 'level_up'
      ? 'crew-crown'
      : event.kind === 'pr_medal'
      ? 'pr-bolt'
      : 'streak-flame');

  return (
    <View
      pointerEvents="none"
      style={[
        styles.overlay,
        isFullCenter ? styles.centerOverlay : styles.topOverlay,
      ]}
    >
      {/* Pulse ring for Cheer/Push & XP */}
      {!reducedMotion && (
        <Animated.View
          style={[
            styles.pulseRing,
            { borderColor: event.kind === 'cheer' ? colors.orchid : colors.lime },
            ringStyle,
          ]}
        />
      )}

      {/* Flying stars toward XP strip */}
      {!reducedMotion && (event.xp ?? 0) > 0 && (
        <Animated.View style={[styles.starsRow, starStyle]}>
          <Star size={14} color={colors.lime} fill={colors.lime} />
          <Star size={18} color={colors.orchid} fill={colors.orchid} />
          <Star size={14} color={colors.lavender} fill={colors.lavender} />
        </Animated.View>
      )}

      {/* Confetti dots for Level Up */}
      {isFullCenter && !reducedMotion && (
        <View style={styles.confettiBox}>
          {[colors.lime, colors.orchid, colors.lavender, colors.lime, colors.orchid, colors.lavender].map(
            (c, i) => (
              <Animated.View
                key={i}
                entering={ZoomIn.delay(i * 45).duration(280)}
                style={[
                  styles.confettiPiece,
                  {
                    backgroundColor: c,
                    transform: [{ rotate: `${(i * 37) % 90}deg` }],
                  },
                ]}
              />
            )
          )}
        </View>
      )}

      {isFullCenter ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(200)}
          style={[styles.centerCard, slapStyle]}
        >
          <DieCutSticker id={sticker} size={118} tiltDeg={-6} label={event.title} />
          {event.xp ? (
            <View style={[styles.xpBadge, { backgroundColor: colors.lime }]}>
              <Sparkles size={14} color={colors.deepPurple} />
              <Text style={[TYPOGRAPHY.monoMd, { color: colors.deepPurple }]}>
                +{displayXp} XP
              </Text>
            </View>
          ) : null}
        </Animated.View>
      ) : (
        <Animated.View
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(180)}
          style={[
            styles.toastPill,
            {
              backgroundColor: colors.card,
              borderColor: event.kind === 'cheer' ? colors.orchid : colors.lime,
            },
          ]}
        >
          <View
            style={[
              styles.toastBadge,
              { backgroundColor: event.kind === 'cheer' ? colors.orchid : colors.lime },
            ]}
          >
            <Sparkles size={13} color={colors.deepPurple} />
          </View>
          <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]} numberOfLines={1}>
            {event.title}
          </Text>
          {(event.xp ?? 0) > 0 && (
            <View style={[styles.xpMini, { backgroundColor: colors.lime }]}>
              <Text style={[TYPOGRAPHY.monoSm, { color: colors.deepPurple }]}>
                +{displayXp} XP
              </Text>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    zIndex: 999,
  },
  topOverlay: {
    justifyContent: 'flex-start',
    paddingTop: 72,
    paddingHorizontal: 20,
  },
  centerOverlay: {
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  pulseRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
  },
  starsRow: {
    position: 'absolute',
    top: 56,
    flexDirection: 'row',
    gap: 18,
  },
  confettiBox: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  confettiPiece: {
    width: 10,
    height: 16,
    borderRadius: 3,
  },
  centerCard: {
    alignItems: 'center',
    gap: 10,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.md,
  },
  toastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.lg,
    borderWidth: 0.75,
  },
  toastBadge: {
    width: 26,
    height: 26,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpMini: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.sm,
  },
});
