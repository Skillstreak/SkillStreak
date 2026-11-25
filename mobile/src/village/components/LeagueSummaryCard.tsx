import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import {
  ArenaLeagueResponseDto,
  ArenaSummaryDto,
  LeagueStandingItemDto,
} from '../villageTypes';

export interface LeagueSummaryCardProps {
  summary: ArenaSummaryDto;
  league: ArenaLeagueResponseDto;
  onExploreZones: () => void;
  onClose: () => void;
}

/**
 * Screen 2: League & Arena Summary Card (I-004 v4).
 *
 * Displays aggregated arena activity, Division 3 Mellersta standings
 * with strictly masked team names (Ä3), and primary CTA to explore the 6 field zones.
 */
export const LeagueSummaryCard = React.memo(function LeagueSummaryCard({
  summary,
  league,
  onExploreZones,
  onClose,
}: LeagueSummaryCardProps) {
  const isBelowThresholdNow = summary.activeNow === null;
  const isBelowThresholdToday = summary.activeToday === null;

  const renderStandingRow = ({ item }: { item: LeagueStandingItemDto }) => {
    return (
      <View
        style={[
          styles.standingRow,
          item.isOwnTeam && styles.ownStandingRow,
        ]}
      >
        <Text style={[styles.posText, item.isOwnTeam && styles.ownPosText]}>
          #{item.position}
        </Text>
        <Text
          style={[styles.teamNameText, item.isOwnTeam && styles.ownTeamNameText]}
          numberOfLines={1}
        >
          {item.teamName}
        </Text>
        <Text style={[styles.pointsText, item.isOwnTeam && styles.ownPointsText]}>
          {item.pointsTotal.toLocaleString('sv-SE')} p
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.cardContainer}>
      {/* Top Drag Handle & Close */}
      <View style={styles.topRow}>
        <View style={styles.dragHandle} />
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Stäng ligakort"
          accessibilityHint="Stänger ligakortet och återgår till kartvyn"
          style={styles.closeButton}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </Pressable>
      </View>

      {/* Arena Title & Division */}
      <View style={styles.header}>
        <Text style={styles.divisionSubtitle}>{league.division}</Text>
        <Text style={styles.arenaTitle}>{summary.name}</Text>
      </View>

      {/* Hero Stats Card */}
      <View style={styles.heroBox}>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Aktivitet just nu</Text>
          {isBelowThresholdNow ? (
            <Text style={styles.calmStatText}>🌱 Lugnt i arenan</Text>
          ) : (
            <Text style={styles.goldStatValue}>⚡ {summary.activeNow} aktiva</Text>
          )}
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statCol}>
          <Text style={styles.statLabel}>VM-Guld Pott</Text>
          <Text style={styles.statValue}>
            {summary.totalPoints.toLocaleString('sv-SE')} p
          </Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Idag</Text>
          <Text style={styles.statValue}>
            {isBelowThresholdToday ? '🌟 Nystartad' : `${summary.activeToday} aktiva`}
          </Text>
        </View>
      </View>

      {/* Child Safety Notice */}
      <View style={styles.childSafetyBox}>
        <Text style={styles.childSafetyText}>
          🛡️ Gemensam lagpott mot VM-Guld. Inga enskilda spelare eller profiler visas.
        </Text>
      </View>

      {/* Standings Table */}
      <View style={styles.standingsSection}>
        <Text style={styles.standingsHeader}>Aktuell Ligaställning</Text>
        <FlatList
          data={league.standings.slice(0, 5)}
          keyExtractor={(item) => `${item.position}-${item.teamName}`}
          renderItem={renderStandingRow}
          scrollEnabled={false}
        />
      </View>

      {/* Primary CTA */}
      <Pressable
        onPress={onExploreZones}
        accessibilityRole="button"
        accessibilityLabel={`Utforska övningszoner för ${summary.name}`}
        accessibilityHint="Öppnar interaktiv plan med övningszoner"
        style={styles.primaryCta}
      >
        <Text style={styles.primaryCtaText}>
          {summary.sport === 'FOOTBALL'
            ? 'Utforska övningszoner på planen ➔'
            : `Utforska övningszoner (${summary.name}) ➔`}
        </Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#1E1E38',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderTopWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 16,
  },
  topRow: {
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    top: -4,
    padding: 8,
  },
  closeButtonText: {
    color: '#D8CDB8',
    fontSize: 18,
    fontFamily: fonts.bodyBold,
  },
  header: {
    marginBottom: 16,
  },
  divisionSubtitle: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  arenaTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 22,
    marginTop: 2,
  },
  heroBox: {
    backgroundColor: '#14142B',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  statLabel: {
    color: '#8E8E93',
    fontFamily: fonts.body,
    fontSize: 10,
    marginBottom: 4,
  },
  goldStatValue: {
    color: colors.gold,
    fontFamily: fonts.headingBold,
    fontSize: 13,
  },
  calmStatText: {
    color: '#89E4AE',
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  statValue: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 13,
  },
  childSafetyBox: {
    backgroundColor: 'rgba(40, 40, 82, 0.6)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 14,
  },
  childSafetyText: {
    color: '#D8CDB8',
    fontFamily: fonts.body,
    fontSize: 11,
    textAlign: 'center',
  },
  standingsSection: {
    marginBottom: 16,
  },
  standingsHeader: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    marginBottom: 8,
  },
  standingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 4,
  },
  ownStandingRow: {
    backgroundColor: 'rgba(255, 184, 0, 0.15)',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  posText: {
    color: '#8E8E93',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    width: 26,
  },
  ownPosText: {
    color: colors.gold,
  },
  teamNameText: {
    flex: 1,
    color: '#FFFFFF',
    fontFamily: fonts.body,
    fontSize: 13,
  },
  ownTeamNameText: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
  },
  pointsText: {
    color: '#D8CDB8',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  ownPointsText: {
    color: colors.gold,
  },
  primaryCta: {
    backgroundColor: colors.flame,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.flame,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 15,
  },
});
