import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import {
  ArenaLeagueResponseDto,
  LeagueStandingItemDto,
} from '../villageTypes';

export interface LeagueStandingsListProps {
  league?: ArenaLeagueResponseDto | null;
  totalPoints: number;
  onExploreZones?: () => void;
}

/**
 * Clean League Standings List view for Tab 2 of ArenaDrillSheet (F1/F3).
 *
 * Replaces embedded LeagueSummaryCard to eliminate duplicate drag handles,
 * duplicate close buttons, and nested modal controls.
 * Strictly adheres to child safety (zero PII, masked team names, communal team points).
 */
export const LeagueStandingsList = React.memo(function LeagueStandingsList({
  league,
  totalPoints,
  onExploreZones,
}: LeagueStandingsListProps) {
  const standings = league?.standings?.slice(0, 5) ?? [];

  return (
    <ScrollView
      style={styles.leagueScroll}
      contentContainerStyle={styles.leagueScrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Division Header Box */}
      <View style={styles.leagueHeaderBox}>
        <Text style={styles.leagueDivisionText}>
          {league?.division ?? 'Division 3 Mellersta'}
        </Text>
        <Text style={styles.leaguePointsSummary}>
          Gemensam pott: {totalPoints.toLocaleString('sv-SE')} p
        </Text>
      </View>

      {/* Child Safety Notice (Zero PII, communal team goals) */}
      <View style={styles.childSafetyBox}>
        <Text style={styles.childSafetyText}>
          🛡️ Gemensam lagpott mot VM-Guld. Inga enskilda spelare eller personuppgifter visas.
        </Text>
      </View>

      {/* Standings Table with masked team names */}
      <View style={styles.standingsCard}>
        <Text style={styles.standingsTitle}>Aktuell ligaställning</Text>
        {standings.map((team: LeagueStandingItemDto) => (
          <View
            key={`${team.position}-${team.teamName}`}
            style={[styles.standingRow, team.isOwnTeam && styles.standingRowOwn]}
          >
            <Text style={[styles.standingPos, team.isOwnTeam && styles.standingPosOwn]}>
              #{team.position}
            </Text>
            <Text
              style={[styles.standingName, team.isOwnTeam && styles.standingNameOwn]}
              numberOfLines={1}
            >
              {team.teamName}
            </Text>
            <Text style={[styles.standingPoints, team.isOwnTeam && styles.standingPointsOwn]}>
              {team.pointsTotal.toLocaleString('sv-SE')} p
            </Text>
          </View>
        ))}
      </View>

      {/* Primary CTA to explore pitch zones */}
      {onExploreZones && (
        <Pressable
          onPress={onExploreZones}
          style={({ pressed }) => [
            styles.exploreZonesBtn,
            pressed && styles.exploreZonesBtnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Utforska övningszoner på planen"
          accessibilityHint="Visar interaktiv zonkarta över spelplanens 6 områden"
        >
          <Text style={styles.exploreZonesBtnText}>
            Utforska övningszoner på planen ➔
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  leagueScroll: {
    flex: 1,
  },
  leagueScrollContent: {
    paddingVertical: 14,
    paddingBottom: 32,
    gap: 14,
  },
  leagueHeaderBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  leagueDivisionText: {
    color: colors.gold,
    fontFamily: fonts.headingBold,
    fontSize: 16,
  },
  leaguePointsSummary: {
    color: '#D8D8E8',
    fontFamily: fonts.body,
    fontSize: 13,
    marginTop: 2,
  },
  childSafetyBox: {
    backgroundColor: 'rgba(30, 30, 60, 0.70)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 0, 0.25)',
  },
  childSafetyText: {
    color: '#D8D8E8',
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
  },
  standingsCard: {
    backgroundColor: '#1A1A36',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  standingsTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 15,
    marginBottom: 10,
  },
  standingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  standingRowOwn: {
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 0,
  },
  standingPos: {
    width: 32,
    color: '#8A8AA8',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  standingPosOwn: {
    color: colors.flame,
  },
  standingName: {
    flex: 1,
    color: '#E0E0F0',
    fontFamily: fonts.body,
    fontSize: 13,
  },
  standingNameOwn: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
  },
  standingPoints: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  standingPointsOwn: {
    color: colors.gold,
  },
  exploreZonesBtn: {
    backgroundColor: 'rgba(255, 107, 53, 0.18)',
    borderWidth: 1.5,
    borderColor: colors.flame,
    borderRadius: 14,
    paddingVertical: 14,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreZonesBtnPressed: {
    opacity: 0.85,
    backgroundColor: 'rgba(255, 107, 53, 0.28)',
  },
  exploreZonesBtnText: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 14,
  },
});
