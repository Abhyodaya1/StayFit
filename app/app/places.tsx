import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Check } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { useAppStore } from '../src/store/useAppStore';

const EQUIP_OPTIONS = ['Barbell', 'Dumbbell', 'Cable', 'Leverage Machine', 'Bodyweight', 'Kettlebell'];

export default function PlacesScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { places, setActivePlace, togglePlaceEquipment } = useAppStore();

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 40,
            gap: cardGap,
          }}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <ArrowLeft size={18} color={COLORS.softWhite} />
            </TouchableOpacity>
            <View>
              <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>My Places</Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Tap a place to switch active equipment
              </Text>
            </View>
          </View>

          {places.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => setActivePlace(p.id)}
              activeOpacity={0.9}
            >
              <GlassCard
                variant={p.isActive ? 'elevated' : 'resting'}
                style={[
                  { padding: cardPadding, gap: 12 },
                  p.isActive ? { borderColor: COLORS.champagneGold } : {},
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.titleLg, { color: COLORS.softWhite }]}>{p.name}</Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>{p.subtitle}</Text>
                  </View>
                  <View style={[styles.checkCircle, p.isActive && styles.checkActive]}>
                    {p.isActive && <Check size={14} color={COLORS.abyssalTeal} strokeWidth={3} />}
                  </View>
                </View>

                <View style={styles.chipWrap}>
                  {EQUIP_OPTIONS.map((eq) => {
                    const has = p.equipment.includes(eq);
                    return (
                      <GlassPill
                        key={eq}
                        label={`${has ? '✓ ' : '+ '}${eq}`}
                        active={has}
                        onPress={() => togglePlaceEquipment(p.id, eq)}
                      />
                    );
                  })}
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.glassBlankNeutral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkActive: { backgroundColor: COLORS.champagneGold },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
