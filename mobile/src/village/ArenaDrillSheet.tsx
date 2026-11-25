import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { ArenaExerciseSelector } from './components/ArenaExerciseSelector';
import { DrillCardView } from './components/DrillCardView';
import { LeagueSummaryCard } from './components/LeagueSummaryCard';
import { getDrillsForArena } from './constants/villageDrillsData';
import { SportMascot } from './SportMascot';
import { getMockLeagueForSport } from './villageMockData';
import { ArenaDrillSheetProps, HomeDrillDto } from './villageTypes';

export type SnapPoint = 'closed' | 'compact' | 'expanded';

/**
 * ArenaDrillSheet (I-004 v4 / I-010)
 *
 * Interactive Arena Bottom Sheet for Skillstreak Village with snap points:
 * - 0% (closed): Translated off-screen.
 * - 48% (compact): Initial presentation upon arena selection.
 * - 90% (expanded): Full drill instructions, safety warnings, and start timer CTA.
 *
 * Enforces child safety:
 * - Zero PII, k-anonymity (k >= 5 for activeNow, k >= 10 for activeToday).
 * - 6-second safety countdown lock on drill start button.
 * - RestBanner for daily 60-min cap with MDR skäl 19 health safety sheet.
 */
export function ArenaDrillSheet({
  visible,
  arenaId,
  arenaSummary,
  dailyMinutesAlreadyLogged = 0,
  onStartDrillTimer,
  onExploreZones,
  onClose,
}: ArenaDrillSheetProps) {
  const { t } = useTranslation('village');
  const { height: screenHeight } = useWindowDimensions();

  const [activeTab, setActiveTab] = useState<'drills' | 'league'>('drills');
  const [selectedDrillId, setSelectedDrillId] = useState<string | null>(null);
  const [currentSnap, setCurrentSnap] = useState<SnapPoint>('closed');

  // Heights for snap points
  const compactHeight = Math.round(screenHeight * 0.48);
  const expandedHeight = Math.round(screenHeight * 0.90);

  // Animated translation along Y axis: 0 is expanded (or relative to sheet container)
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  // Drills for current arena
  const drills = useMemo(() => {
    if (!arenaId) return [];
    return getDrillsForArena(arenaId, arenaSummary?.sport);
  }, [arenaId, arenaSummary?.sport]);

  // Set default selected drill
  useEffect(() => {
    if (drills.length > 0 && (!selectedDrillId || !drills.some((d) => d.id === selectedDrillId))) {
      setSelectedDrillId(drills[0].id);
    }
  }, [drills, selectedDrillId]);

  // Animation helper
  const animateToSnap = useCallback(
    (snap: SnapPoint, callback?: () => void) => {
      let targetTranslateY = screenHeight;
      let targetOpacity = 0;

      if (snap === 'compact') {
        targetTranslateY = screenHeight - compactHeight;
        targetOpacity = 1;
      } else if (snap === 'expanded') {
        targetTranslateY = screenHeight - expandedHeight;
        targetOpacity = 1;
      }

      setCurrentSnap(snap);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: targetTranslateY,
          friction: 8,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: targetOpacity,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (snap === 'closed' && callback) {
          callback();
        }
      });
    },
    [backdropOpacity, compactHeight, expandedHeight, screenHeight, translateY]
  );

  // Handle open / close transitions when visible prop changes
  useEffect(() => {
    if (visible && arenaId) {
      animateToSnap('compact');
    } else {
      animateToSnap('closed');
    }
  }, [visible, arenaId, animateToSnap]);

  // Handle user drag on the handle bar
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dy < -40) {
            // Dragged upwards -> expand to 90%
            animateToSnap('expanded');
          } else if (gestureState.dy > 60) {
            // Dragged downwards
            if (currentSnap === 'expanded') {
              animateToSnap('compact');
            } else {
              animateToSnap('closed', onClose);
            }
          }
        },
      }),
    [animateToSnap, currentSnap, onClose]
  );

  const handleSelectDrill = useCallback((drillId: string) => {
    setSelectedDrillId(drillId);
    // Automatically expand to 90% so the user sees full instructions & safety
    animateToSnap('expanded');
  }, [animateToSnap]);

  const toggleSnap = useCallback(() => {
    if (currentSnap === 'compact') {
      animateToSnap('expanded');
    } else {
      animateToSnap('compact');
    }
  }, [animateToSnap, currentSnap]);

  const handleBackdropPress = useCallback(() => {
    animateToSnap('closed', onClose);
  }, [animateToSnap, onClose]);

  const currentDrill: HomeDrillDto | undefined = useMemo(() => {
    return drills.find((d) => d.id === selectedDrillId) ?? drills[0];
  }, [drills, selectedDrillId]);

  const mockLeague = useMemo(() => {
    if (!arenaSummary) return null;
    return getMockLeagueForSport(arenaSummary.sport);
  }, [arenaSummary]);

  if (!visible || !arenaId || !arenaSummary) {
    return null;
  }

  const isBelowThresholdNow = arenaSummary.activeNow === null;
  const isBelowThresholdToday = arenaSummary.activeToday === null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Semi-transparent Backdrop */}
      <Animated.View
        style={[
          styles.backdrop,
          {
            opacity: backdropOpacity,
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleBackdropPress}
          accessibilityRole="button"
          accessibilityLabel={t('common.close', 'Stäng arenakort')}
        />
      </Animated.View>

      {/* Sliding Sheet Panel */}
      <Animated.View
        style={[
          styles.sheetContainer,
          {
            height: expandedHeight,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Drag Handle & Top Controls */}
        <View style={styles.topHandleBar} {...panResponder.panHandlers}>
          <Pressable
            onPress={toggleSnap}
            style={styles.dragHandleTouch}
            accessibilityRole="button"
            accessibilityLabel={
              currentSnap === 'compact'
                ? 'Expandera övningskort'
                : 'Minimera övningskort'
            }
          >
            <View style={styles.dragHandle} />
          </Pressable>
          <Pressable
            onPress={() => animateToSnap('closed', onClose)}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel={t('common.close', 'Stäng')}
            accessibilityHint="Stänger arenakortet och återgår till kartan"
          >
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>
        </View>

        {/* Arena Header with Mascot and K-Anonymity Stats */}
        <View style={styles.arenaHeader}>
          <SportMascot sport={arenaSummary.sport.toLowerCase()} height={54} />
          <View style={styles.headerInfo}>
            <Text style={styles.arenaTitle}>{arenaSummary.name}</Text>
            <View style={styles.statusRow}>
              <Text style={styles.activityStatus}>
                {isBelowThresholdNow
                  ? t('arenaDrill.calmNow', '🌱 Lugnt i arenan')
                  : t('arenaDrill.activeNow', {
                      count: arenaSummary.activeNow ?? 0,
                      defaultValue: `⚡ ${arenaSummary.activeNow} aktiva just nu`,
                    })}
              </Text>
              <Text style={styles.statusDivider}>·</Text>
              <Text style={styles.todayStatus}>
                {isBelowThresholdToday
                  ? t('arenaDrill.newToday', '🌟 Nystartad idag')
                  : t('arenaDrill.activeToday', {
                      count: arenaSummary.activeToday ?? 0,
                      defaultValue: `🌟 ${arenaSummary.activeToday} aktiva idag`,
                    })}
              </Text>
            </View>
          </View>
        </View>

        {/* Tabs: Drills vs League */}
        <View style={styles.tabBar}>
          <Pressable
            style={[styles.tabItem, activeTab === 'drills' && styles.tabItemActive]}
            onPress={() => setActiveTab('drills')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'drills' }}
          >
            <Text style={[styles.tabText, activeTab === 'drills' && styles.tabTextActive]}>
              🏃 {t('arenaDrill.tabHomeTraining', 'Träna hemma')} ({drills.length})
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabItem, activeTab === 'league' && styles.tabItemActive]}
            onPress={() => setActiveTab('league')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'league' }}
          >
            <Text style={[styles.tabText, activeTab === 'league' && styles.tabTextActive]}>
              🏆 {t('arenaDrill.tabLeague', 'Division 3 (Liga)')}
            </Text>
          </Pressable>
        </View>

        {/* Tab Content */}
        {activeTab === 'drills' ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Quick Drill Selector Pills */}
            <ArenaExerciseSelector
              drills={drills}
              selectedDrillId={selectedDrillId ?? drills[0]?.id ?? ''}
              onSelectDrill={handleSelectDrill}
            />

            {/* Drill Detail Card with Safety 6s Countdown & Start Button */}
            {currentDrill && (
              <DrillCardView
                drill={currentDrill}
                dailyMinutesAlreadyLogged={dailyMinutesAlreadyLogged}
                onStartTimer={() => onStartDrillTimer(currentDrill)}
              />
            )}
          </ScrollView>
        ) : (
          <View style={styles.leagueContainer}>
            {mockLeague && (
              <LeagueSummaryCard
                summary={arenaSummary}
                league={mockLeague}
                onExploreZones={onExploreZones ?? (() => {})}
                onClose={() => animateToSnap('closed', onClose)}
              />
            )}
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 25, 0.45)',
  },
  sheetContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#12122A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  topHandleBar: {
    paddingVertical: 10,
    alignItems: 'center',
    position: 'relative',
  },
  dragHandleTouch: {
    paddingVertical: 6,
    paddingHorizontal: 24,
  },
  dragHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.30)',
  },
  closeBtn: {
    position: 'absolute',
    right: 4,
    top: 6,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 16,
    lineHeight: 18,
  },
  arenaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 10,
  },
  headerInfo: {
    flex: 1,
  },
  arenaTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 19,
    lineHeight: 24,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  activityStatus: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  statusDivider: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 12,
  },
  todayStatus: {
    color: '#A0A0C0',
    fontFamily: fonts.body,
    fontSize: 12,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1A1A36',
    borderRadius: 14,
    padding: 4,
    marginBottom: 10,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabItemActive: {
    backgroundColor: colors.gold,
  },
  tabText: {
    color: '#A0A0C0',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  tabTextActive: {
    color: '#0A0A1E',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  leagueContainer: {
    flex: 1,
    paddingTop: 8,
  },
});
