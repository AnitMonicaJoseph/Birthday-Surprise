import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface ConfettiPiece {
  id: number;
  type: 'rect' | 'circle' | 'streamer';
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  delay: number;
}

// Statically and dynamically positioned pieces matching the exact confetti burst in the screenshot
const CONFETTI_PIECES: ConfettiPiece[] = [
  // Core burst near the popped edge
  { id: 1, type: 'rect', x: 2, y: 12, size: 7, color: '#00BCD4', rotation: 25, delay: 0 },
  { id: 2, type: 'rect', x: 12, y: 5, size: 6, color: '#E91E63', rotation: 45, delay: 20 },
  { id: 3, type: 'circle', x: 8, y: 22, size: 5, color: '#FFCA28', rotation: 0, delay: 10 },
  { id: 4, type: 'rect', x: 18, y: 16, size: 5, color: '#9C27B0', rotation: -30, delay: 30 },
  { id: 5, type: 'streamer', x: 24, y: 2, size: 10, color: '#26A69A', rotation: 35, delay: 15 },
  { id: 6, type: 'rect', x: 26, y: 28, size: 6, color: '#FF7043', rotation: 60, delay: 40 },
  { id: 7, type: 'circle', x: 15, y: 35, size: 4, color: '#7E57C2', rotation: 0, delay: 25 },

  // Mid-range spray upwards and outwards
  { id: 8, type: 'rect', x: 30, y: -15, size: 8, color: '#00ACC1', rotation: -15, delay: 50 },
  { id: 9, type: 'rect', x: 38, y: 8, size: 6, color: '#AB47BC', rotation: 50, delay: 60 },
  { id: 10, type: 'circle', x: 34, y: 22, size: 5, color: '#EC407A', rotation: 0, delay: 35 },
  { id: 11, type: 'streamer', x: 44, y: -5, size: 12, color: '#FFD54F', rotation: 70, delay: 45 },
  { id: 12, type: 'rect', x: 48, y: 15, size: 7, color: '#4CAF50', rotation: -40, delay: 70 },
  { id: 13, type: 'rect', x: 42, y: 38, size: 5, color: '#FF5722', rotation: 15, delay: 55 },
  { id: 14, type: 'circle', x: 52, y: 30, size: 4, color: '#00BCD4', rotation: 0, delay: 65 },

  // Far outer sparkles
  { id: 15, type: 'rect', x: 58, y: -20, size: 6, color: '#9C27B0', rotation: 30, delay: 80 },
  { id: 16, type: 'streamer', x: 62, y: 2, size: 9, color: '#26C6DA', rotation: -20, delay: 75 },
  { id: 17, type: 'circle', x: 65, y: 18, size: 5, color: '#F06292', rotation: 0, delay: 90 },
  { id: 18, type: 'rect', x: 70, y: 35, size: 6, color: '#FFB300', rotation: 45, delay: 85 },
  { id: 19, type: 'circle', x: 55, y: 48, size: 4, color: '#66BB6A', rotation: 0, delay: 95 },
  { id: 20, type: 'rect', x: 74, y: -8, size: 5, color: '#BA68C8', rotation: -60, delay: 100 },
  { id: 21, type: 'streamer', x: 78, y: 24, size: 11, color: '#4DD0E1', rotation: 10, delay: 110 },
  { id: 22, type: 'circle', x: 82, y: 42, size: 3.5, color: '#E91E63', rotation: 0, delay: 105 },

  // Upper right floating specks
  { id: 23, type: 'rect', x: 86, y: -2, size: 5, color: '#FFCA28', rotation: 25, delay: 120 },
  { id: 24, type: 'circle', x: 92, y: 12, size: 4, color: '#80CBC4', rotation: 0, delay: 130 },
  { id: 25, type: 'rect', x: 88, y: 32, size: 5, color: '#7E57C2', rotation: -45, delay: 125 },
];

interface ConfettiBurstProps {
  x: number;
  y: number;
  animate?: boolean;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ x, y, animate = false }) => {
  const [animValue] = useState(() => new Animated.Value(animate ? 0 : 1));

  useEffect(() => {
    if (animate) {
      animValue.setValue(0);
      Animated.timing(animValue, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }).start();
    }
  }, [animate, animValue]);

  const scale = animValue.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0.2, 1.15, 1],
  });

  const opacity = animValue.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 1, 1],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        {
          left: x,
          top: y,
          opacity,
          transform: [{ scale }],
        },
      ]}>
      <Svg width={130} height={130} viewBox="-10 -35 125 120">
        {CONFETTI_PIECES.map((piece) => {
          if (piece.type === 'circle') {
            return (
              <Circle
                key={piece.id}
                cx={piece.x}
                cy={piece.y}
                r={piece.size / 2}
                fill={piece.color}
              />
            );
          } else if (piece.type === 'streamer') {
            return (
              <Path
                key={piece.id}
                d={`M ${piece.x} ${piece.y} Q ${piece.x + 3} ${piece.y + 4}, ${piece.x - 2} ${piece.y + piece.size}`}
                stroke={piece.color}
                strokeWidth={2.4}
                fill="none"
                strokeLinecap="round"
                transform={`rotate(${piece.rotation}, ${piece.x}, ${piece.y})`}
              />
            );
          }
          return (
            <Rect
              key={piece.id}
              x={piece.x - piece.size / 2}
              y={piece.y - piece.size / 2}
              width={piece.size}
              height={piece.size * 1.3}
              fill={piece.color}
              rx={1}
              transform={`rotate(${piece.rotation}, ${piece.x}, ${piece.y})`}
            />
          );
        })}
      </Svg>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 130,
    height: 130,
    zIndex: 50,
  },
});
