import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  ARENA_NODES,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  FIELD_ZONES_FOOTBALL,
  getCenterTranslation,
  getPanBounds,
  VIEWPORT_CONFIG,
  VM_TORGET_NODE,
} from './constants/mapCoordinates';
import {
  getMockFieldZones,
  getMockLeagueForSport,
  MOCK_AMBIENT_RUNNERS,
  MOCK_VILLAGE_OVERVIEW,
} from './villageMockData';
import {
  ArenaFieldZoneDto,
  ArenaSummaryDto,
  HomeDrillDto,
  VillageOverviewResponseDto,
} from './villageTypes';
import { AmbientRunnerLayer } from './components/AmbientRunnerLayer';
import { ArenaFieldZones } from './components/ArenaFieldZones';
import { ArenaNode } from './components/ArenaNode';
import { ArenaDrillSheet } from './ArenaDrillSheet';
import { TrainingTimerModal } from './TrainingTimerModal';
import { TimerFinishDialog } from './TimerFinishDialog';
import { Village3DView } from './Village3DView';

export interface VillageMapViewProps {
  /** Full village overview DTO with all arena summaries. */
  overview?: VillageOverviewResponseDto;
  /** Navigation callback back to HomeScreen / AppHeader. */
  onBack?: () => void;
  /** Callback to trigger quick training session / timer sheet. */
  onTrainNow?: () => void;
  /** Callback when user selects an exercise zone on the field. */
  onSelectZoneDrill?: (zone: ArenaFieldZoneDto) => void;
  /** Whether the user has already logged a workout today. */
  alreadyLoggedToday?: boolean;
  /** Daily accumulated training minutes logged today. */
  dailyMinutesAlreadyLogged?: number;
  /** Optional toggle to switch to card list view mode. */
  onToggleViewMode?: () => void;
}

/**
 * Skillstreak Village 2D Panning Map View (I-004 v4).
 *
 * Implements:
 * 1. 2D panning and zooming within a virtual 2400x1600 px canvas via PanResponder & Animated.
 * 2. Visual rendering of the 10 sports arenas with transparent Retina mascots and click handling.
 * 3. Camera fly-in centering and focus zoom when an arena is selected.
 * 4. Integration with AppHeader via back navigation and motivational training banner.
 * 5. Screen 2 (LeagueSummaryCard) and Screen 3 (ArenaFieldZones) overlays.
 *
 * Architectural Note on PanResponder vs. react-native-reanimated (F4):
 * PanResponder with useNativeDriver: false operates on the JavaScript thread.
 * For the Skillstreak Village 2D MVP (2400x1600 px virtual canvas with 11 nodes),
 * PanResponder was chosen to eliminate external native binary dependencies and provide
 * immediate zero-config testing in Expo Go / simulator without complex native builds.
 * In Etapp 2 (prior to wide public release), PanResponder will be migrated to
 * react-native-gesture-handler and react-native-reanimated worklets running on the
 * native UI thread (direct 60/120 fps transformation).
 */
