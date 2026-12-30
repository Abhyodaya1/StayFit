import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, Polygon, Rect } from 'react-native-svg';
import { TYPOGRAPHY, useThemeColors } from '../theme';

export type StickerId =
  | 'lifting-bear'
  | 'flexing-kettlebell'
  | 'pr-bolt'
  | 'streak-flame'
  | 'crew-crown'
  | 'hundred-club';

interface StickerProps {
  id: StickerId;
  size?: number;
  tiltDeg?: number;
  locked?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Original die-cut SVG stickers with thick white border, slight tilt,
 * soft shadow, Russian Constructivist diagonals & halftone dot texture.
 */
export function DieCutSticker({
  id,
  size = 96,
  tiltDeg = -5,
  locked = false,
  label,
  style,
}: StickerProps) {
  const colors = useThemeColors();
  const cLime = locked ? '#3A3642' : colors.lime;
  const cOrchid = locked ? '#2E2A36' : colors.orchid;
  const cLavender = locked ? '#454050' : colors.lavender;
  const cPurple = locked ? '#18151E' : colors.deepPurple;
  const cBorder = locked ? 'rgba(247,249,251,0.22)' : '#FFFFFF';

  return (
    <View
      style={[
        styles.wrap,
        {
          transform: [{ rotate: `${tiltDeg}deg` }],
          opacity: locked ? 0.55 : 1,
        },
        style,
      ]}
    >
      <View style={styles.shadowBox}>
        <Svg width={size} height={size} viewBox="0 0 120 120">
          <Defs>
            <Pattern id={`halftone-${id}`} width="6" height="6" patternUnits="userSpaceOnUse">
              <Circle cx="2" cy="2" r="1.1" fill={cPurple} fillOpacity="0.22" />
            </Pattern>
          </Defs>

          {/* Outer Die-Cut White Border + Constructivist Backing */}
          <Polygon
            points="14,22 62,6 112,24 106,96 58,114 10,92"
            fill={cBorder}
            stroke={cBorder}
            strokeWidth={6}
            strokeLinejoin="round"
          />

          {/* Inner Constructivist Base */}
          <Polygon
            points="18,25 62,11 107,27 101,93 58,109 15,89"
            fill={cPurple}
          />

          {/* Bold Constructivist Diagonal Slash */}
          <Polygon points="15,89 107,27 101,56 26,99" fill={cOrchid} fillOpacity={0.85} />
          <Polygon points="18,25 74,14 36,68 15,54" fill={cLavender} fillOpacity={0.28} />
          <Polygon
            points="18,25 62,11 107,27 101,93 58,109 15,89"
            fill={`url(#halftone-${id})`}
          />

          {id === 'lifting-bear' && (
            <G>
              {/* Barbell */}
              <Rect x="16" y="42" width="88" height="6" rx="3" fill={cLime} />
              <Rect x="14" y="34" width="10" height="22" rx="3" fill={cLavender} />
              <Rect x="96" y="34" width="10" height="22" rx="3" fill={cLavender} />
              {/* Geometric Bear Head & Shoulders */}
              <Circle cx="42" cy="48" r="8" fill={cLime} />
              <Circle cx="78" cy="48" r="8" fill={cLime} />
              <Polygon points="36,52 84,52 90,88 30,88" fill={cLime} />
              <Circle cx="60" cy="64" r="17" fill={cLavender} />
              {/* Snout & Eyes */}
              <Polygon points="52,65 68,65 64,74 56,74" fill={cPurple} />
              <Circle cx="52" cy="59" r="2.5" fill={cPurple} />
              <Circle cx="68" cy="59" r="2.5" fill={cPurple} />
              {/* Raised Bear Paws holding bar */}
              <Circle cx="34" cy="45" r="7" fill={cOrchid} />
              <Circle cx="86" cy="45" r="7" fill={cOrchid} />
            </G>
          )}

          {id === 'flexing-kettlebell' && (
            <G>
              {/* Kettlebell Handle */}
              <Path
                d="M42 46 C42 26, 78 26, 78 46"
                stroke={cLavender}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Kettlebell Body */}
              <Circle cx="60" cy="70" r="26" fill={cLime} />
              <Polygon points="44,64 76,64 60,88" fill={cPurple} fillOpacity="0.2" />
              {/* Flexing Geometric Arms */}
              <Path
                d="M34 68 L22 56 L28 42"
                stroke={cOrchid}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <Path
                d="M86 68 L98 56 L92 42"
                stroke={cOrchid}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {/* Determined Eyes + Brow */}
              <Path d="M49 64 L57 67" stroke={cPurple} strokeWidth="3" strokeLinecap="round" />
              <Path d="M71 64 L63 67" stroke={cPurple} strokeWidth="3" strokeLinecap="round" />
              <Circle cx="53" cy="70" r="2.5" fill={cPurple} />
              <Circle cx="67" cy="70" r="2.5" fill={cPurple} />
            </G>
          )}

          {id === 'pr-bolt' && (
            <G>
              <Polygon
                points="66,18 36,64 58,64 50,102 84,54 62,54"
                fill={cLime}
                stroke={cPurple}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <Circle cx="34" cy="34" r="6" fill={cLavender} />
              <Circle cx="86" cy="84" r="5" fill={cOrchid} />
            </G>
          )}

          {id === 'streak-flame' && (
            <G>
              <Path
                d="M60 18 C76 38, 90 54, 84 78 C80 92, 68 98, 60 98 C44 98, 34 86, 36 68 C38 52, 50 40, 60 18 Z"
                fill={cOrchid}
              />
              <Path
                d="M60 44 C70 56, 74 68, 70 82 C67 90, 53 90, 50 82 C46 70, 52 56, 60 44 Z"
                fill={cLime}
              />
              <Circle cx="60" cy="76" r="6" fill={cPurple} />
            </G>
          )}

          {id === 'crew-crown' && (
            <G>
              <Polygon
                points="24,82 28,40 48,58 60,32 72,58 92,40 96,82"
                fill={cLime}
                stroke={cPurple}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <Circle cx="60" cy="28" r="5" fill={cOrchid} />
              <Circle cx="28" cy="36" r="4.5" fill={cLavender} />
              <Circle cx="92" cy="36" r="4.5" fill={cLavender} />
              <Rect x="26" y="84" width="68" height="8" rx="4" fill={cOrchid} />
            </G>
          )}

          {id === 'hundred-club' && (
            <G>
              <Circle cx="60" cy="60" r="32" fill={cLavender} />
              <Circle cx="60" cy="60" r="24" fill={cLime} />
              <Polygon points="60,38 66,54 82,54 69,64 74,80 60,70 46,80 51,64 38,54 54,54" fill={cPurple} />
            </G>
          )}
        </Svg>
      </View>

      {label ? (
        <View style={[styles.tag, { backgroundColor: colors.card, borderColor: cBorder }]}>
          <Text style={[TYPOGRAPHY.labelSm, { color: locked ? colors.muted : colors.text, fontSize: 10 }]}>
            {label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 4,
  },
  shadowBox: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
  },
});
