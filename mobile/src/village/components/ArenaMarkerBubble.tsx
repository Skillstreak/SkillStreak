import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { ArenaSummaryDto } from '../villageTypes';

export interface ArenaMarkerBubbleProps {
  summary: ArenaSummaryDto;
  onPress?: () => void;
}

/**
 * Floating Activity Badge (ArenaMarkerBubble) for Village 2D (I-004 v4).
 *
 * Implements Child Safety Requirement Ä1 (k-anonymity):
 * - If activeNow is null (fewer than 5 active players right now):
 *   Never displays unsafe numbers or strings like "< 5".
 *   Strictly renders the calming neutral fallback badge: "🌱 Lugnt i arenan".
 * - If activeToday is null (fewer than 10 active players today):
 *   Displays "🌟 Nystartad idag" instead of a raw number.
 * - If isOwn is true, displays the golden "⭐ DITT LAG" banner.
 */
export const ArenaMarkerBubble = React.memo(function ArenaMarkerBubble({
  summary,
  onPress,
}: ArenaMarkerBubbleProps) {
  const isBelowThresholdNow = summary.activeNow === null;
  const isBelowThresholdToday = summary.activeToday === null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Aktivitetsindikator för ${summary.name}`}
      accessibilityHint="Visar information om arenan"
      style={({ pressed }) => [
        styles.bubbleContainer,
        pressed && styles.bubblePressed,
      ]}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
    >
      <View style={styles.bubbleHeader}>
        <Text style={styles.arenaNameText} numberOfLines={1}>
          {summary.name}
        </Text>
        {summary.isOwn && (
          <View style={styles.ownTeamBadge}>
            <Text style={styles.ownTeamText}>⭐ DITT LAG</Text>
          </View>
        )}
      </View>

      <View style={styles.bubbleStatsRow}>
        {isBelowThresholdNow ? (
          <View style={styles.calmBadge}>
            <Text style={styles.calmBadgeText}>🌱 Lugnt i arenan</Text>
          </View>
        ) : (
          <View style={styles.activeRow}>
            <Text style={styles.activeNowText}>
              ⚡ <Text style={styles.boldNumber}>{summary.activeNow}</Text> nu
            </Text>
            <Text style={styles.statSeparator}>·</Text>
            <Text style={styles.activeTodayText}>
              {isBelowThresholdToday ? (
                '🌟 Nystartad idag'
              ) : (
                <>
                  <Text style={styles.boldNumber}>{summary.activeToday}</Text> idag
                </>
              )}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  bubbleContainer: {
    backgroundColor: '#1B1B3A',
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
    minWidth: 160,
    alignItems: 'center',
  },
  bubblePressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  bubbleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  arenaNameText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  ownTeamBadge: {
    backgroundColor: colors.gold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ownTeamText: {
    color: '#1B1B3A',
    fontFamily: fonts.headingBold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  bubbleStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activeNowText: {
    color: colors.gold,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  activeTodayText: {
    color: '#D8CDB8',
    fontFamily: fonts.body,
    fontSize: 11,
  },
  boldNumber: {
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
  },
  statSeparator: {
    color: '#6F6F9D',
    fontSize: 11,
  },
  calmBadge: {
    backgroundColor: 'rgba(61, 170, 107, 0.2)',
    borderColor: '#3DAA6B',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  calmBadgeText: {
    color: '#89E4AE',
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
});
