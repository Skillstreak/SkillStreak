import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { ArenaFieldZoneDto } from '../villageTypes';

export interface ArenaFieldZonesProps {
  zones: ArenaFieldZoneDto[];
  selectedZoneId?: number;
  title?: string;
  noticeText?: string;
  onSelectZone: (zone: ArenaFieldZoneDto) => void;
  onClose: () => void;
}

/**
 * Screen 3: Football Pitch with 6 Interactive Exercise Zones (I-004 v4).
 *
 * Renders the top-down football field with regulation markings and
 * overlays the 6 zones (Finter, Passning, Avslut, etc.).
 *
 * Implements F2: Internal `selectedId` state allows users to tap zones to
 * preview information in the bottom panel before clicking "Öppna övning".
 * Implements F3: Full accessibility labels and roles on all interactive zones.
 * Implements F5: Dynamic title and notice for non-football arenas.
 */
export const ArenaFieldZones = React.memo(function ArenaFieldZones({
  zones,
  selectedZoneId = 2,
  title,
  noticeText,
  onSelectZone,
  onClose,
}: ArenaFieldZonesProps) {
  const [selectedId, setSelectedId] = useState<number>(selectedZoneId);
  const selectedZone = zones.find((z) => z.id === selectedId) ?? zones[0];

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={onClose}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Tillbaka till arenakartan"
          accessibilityHint="Stänger övningszonerna och återgår till kartan"
        >
          <Text style={styles.backButtonText}>← Tillbaka</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{title ?? 'Fotbollsplanens 6 zoner'}</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Optional stage 2 notice for other sports (F5) */}
      {noticeText ? (
        <View style={styles.noticeBanner}>
          <Text style={styles.noticeBannerText}>{noticeText}</Text>
        </View>
      ) : null}

      {/* Pitch Frame */}
      <View style={styles.pitchContainer}>
        {/* SVG Football Field Background */}
        <Svg width="100%" height="100%" viewBox="0 0 340 440" style={StyleSheet.absoluteFill}>
          {/* Grass Field */}
          <Rect x="0" y="0" width="340" height="440" rx="18" fill="#2E8B57" />

          {/* Field Striping */}
          <Rect x="0" y="44" width="340" height="44" fill="#287E4F" opacity="0.4" />
          <Rect x="0" y="132" width="340" height="44" fill="#287E4F" opacity="0.4" />
          <Rect x="0" y="220" width="340" height="44" fill="#287E4F" opacity="0.4" />
          <Rect x="0" y="308" width="340" height="44" fill="#287E4F" opacity="0.4" />
          <Rect x="0" y="396" width="340" height="44" fill="#287E4F" opacity="0.4" />

          {/* Outer Boundary */}
          <Rect
            x="14"
            y="14"
            width="312"
            height="412"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          {/* Halfway line */}
          <Line x1="14" y1="220" x2="326" y2="220" stroke="#FFFFFF" strokeWidth="2" />

          {/* Center Circle */}
          <Circle cx="170" cy="220" r="42" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <Circle cx="170" cy="220" r="3" fill="#FFFFFF" />

          {/* Top Penalty Box */}
          <Rect x="76" y="14" width="188" height="64" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <Rect x="118" y="14" width="104" height="24" fill="none" stroke="#FFFFFF" strokeWidth="2" />

          {/* Bottom Penalty Box */}
          <Rect x="76" y="362" width="188" height="64" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <Rect x="118" y="402" width="104" height="24" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        </Svg>

        {/* 6 Overlay Interactive Zones */}
        {zones.map((zone) => {
          const isSelected = zone.id === selectedId;
          return (
            <Pressable
              key={zone.id}
              onPress={() => setSelectedId(zone.id)}
              accessibilityRole="button"
              accessibilityLabel={`${zone.name}: ${zone.drillTitle}`}
              accessibilityHint="Väljer denna zon för att förhandsgranska övningen"
              style={[
                styles.zonePressable,
                {
                  left: `${zone.relativeX * 100}%`,
                  top: `${zone.relativeY * 100}%`,
                  width: `${zone.relativeWidth * 100}%`,
                  height: `${zone.relativeHeight * 100}%`,
                },
                isSelected && styles.zoneSelected,
              ]}
            >
              <View
                style={[
                  styles.zoneBadge,
                  isSelected && styles.zoneBadgeSelected,
                ]}
              >
                <Text
                  style={[
                    styles.zoneBadgeText,
                    isSelected && styles.zoneBadgeTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  {zone.name}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Bottom Selected Zone Preview Panel */}
      {selectedZone && (
        <View style={styles.bottomInfoPanel}>
          <View style={styles.infoTextCol}>
            <Text style={styles.selectedZoneSubtitle}>Vald övningszon</Text>
            <Text style={styles.selectedZoneTitle}>{selectedZone.name}</Text>
            <Text style={styles.selectedZoneDesc} numberOfLines={2}>
              {selectedZone.description}
            </Text>
          </View>
          <Pressable
            onPress={() => onSelectZone(selectedZone)}
            accessibilityRole="button"
            accessibilityLabel={`Öppna övning: ${selectedZone.drillTitle}`}
            accessibilityHint="Startar vald övning"
            style={styles.openDrillButton}
          >
            <Text style={styles.openDrillButtonText}>Öppna övning</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#14142B',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  noticeBanner: {
    backgroundColor: 'rgba(255, 184, 0, 0.15)',
    borderColor: 'rgba(255, 184, 0, 0.4)',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
    alignItems: 'center',
  },
  noticeBannerText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: '#FFD700',
    textAlign: 'center',
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 16,
  },
  pitchContainer: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  zonePressable: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 10,
    padding: 6,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  zoneSelected: {
    borderColor: colors.gold,
    borderWidth: 2.5,
    borderStyle: 'solid',
    backgroundColor: 'rgba(255, 184, 0, 0.22)',
  },
  zoneBadge: {
    backgroundColor: 'rgba(27, 27, 58, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    maxWidth: '96%',
  },
  zoneBadgeSelected: {
    backgroundColor: colors.gold,
  },
  zoneBadgeText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    textAlign: 'center',
  },
  zoneBadgeTextSelected: {
    color: '#1B1B3A',
  },
  bottomInfoPanel: {
    backgroundColor: '#1E1E38',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  infoTextCol: {
    flex: 1,
    marginRight: 12,
  },
  selectedZoneSubtitle: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  selectedZoneTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 15,
    marginVertical: 2,
  },
  selectedZoneDesc: {
    color: '#D8CDB8',
    fontFamily: fonts.body,
    fontSize: 11,
  },
  openDrillButton: {
    backgroundColor: colors.flame,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  openDrillButtonText: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 13,
  },
});
