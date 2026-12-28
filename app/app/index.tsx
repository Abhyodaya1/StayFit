import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dumbbell, Flame } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';

export default function IndexScreen() {
  const { pagePadding, cardPadding, cardGap, isCompact } = useResponsive();

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 16,
            paddingBottom: 40,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text
              style={[
                isCompact ? TYPOGRAPHY.displayLgMobile : TYPOGRAPHY.headlineLg,
                { color: COLORS.softWhite },
              ]}
            >
              Today
            </Text>
            <GlassPill
              label="Smoked Glass Ready"
              active
              icon={<Flame size={14} color={COLORS.abyssalTeal} />}
            />
          </View>

          <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
            <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>
              STEP 2 · SCAFFOLD &amp; THEME
            </Text>
            <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>
              GymMane Offline Port
            </Text>
            <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.mutedText }]}>
              4-color Smoked Glassmorphism palette, Space Grotesk / Inter / JetBrains Mono typography, and responsive primitives verified.
            </Text>
            <GlassButton
              label="Next: Local SQLite Backend"
              icon={<Dumbbell size={16} color={COLORS.abyssalTeal} />}
              onPress={() => {}}
            />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
