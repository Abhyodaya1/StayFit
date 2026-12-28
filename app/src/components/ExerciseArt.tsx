import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Dumbbell } from 'lucide-react-native';
import { COLORS, RADII } from '../theme';
import exerciseArtData from '../data/exerciseArt.json';

const ART_MAP = exerciseArtData as Record<string, string[]>;

/**
 * Animated vector exercise demo ported from GymMane's assets/art/*.txt
 */
export function ExerciseArt({
  slug,
  height = 160,
  live = true,
}: {
  slug?: string;
  height?: number;
  live?: boolean;
}) {
  const frames = slug ? ART_MAP[slug] : undefined;
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    setFrameIdx(0);
    if (!live || !frames || frames.length <= 1) return;
    const intervalMs = Math.max(120, Math.round(1560 / frames.length));
    const timer = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [slug, live, frames?.length]);

  if (!frames || frames.length === 0) {
    return (
      <View style={[styles.box, { height }]}>
        <Dumbbell size={36} color={COLORS.champagneGold} />
      </View>
    );
  }

  return (
    <View style={[styles.box, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet">
        <Path d={frames[frameIdx] || frames[0]} fill={COLORS.champagneGold} fillRule="evenodd" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    borderRadius: RADII.md,
    backgroundColor: COLORS.abyssalTeal,
    borderWidth: 1,
    borderColor: COLORS.neutralBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 8,
  },
});
