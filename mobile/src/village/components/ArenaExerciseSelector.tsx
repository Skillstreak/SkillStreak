import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { HomeDrillDto } from '../villageTypes';

export interface ArenaExerciseSelectorProps {
  drills: HomeDrillDto[];
  selectedDrillId: string;
  onSelectDrill: (drillId: string) => void;
}

/**
 * ArenaExerciseSelector (I-004 v4 / I-010)
 *
 * Horizontal selector pills allowing quick toggling between the 2 arena home drills (0-5 min).
 */
export const ArenaExerciseSelector = React.memo(function ArenaExerciseSelector({
  drills,
  selectedDrillId,
  onSelectDrill,
}: ArenaExerciseSelectorProps) {
  if (drills.length <= 1) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {drills.map((drill, index) => {
          const isSelected = drill.id === selectedDrillId;
          return (
            <Pressable
              key={drill.id}
              onPress={() => onSelectDrill(drill.id)}
              style={[
                styles.badge,
                isSelected && styles.badgeSelected,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Övning ${index + 1}: ${drill.title}, ${drill.durationMinutes} minuter`}
            >
              <Text style={styles.badgeIndex}>#{index + 1}</Text>
              <Text
                style={[
                  styles.badgeTitle,
                  isSelected && styles.badgeTitleSelected,
                ]}
                numberOfLines={1}
              >
                {drill.title}
              </Text>
              <View style={[styles.durationPill, isSelected && styles.durationPillSelected]}>
                <Text style={[styles.durationText, isSelected && styles.durationTextSelected]}>
                  {drill.durationMinutes}m
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  scrollContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E3C',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    gap: 6,
  },
  badgeSelected: {
    backgroundColor: 'rgba(255, 184, 0, 0.16)',
    borderColor: colors.gold,
  },
  badgeIndex: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  badgeTitle: {
    color: '#D8D8E8',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    maxWidth: 160,
  },
  badgeTitleSelected: {
    color: '#FFFFFF',
  },
  durationPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  durationPillSelected: {
    backgroundColor: colors.gold,
  },
  durationText: {
    color: '#D8D8E8',
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  durationTextSelected: {
    color: '#0A0A1E',
  },
});
