import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Check } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { AnimatedTag, CheckmarkDraw, TextDecode } from '../src/components/motion';
import { AccordionGroup } from '../src/components/motion';
import { useAppStore } from '../src/store/useAppStore';

const EQUIP_OPTIONS = ['Barbell', 'Dumbbell', 'Cable', 'Leverage Machine', 'Bodyweight', 'Kettlebell'];

export default function PlacesScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { places, setActivePlace, togglePlaceEquipment } = useAppStore();
  const [openPlaceId, setOpenPlaceId] = useState<string | null>(
    places.find((p) => p.isActive)?.id || places[0]?.id || null
  );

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
              <TextDecode text="My Places" style={TYPOGRAPHY.headlineMd} color={COLORS.softWhite} />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Tap a place to switch active equipment
              </Text>
            </View>
          </View>

          {places.map((p) => (
            <AccordionGroup
              key={p.id}
              title={p.name}
              summary={`${p.subtitle} · ${p.equipment.length} gear`}
              isOpen={openPlaceId === p.id}
              onToggle={() => {
                setOpenPlaceId((cur) => (cur === p.id ? null : p.id));
                setActivePlace(p.id);
              }}
              icon={
                <View style={[styles.checkCircle, p.isActive && styles.checkActive]}>
                  {p.isActive && (
                    <CheckmarkDraw
                      checked={p.isActive}
                      size={14}
                      color={COLORS.abyssalTeal}
                      strokeWidth={3}
                    />
                  )}
                </View>
              }
            >
              <View style={styles.chipWrap}>
                {EQUIP_OPTIONS.map((eq) => {
                  const has = p.equipment.includes(eq);
                  return (
                    <AnimatedTag
                      key={eq}
                      label={`${has ? '✓ ' : '+ '}${eq}`}
                      active={has}
                      onPress={() => togglePlaceEquipment(p.id, eq)}
                    />
                  );
                })}
              </View>
            </AccordionGroup>
          ))}
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
