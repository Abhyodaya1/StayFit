import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { COLORS, RADII } from '../theme';
import { GlassPill } from './glass';

export type MuscleGroup = 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'back' | 'core' | 'legs';

export function BodyMap({
  selected,
  onToggleMuscle,
  interactive = false,
  height = 175,
}: {
  selected: MuscleGroup[];
  onToggleMuscle?: (m: MuscleGroup) => void;
  interactive?: boolean;
  height?: number;
}) {
  const has = (m: MuscleGroup) => selected.includes(m);

  const handlePress = (m: MuscleGroup) => {
    if (!interactive || !onToggleMuscle) return;
    Haptics.selectionAsync().catch(() => {});
    onToggleMuscle(m);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.svgBox, { height }]}>
        <Svg width="100%" height="100%" viewBox="0 0 260 155">
          {/* FRONT */}
          <G transform="translate(34, 6)">
            <Circle cx="34" cy="14" r="9" stroke={COLORS.mutedText} strokeWidth="1.5" fill="none" />
            <Path
              d="M16 28 L52 28 L58 64 L52 66 L48 42 L48 80 L48 124 L38 124 L36 86 L32 86 L30 124 L20 124 L20 80 L20 42 L16 66 L10 64 Z"
              stroke={COLORS.mutedText}
              strokeWidth="1.4"
              fill="none"
            />
            <Path
              d="M22 33 Q28 31 33 35 L33 45 Q26 47 21 42 Z"
              fill={has('chest') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('chest')}
            />
            <Path
              d="M46 33 Q40 31 35 35 L35 45 Q42 47 47 42 Z"
              fill={has('chest') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('chest')}
            />
            <Circle
              cx="16"
              cy="34"
              r="5"
              fill={has('shoulders') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('shoulders')}
            />
            <Circle
              cx="52"
              cy="34"
              r="5"
              fill={has('shoulders') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('shoulders')}
            />
            <Rect
              x="12"
              y="41"
              width="5"
              height="14"
              rx="2"
              fill={has('biceps') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('biceps')}
            />
            <Rect
              x="51"
              y="41"
              width="5"
              height="14"
              rx="2"
              fill={has('biceps') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('biceps')}
            />
            <Rect
              x="27"
              y="48"
              width="14"
              height="24"
              rx="3"
              fill={has('core') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('core')}
            />
            <Path
              d="M21 82 L31 82 L30 110 L22 110 Z"
              fill={has('legs') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('legs')}
            />
            <Path
              d="M37 82 L47 82 L46 110 L38 110 Z"
              fill={has('legs') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('legs')}
            />
            <SvgText x="34" y="141" textAnchor="middle" fill={COLORS.mutedText} fontSize="9" fontWeight="600">
              FRONT
            </SvgText>
          </G>

          {/* BACK */}
          <G transform="translate(158, 6)">
            <Circle cx="34" cy="14" r="9" stroke={COLORS.mutedText} strokeWidth="1.5" fill="none" />
            <Path
              d="M16 28 L52 28 L58 64 L52 66 L48 42 L48 80 L48 124 L38 124 L36 86 L32 86 L30 124 L20 124 L20 80 L20 42 L16 66 L10 64 Z"
              stroke={COLORS.mutedText}
              strokeWidth="1.4"
              fill="none"
            />
            <Path
              d="M22 33 L33 37 L33 58 L23 52 Z"
              fill={has('back') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('back')}
            />
            <Path
              d="M46 33 L35 37 L35 58 L45 52 Z"
              fill={has('back') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('back')}
            />
            <Path
              d="M12 38 L17 39 L15 55 L10 54 Z"
              fill={has('triceps') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('triceps')}
            />
            <Path
              d="M56 38 L51 39 L53 55 L58 54 Z"
              fill={has('triceps') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('triceps')}
            />
            <Path
              d="M21 82 L31 82 L30 110 L22 110 Z"
              fill={has('legs') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('legs')}
            />
            <Path
              d="M37 82 L47 82 L46 110 L38 110 Z"
              fill={has('legs') ? COLORS.champagneGold : COLORS.glassBlankNeutral}
              onPress={() => handlePress('legs')}
            />
            <SvgText x="34" y="141" textAnchor="middle" fill={COLORS.mutedText} fontSize="9" fontWeight="600">
              BACK
            </SvgText>
          </G>
        </Svg>
      </View>

      {interactive && (
        <View style={styles.chipRow}>
          {(['chest', 'back', 'legs', 'shoulders', 'biceps', 'triceps', 'core'] as MuscleGroup[]).map((m) => (
            <GlassPill
              key={m}
              label={m.charAt(0).toUpperCase() + m.slice(1)}
              active={has(m)}
              onPress={() => handlePress(m)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  svgBox: {
    width: '100%',
    borderRadius: RADII.md,
    backgroundColor: COLORS.abyssalTeal,
    borderWidth: 1,
    borderColor: COLORS.neutralBorder,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
