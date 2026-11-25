import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { SportMascot } from '../SportMascot';
import { ArenaMapNode, ArenaSummaryDto, sportKey } from '../villageTypes';
import { ArenaMarkerBubble } from './ArenaMarkerBubble';

export interface ArenaNodeProps {
  node: ArenaMapNode;
  summary?: ArenaSummaryDto;
  isSelected?: boolean;
  onSelectArena: (arenaId: string) => void;
}

/**
 * Interactive Arena Node on the 2D Village Map (I-004 v4).
 *
 * Renders stylized 2D vector court/field graphics with SVG,
 * arena label, and the floating ArenaMarkerBubble with k-anonymity (Ä1).
 */
export const ArenaNode = React.memo(function ArenaNode({
  node,
  summary,
  isSelected,
  onSelectArena,
}: ArenaNodeProps) {
  const handlePress = () => {
    onSelectArena(node.id);
  };

  return (
    <View
      style={[
        styles.container,
        {
          left: node.x,
          top: node.y,
          width: node.width,
          height: node.height,
        },
      ]}
    >
      {/* Floating Marker Bubble above the arena */}
      {summary && (
        <View style={styles.bubbleWrapper}>
          <ArenaMarkerBubble summary={summary} onPress={handlePress} />
        </View>
      )}

      {/* Arena Court / Pitch Canvas */}
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${node.name}, arena för ${node.sport.toLowerCase()}`}
        accessibilityHint="Öppnar information och övningszoner för denna arena"
        style={[
          styles.pressableArena,
          isSelected && styles.selectedBorder,
        ]}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${node.width} ${node.height}`}>
          {/* Base pitch / rink / court */}
          <Rect
            x="0"
            y="0"
            width={node.width}
            height={node.height}
            rx="16"
            fill={node.primaryColor}
            stroke={isSelected ? colors.gold : node.lineColor}
            strokeWidth={isSelected ? 4 : 2}
          />

          {/* Playing field inner markings */}
          <Rect
            x="16"
            y="16"
            width={node.width - 32}
            height={node.height - 32}
            rx="8"
            fill="none"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.5"
          />

          {/* Center line */}
          <Line
            x1={node.width / 2}
            y1="16"
            x2={node.width / 2}
            y2={node.height - 16}
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.5"
          />

          {/* Center circle */}
          <Circle
            cx={node.width / 2}
            cy={node.height / 2}
            r="32"
            fill="none"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.5"
          />
        </Svg>

        {/* Transparent Sport Mascot in top-right area */}
        <View style={styles.mascotContainer} pointerEvents="none">
          <SportMascot
            sport={node.mascotKey ?? sportKey(node.sport)}
            height={Math.min(84, Math.round(node.height * 0.32))}
          />
        </View>

        {/* Center Arena Title Overlay */}
        <View style={styles.titleBadge}>
          <Text style={styles.arenaTitleText}>{node.name}</Text>
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
  },
  bubbleWrapper: {
    position: 'absolute',
    top: -52,
    zIndex: 10,
    alignItems: 'center',
  },
  pressableArena: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  selectedBorder: {
    borderWidth: 2,
    borderColor: colors.gold,
  },
  mascotContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBadge: {
    position: 'absolute',
    bottom: 12,
    backgroundColor: 'rgba(27, 27, 58, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  arenaTitleText: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
});
