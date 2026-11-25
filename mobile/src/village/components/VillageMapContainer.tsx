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

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import {
  AMBIENT_RUNNER_PATHS,
  ARENA_NODES,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  FIELD_ZONES_FOOTBALL,
  getCenterTranslation,
  getPanBounds,
  VIEWPORT_CONFIG,
  VM_TORGET_NODE,
} from '../constants/mapCoordinates';
import {
  getMockLeagueForSport,
  MOCK_AMBIENT_RUNNERS,
  MOCK_VILLAGE_OVERVIEW,
} from '../villageMockData';
import {
  ArenaFieldZoneDto,
  ArenaMapNode,
  ArenaSummaryDto,
  SportType,
  VillageOverviewResponseDto,
} from '../villageTypes';
import { AmbientRunnerLayer } from './AmbientRunnerLayer';
import { ArenaFieldZones } from './ArenaFieldZones';
import { ArenaNode } from './ArenaNode';
import { LeagueSummaryCard } from './LeagueSummaryCard';

export interface VillageMapContainerProps {
  overview?: VillageOverviewResponseDto;
  onBack?: () => void;
  onSelectZoneDrill?: (zone: ArenaFieldZoneDto) => void;
}

/**
 * @deprecated Use `VillageMapView` from `../VillageMapView` instead (F6).
 * `VillageMapView` is the official 2D panning map component for Skillstreak Village (I-004 v4).
 * This container is retained for backward compatibility with early prototype spikes.
 *
 * Screen 1: 2D Panning Map Container for Skillstreak Village (I-004 v4).
 *
 * Coordinates the virtual 2400x1600 px canvas, viewport clamping,
 * camera centering on home arena, ambient runners (Ä3), and view transitions
 * to Screen 2 (LeagueSummaryCard) and Screen 3 (ArenaFieldZones).
 */
export const VillageMapContainer = React.memo(function VillageMapContainer({
  overview = MOCK_VILLAGE_OVERVIEW,
  onBack,
  onSelectZoneDrill,
}: VillageMapContainerProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Screen / modal management
  const [selectedArenaId, setSelectedArenaId] = useState<string | null>(null);
  const [showZonesScreen, setShowZonesScreen] = useState<boolean>(false);

  // Initial target: Football arena (user's home arena)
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

  // Animated values for canvas transformation
  const pan = useRef(new Animated.ValueXY({ x: initialCenter.x, y: initialCenter.y })).current;
  const scale = useRef(new Animated.Value(initialScale)).current;
  const lastOffset = useRef({ x: initialCenter.x, y: initialCenter.y });

  // PanResponder for smooth dragging across the 2400x1600 canvas
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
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

          const bounds = getPanBounds(screenWidth, screenHeight, initialScale);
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
    [pan, screenWidth, screenHeight, initialScale]
  );

  // Arena selection & camera zoom
  const handleSelectArena = useCallback(
    (arenaId: string) => {
      const node = ARENA_NODES.find((a) => a.id === arenaId);
      if (!node) return;

      setSelectedArenaId(arenaId);

      // Smooth camera fly-in to node anchor
      const targetScale = VIEWPORT_CONFIG.focusScale;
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

  const handleCloseLeagueCard = useCallback(() => {
    setSelectedArenaId(null);
    // Reset to default scale
    Animated.timing(scale, {
      toValue: VIEWPORT_CONFIG.defaultScale,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [scale]);

  const selectedArenaSummary = useMemo(() => {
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
      {/* Top Bar Overlay */}
      <View style={styles.topBar}>
        {onBack && (
          <Pressable onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Tillbaka</Text>
          </Pressable>
        )}
        <View style={styles.topTitleBox}>
          <Text style={styles.topTitle}>Skillstreak Village</Text>
          <Text style={styles.topSubtitle}>2D Svävvy · Fri utforskning</Text>
        </View>
        <View style={{ width: 60 }} />
      </View>

      {/* Main Interactive Pan/Zoom Canvas */}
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
          {/* Static SVG Map Background Decor: Cobblestone roads, parks, and VM-Torget */}
          <Svg width={CANVAS_WIDTH} height={CANVAS_HEIGHT} style={StyleSheet.absoluteFill}>
            {/* Background grass land */}
            <Rect x="0" y="0" width={CANVAS_WIDTH} height={CANVAS_HEIGHT} fill="#1F3A2B" />

            {/* Cobblestone streets */}
            <Path
              d="M 200 800 H 2200 M 1200 200 V 1400"
              stroke="#D8CDB8"
              strokeWidth="48"
              opacity="0.85"
            />
            <Path
              d="M 600 500 L 1200 800 L 1700 500 M 600 1100 L 1200 800 L 1700 1100"
              stroke="#C8BCA6"
              strokeWidth="36"
              opacity="0.75"
            />

            {/* VM-Guld Torget Central Plaza */}
            <Circle
              cx={VM_TORGET_NODE.anchor.x}
              cy={VM_TORGET_NODE.anchor.y}
              r="150"
              fill="#D8CDB8"
              stroke={colors.gold}
              strokeWidth="8"
            />
            <Circle
              cx={VM_TORGET_NODE.anchor.x}
              cy={VM_TORGET_NODE.anchor.y}
              r="90"
              fill={colors.gold}
              opacity="0.3"
            />
          </Svg>

          {/* VM-Guld Torget Label Badge */}
          <View
            style={[
              styles.torgetBadge,
              {
                left: VM_TORGET_NODE.anchor.x - 90,
                top: VM_TORGET_NODE.anchor.y - 20,
              },
            ]}
          >
            <Text style={styles.torgetText}>★ VM-GULD TORGET ★</Text>
          </View>

          {/* Decorative Ambient Mini-Runners (Ä3) */}
          <AmbientRunnerLayer runners={MOCK_AMBIENT_RUNNERS} />

          {/* Interactive Arena Nodes */}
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

      {/* Screen 2: Bottom Sliding League Summary Card Overlay */}
      {selectedArenaSummary && selectedArenaLeague && !showZonesScreen && (
        <View style={styles.bottomOverlay}>
          <LeagueSummaryCard
            summary={selectedArenaSummary}
            league={selectedArenaLeague}
            onExploreZones={() => setShowZonesScreen(true)}
            onClose={handleCloseLeagueCard}
          />
        </View>
      )}

      {/* Screen 3: Fullscreen Arena Pitch with 6 Field Zones Overlay */}
      {showZonesScreen && (
        <View style={StyleSheet.absoluteFill}>
          <ArenaFieldZones
            zones={FIELD_ZONES_FOOTBALL}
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
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    backgroundColor: 'rgba(27, 27, 58, 0.85)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  topTitleBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(27, 27, 58, 0.85)',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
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
    width: 180,
    alignItems: 'center',
    backgroundColor: 'rgba(27, 27, 58, 0.9)',
    borderColor: colors.gold,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  torgetText: {
    color: colors.gold,
    fontFamily: fonts.headingBold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
});