export const VillageMapView = React.memo(function VillageMapView({
  overview = MOCK_VILLAGE_OVERVIEW,
  onBack,
  onTrainNow,
  onSelectZoneDrill,
  alreadyLoggedToday = false,
  dailyMinutesAlreadyLogged,
  onToggleViewMode,
}: VillageMapViewProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Selected arena & screen state
  const [selectedArenaId, setSelectedArenaId] = useState<string | null>(null);
  const [showZonesScreen, setShowZonesScreen] = useState<boolean>(false);
  const [currentScaleValue, setCurrentScaleValue] = useState<number>(VIEWPORT_CONFIG.defaultScale);
  const [is3DMode, setIs3DMode] = useState<boolean>(false);

  // Active home exercise timer & finish dialog states (I-010)
  const [activeTimerDrill, setActiveTimerDrill] = useState<HomeDrillDto | null>(null);
  const [dailyMinutesLogged, setDailyMinutesLogged] = useState<number>(
    dailyMinutesAlreadyLogged ?? (alreadyLoggedToday ? 60 : 0)
  );
  const [finishData, setFinishData] = useState<{
    drillName: string;
    sportIcon?: string;
    durationMinutes: number;
    durationSeconds: number;
    earnedPoints: number;
  } | null>(null);

  // Target arena for initial camera centering (Football home arena)
  const homeNode = useMemo(
    () => ARENA_NODES.find((a) => a.id === 'football') ?? ARENA_NODES[0],
    []
  );

  const initialScale = VIEWPORT_CONFIG.defaultScale;
  const initialCenter = useMemo(
    () =>
      getCenterTranslation(
        homeNode.anchor,
        screenWidth,
        screenHeight,
        initialScale
      ),
    [homeNode.anchor, screenWidth, screenHeight, initialScale]
  );

  // Animated values for transformation
  const pan = useRef(new Animated.ValueXY({ x: initialCenter.x, y: initialCenter.y })).current;
  const scale = useRef(new Animated.Value(initialScale)).current;
  const lastOffset = useRef({ x: initialCenter.x, y: initialCenter.y });

  // PanResponder for smooth 2D canvas navigation
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
        },
        onPanResponderGrant: () => {
          pan.setOffset({
            x: lastOffset.current.x,
            y: lastOffset.current.y,
          });
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_, gestureState) => {
          pan.flattenOffset();
          const targetX = lastOffset.current.x + gestureState.dx;
          const targetY = lastOffset.current.y + gestureState.dy;

          const bounds = getPanBounds(screenWidth, screenHeight, currentScaleValue);
          const clampedX = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
          const clampedY = Math.max(bounds.minY, Math.min(bounds.maxY, targetY));

          lastOffset.current = { x: clampedX, y: clampedY };

          Animated.spring(pan, {
            toValue: { x: clampedX, y: clampedY },
            bounciness: 4,
            useNativeDriver: false,
          }).start();
        },
      }),
    [pan, screenWidth, screenHeight, currentScaleValue]
  );

  // Arena selection: camera flies smoothly to arena anchor and zooms in
  const handleSelectArena = useCallback(
    (arenaId: string) => {
      const node = ARENA_NODES.find((a) => a.id === arenaId);
      if (!node) return;

      setSelectedArenaId(arenaId);

      const targetScale = VIEWPORT_CONFIG.focusScale;
      setCurrentScaleValue(targetScale);

      const targetOffset = getCenterTranslation(
        node.anchor,
        screenWidth,
        screenHeight,
        targetScale
      );

      lastOffset.current = targetOffset;
      Animated.parallel([
        Animated.timing(scale, {
          toValue: targetScale,
          duration: 450,
          useNativeDriver: false,
        }),
        Animated.timing(pan, {
          toValue: targetOffset,
          duration: 450,
          useNativeDriver: false,
        }),
      ]).start();
    },
    [scale, pan, screenWidth, screenHeight]
  );

  // Close arena sheet & reset zoom to default
  const handleCloseSheet = useCallback(() => {
    setSelectedArenaId(null);
    setCurrentScaleValue(VIEWPORT_CONFIG.defaultScale);

    Animated.timing(scale, {
      toValue: VIEWPORT_CONFIG.defaultScale,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [scale]);

  const handleStartDrillTimer = useCallback((drill: HomeDrillDto) => {
    setSelectedArenaId(null);
    setActiveTimerDrill(drill);
  }, []);

  const handleTimerFinish = useCallback(
    (elapsedMinutes: number, earnedPoints: number) => {
      if (activeTimerDrill) {
        setFinishData({
          drillName: activeTimerDrill.title,
          sportIcon: activeTimerDrill.sportIcon,
          durationMinutes: elapsedMinutes,
          durationSeconds: elapsedMinutes * 60,
          earnedPoints,
        });
        setDailyMinutesLogged((prev) => prev + elapsedMinutes);
      }
      setActiveTimerDrill(null);
    },
    [activeTimerDrill]
  );

  // Zoom control helpers (+, -, reset)
  const handleZoom = useCallback(
    (delta: number) => {
      const nextScale = Math.max(
        VIEWPORT_CONFIG.minScale,
        Math.min(VIEWPORT_CONFIG.maxScale, currentScaleValue + delta)
      );
      setCurrentScaleValue(nextScale);

      Animated.timing(scale, {
        toValue: nextScale,
        duration: 250,
        useNativeDriver: false,
      }).start();
    },
    [scale, currentScaleValue]
  );

  const handleResetCamera = useCallback(() => {
    setCurrentScaleValue(VIEWPORT_CONFIG.defaultScale);
    const targetOffset = getCenterTranslation(
      homeNode.anchor,
      screenWidth,
      screenHeight,
      VIEWPORT_CONFIG.defaultScale
    );
    lastOffset.current = targetOffset;

    Animated.parallel([
      Animated.timing(scale, {
        toValue: VIEWPORT_CONFIG.defaultScale,
        duration: 400,
        useNativeDriver: false,
      }),
      Animated.timing(pan, {
        toValue: targetOffset,
        duration: 400,
        useNativeDriver: false,
      }),
    ]).start();
  }, [scale, pan, homeNode.anchor, screenWidth, screenHeight]);

  const selectedArenaSummary: ArenaSummaryDto | null = useMemo(() => {
    if (!selectedArenaId) return null;
    const node = ARENA_NODES.find((a) => a.id === selectedArenaId);
    if (!node) return null;
    return overview.arenas.find((a) => a.sport === node.sport) ?? overview.arenas[0];
  }, [selectedArenaId, overview]);

  const selectedArenaLeague = useMemo(() => {
    if (!selectedArenaSummary) return null;
    return getMockLeagueForSport(selectedArenaSummary.sport);
  }, [selectedArenaSummary]);

  return (
    <View style={styles.container}>
      {/* Top Navigation Bar: Back button, Title, and optional View Mode toggle */}
      <View style={styles.topBar}>
        {onBack && (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Tillbaka till hemskärmen"
            accessibilityHint="Stänger 2D-kartan och återgår till träningen"
          >
            <Text style={styles.backButtonText}>← Tillbaka</Text>
          </Pressable>
        )}

        <View style={styles.topTitleBox}>
          <Text style={styles.topTitle}>Skillstreak Village</Text>
          <Text style={styles.topSubtitle}>
            {is3DMode ? '🎮 3D Drönarvy · Three.js' : '2D Svävvy · 10 Arenor'}
          </Text>
        </View>

        <View style={styles.topActionsRow}>
          <Pressable
            onPress={() => setIs3DMode(!is3DMode)}
            style={({ pressed }) => [
              styles.toggleButton,
              styles.toggle3DButton,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={is3DMode ? 'Växla till 2D-karta' : 'Växla till 3D-drönarvy'}
          >
            <Text style={styles.toggle3DButtonText}>{is3DMode ? '🗺️ 2D' : '🎮 3D'}</Text>
          </Pressable>

          {onToggleViewMode ? (
            <Pressable
              onPress={onToggleViewMode}
              style={({ pressed }) => [styles.toggleButton, pressed && styles.buttonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Byt till listvy"
            >
              <Text style={styles.toggleButtonText}>📋 Lista</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Motivational Training Banner if streak not yet logged today */}
      {!alreadyLoggedToday && onTrainNow && !selectedArenaId && (
        <View style={styles.motivationalBanner}>
          <View style={styles.motivationalTextCol}>
            <Text style={styles.motivationalTitle}>⏱️ Vill du väcka arenan idag?</Text>
            <Text style={styles.motivationalBody}>
              Varje minut lyser upp arenan och ger poäng till lagets VM-Guld.
            </Text>
          </View>
          <Pressable
            onPress={onTrainNow}
            style={({ pressed }) => [styles.trainNowButton, pressed && styles.buttonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Kör ett pass ⏱️ →"
          >
            <Text style={styles.trainNowButtonText}>Kör pass ⏱️</Text>
          </Pressable>
        </View>
      )}

      {/* Viewport: 3D Drone View or 2D Panning/Zooming Viewport */}
      {is3DMode ? (
        <Village3DView
          onSelectArena={(sportKey) => {
            const arenaMap: Record<string, string> = {
              football: 'football',
              floorball: 'floorball',
              ice_hockey: 'hockey',
              handball: 'handball',
              athletics: 'athletics',
            };
            const mappedId = arenaMap[sportKey] || sportKey;
            const targetNode = ARENA_NODES.find(
              (n) => n.id === mappedId || n.sport.toLowerCase() === sportKey.toLowerCase()
            );
            if (targetNode) {
              handleSelectArena(targetNode.id);
            }
          }}
          onFallbackTo2D={() => setIs3DMode(false)}
        />
      ) : (
        <>
          {/* Main 2D Panning/Zooming Viewport */}
          <View style={styles.viewport} {...panResponder.panHandlers}>
            <Animated.View
              style={[
                styles.canvas,
                {
                  transform: [
                    { translateX: pan.x },
                    { translateY: pan.y },
                    { scale: scale },
                  ],
                },
              ]}
            >
              {/* Static SVG Map Background Decor: Grass, Cobblestone Street Network, and VM-Torget */}
              <Svg width={CANVAS_WIDTH} height={CANVAS_HEIGHT} style={StyleSheet.absoluteFill}>
                {/* Background grass landscape */}
                <Rect x="0" y="0" width={CANVAS_WIDTH} height={CANVAS_HEIGHT} fill="#182E22" />

                {/* Connecting cobblestone street grid */}
                <Path
                  d="M 60 800 H 2340 M 1200 60 V 1540"
                  stroke="#D8CDB8"
                  strokeWidth="48"
                  opacity="0.85"
                />
                {/* Diagonal road spokes from VM-Guld Torget */}
                <Path
                  d="M 260 275 L 1200 800 L 2110 560 M 260 1060 L 1200 800 L 2110 1060 M 730 600 L 1200 800 L 1610 570 M 730 1060 L 1200 800 L 1610 1060"
                  stroke="#C8BCA6"
                  strokeWidth="32"
                  opacity="0.70"
                />

                {/* VM-Guld Torget Central Plaza with Golden Rings */}
                <Circle
                  cx={VM_TORGET_NODE.anchor.x}
                  cy={VM_TORGET_NODE.anchor.y}
                  r="160"
                  fill="#D8CDB8"
                  stroke={colors.gold}
                  strokeWidth="10"
                />
                <Circle
                  cx={VM_TORGET_NODE.anchor.x}
                  cy={VM_TORGET_NODE.anchor.y}
                  r="100"
                  fill={colors.gold}
                  opacity="0.35"
                />
              </Svg>

              {/* VM-Guld Torget Centerpiece Badge */}
              <View
                style={[
                  styles.torgetBadge,
                  {
                    left: VM_TORGET_NODE.anchor.x - 100,
                    top: VM_TORGET_NODE.anchor.y - 24,
                  },
                ]}
              >
                <Text style={styles.torgetText}>★ VM-GULD TORGET ★</Text>
                <Text style={styles.torgetSubtext}>Byns hjärta</Text>
              </View>

              {/* Decorative Ambient Mini-Runners (Ä3) */}
              <AmbientRunnerLayer runners={MOCK_AMBIENT_RUNNERS} />

              {/* 10 Sports Arena Nodes with Transparent Retina Mascots */}
              {ARENA_NODES.map((node) => {
                const summary = overview.arenas.find((a) => a.sport === node.sport);
                return (
                  <ArenaNode
                    key={node.id}
                    node={node}
                    summary={summary}
                    isSelected={node.id === selectedArenaId}
                    onSelectArena={handleSelectArena}
                  />
                );
              })}
            </Animated.View>
          </View>

          {/* Quick Zoom Controls Floating at bottom-right */}
          <View style={styles.zoomControls}>
            <Pressable
              onPress={() => handleZoom(0.20)}
              style={({ pressed }) => [styles.zoomBtn, pressed && styles.buttonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Zooma in"
            >
              <Text style={styles.zoomBtnText}>＋</Text>
            </Pressable>
            <Pressable
              onPress={() => handleZoom(-0.20)}
              style={({ pressed }) => [styles.zoomBtn, pressed && styles.buttonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Zooma ut"
            >
              <Text style={styles.zoomBtnText}>－</Text>
            </Pressable>
            <Pressable
              onPress={handleResetCamera}
              style={({ pressed }) => [styles.zoomBtn, pressed && styles.buttonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Återställ kamera"
            >
              <Text style={styles.zoomBtnResetText}>⟲</Text>
            </Pressable>
          </View>
        </>
      )}

      {/* Screen 2: Interactive Arena Drill Sheet with Snap Points (0%, 48%, 90%) and Backdrop */}
      {selectedArenaSummary && !showZonesScreen && (
        <ArenaDrillSheet
          visible={!!selectedArenaId}
          arenaId={selectedArenaId}
          arenaSummary={selectedArenaSummary}
          league={selectedArenaLeague}
          dailyMinutesAlreadyLogged={dailyMinutesLogged}
          onStartDrillTimer={handleStartDrillTimer}
          onExploreZones={() => setShowZonesScreen(true)}
          onClose={handleCloseSheet}
        />
      )}

      {/* Training Stopwatch Modal (I-010) */}
      {activeTimerDrill && (
        <TrainingTimerModal
          visible={!!activeTimerDrill}
          drillTitle={activeTimerDrill.title}
          sportIcon={activeTimerDrill.sportIcon}
          dailyMinutesAlreadyLogged={dailyMinutesLogged}
          onFinish={handleTimerFinish}
          onCancel={() => setActiveTimerDrill(null)}
        />
      )}

      {/* Completion & Point Delivery Dialog (I-010) */}
      {finishData && (
        <TimerFinishDialog
          visible={!!finishData}
          drillName={finishData.drillName}
          sportIcon={finishData.sportIcon}
          durationMinutes={finishData.durationMinutes}
          durationSeconds={finishData.durationSeconds}
          earnedPoints={finishData.earnedPoints}
          onToVillage={() => setFinishData(null)}
          onToHome={() => {
            setFinishData(null);
            if (onBack) onBack();
          }}
        />
      )}

      {/* Screen 3: Fullscreen Arena Pitch with 6 Interactive Exercise Zones */}
      {showZonesScreen && (
        <View style={StyleSheet.absoluteFill}>
          <ArenaFieldZones
            zones={getMockFieldZones(selectedArenaSummary?.sport)}
            title={
              selectedArenaSummary?.sport === 'FOOTBALL'
                ? 'Fotbollsplanens 6 zoner'
                : `${selectedArenaSummary?.name ?? 'Arenans'} övningszoner`
            }
            noticeText={
              selectedArenaSummary?.sport !== 'FOOTBALL'
                ? 'ℹ️ Specialanpassade zonkartor för denna idrott lanseras i etapp 2 (visar testmall).'
                : undefined
            }
            onSelectZone={(zone) => {
              if (onSelectZoneDrill) {
                onSelectZoneDrill(zone);
              }
            }}
            onClose={() => setShowZonesScreen(false)}
          />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#14142B',
  },
  topBar: {
    position: 'absolute',
    top: 48,
    left: 16,
    right: 16,
    zIndex: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    backgroundColor: 'rgba(27, 27, 58, 0.90)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  topTitleBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(27, 27, 58, 0.90)',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  topTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 15,
  },
  topSubtitle: {
    color: colors.gold,
    fontFamily: fonts.body,
    fontSize: 10,
    marginTop: 1,
  },
  topActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleButton: {
    backgroundColor: 'rgba(27, 27, 58, 0.90)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  toggleButtonText: {
    color: colors.gold,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  toggle3DButton: {
    borderColor: '#FF6B35',
  },
  toggle3DButtonText: {
    color: '#FF6B35',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  buttonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  motivationalBanner: {
    position: 'absolute',
    top: 100,
    left: 16,
    right: 16,
    zIndex: 24,
    backgroundColor: '#1E1E42',
    borderWidth: 1,
    borderColor: colors.flame,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  motivationalTextCol: {
    flex: 1,
    marginRight: 10,
  },
  motivationalTitle: {
    color: colors.flame,
    fontFamily: fonts.headingBold,
    fontSize: 13,
    marginBottom: 2,
  },
  motivationalBody: {
    color: '#E0E0F0',
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 15,
  },
  trainNowButton: {
    backgroundColor: colors.flame,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  trainNowButtonText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  viewport: {
    flex: 1,
    overflow: 'hidden',
  },
  canvas: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  },
  torgetBadge: {
    position: 'absolute',
    width: 200,
    alignItems: 'center',
    backgroundColor: 'rgba(27, 27, 58, 0.92)',
    borderColor: colors.gold,
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  torgetText: {
    color: colors.gold,
    fontFamily: fonts.headingBold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  torgetSubtext: {
    color: '#E0E0F0',
    fontFamily: fonts.body,
    fontSize: 10,
    marginTop: 1,
  },
  zoomControls: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    zIndex: 22,
    gap: 8,
  },
  zoomBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(27, 27, 58, 0.92)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4,
  },
  zoomBtnText: {
    color: '#FFFFFF',
    fontFamily: fonts.headingBold,
    fontSize: 20,
    lineHeight: 22,
  },
  zoomBtnResetText: {
    color: colors.gold,
    fontFamily: fonts.headingBold,
    fontSize: 18,
    lineHeight: 20,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
});
