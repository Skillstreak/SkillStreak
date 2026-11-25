import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';

import { AmbientRunnerDto } from '../villageTypes';
import { AMBIENT_RUNNER_PATHS } from '../constants/mapCoordinates';

export interface AmbientRunnerLayerProps {
  runners?: AmbientRunnerDto[];
}

/**
 * Decorative Mini-Runner Layer (Ambient Graphics – Ä3).
 *
 * 100% client-side decorative particle system running along predefined
 * street splines around VM-Guld Torget and the arenas.
 * Strictly 0 PII, 0 session tracking, and 0 GPS.
 */
export const AmbientRunnerLayer = React.memo(function AmbientRunnerLayer({
  runners = [],
}: AmbientRunnerLayerProps) {
  // Pre-calculate positions along paths
  const runnerElements = runners.map((runner) => {
    const path = AMBIENT_RUNNER_PATHS.find((p) => p.id === runner.pathId) ?? AMBIENT_RUNNER_PATHS[0];
    const ptIndex = Math.min(
      Math.floor(runner.t * (path.points.length - 1)),
      path.points.length - 1
    );
    const pt = path.points[ptIndex];

    return (
      <View
        key={runner.id}
        style={[
          styles.runnerWrapper,
          {
            left: pt.x - 7,
            top: pt.y - 12,
          },
        ]}
      >
        <Svg width="14" height="18" viewBox="0 0 14 18">
          {/* Soft ground shadow */}
          <Ellipse cx="7" cy="16" rx="5" ry="2" fill="rgba(0,0,0,0.25)" />
          {/* Runner head */}
          <Circle cx="7" cy="4" r="3" fill={runner.color} />
          {/* Runner torso */}
          <Circle cx="7" cy="10" r="4.5" fill={runner.color} />
        </Svg>
      </View>
    );
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {runnerElements}
    </View>
  );
});

const styles = StyleSheet.create({
  runnerWrapper: {
    position: 'absolute',
    width: 14,
    height: 18,
  },
});
