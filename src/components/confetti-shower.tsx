import React, { useEffect, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ConfettiItem {
  id: number;
  type: 'rect' | 'circle' | 'heart' | 'star';
  x: number; // 0 to SCREEN_WIDTH
  size: number;
  color: string;
  rotation: number;
  duration: number;
  delay: number;
  drift: number;
}

const COLORS = [
  '#FF4081',
  '#FFD54F',
  '#00E5FF',
  '#76FF03',
  '#E040FB',
  '#FF6E40',
  '#69F0AE',
  '#FFFF00',
  '#FF80AB',
];

// Generate pieces scattered deterministically across the screen
const PIECES: ConfettiItem[] = Array.from({ length: 36 }).map((_, i) => ({
  id: i,
  type: i % 4 === 0 ? 'heart' : i % 3 === 0 ? 'star' : i % 2 === 0 ? 'circle' : 'rect',
  x: (i * (SCREEN_WIDTH / 36) + ((i * 13) % 20)) % SCREEN_WIDTH,
  size: 7 + (i % 5) * 2.5,
  color: COLORS[i % COLORS.length],
  rotation: (i * 47) % 360,
  duration: 3200 + (i % 6) * 450,
  delay: (i * 110) % 2000,
  drift: ((i % 5) - 2) * 16,
}));

export const ConfettiShower: React.FC = () => {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {PIECES.map((piece) => (
        <FallingPiece key={piece.id} piece={piece} />
      ))}
    </View>
  );
};

const FallingPiece: React.FC<{ piece: ConfettiItem }> = ({ piece }) => {
  const [fallAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let isMounted = true;

    const startFall = () => {
      if (!isMounted) return;
      fallAnim.setValue(0);
      Animated.timing(fallAnim, {
        toValue: 1,
        duration: piece.duration,
        easing: Easing.linear,
        useNativeDriver: true,
        delay: piece.delay,
      }).start(() => {
        if (isMounted) {
          startFall();
        }
      });
    };

    startFall();

    return () => {
      isMounted = false;
    };
  }, [fallAnim, piece.duration, piece.delay]);

  const translateY = fallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, SCREEN_HEIGHT + 40],
  });

  const translateX = fallAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [piece.x, piece.x + piece.drift, piece.x - piece.drift * 0.5],
  });

  const rotate = fallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [`${piece.rotation}deg`, `${piece.rotation + 360}deg`],
  });

  return (
    <Animated.View
      style={[
        styles.pieceContainer,
        {
          transform: [{ translateX }, { translateY }, { rotate }],
        },
      ]}>
      {piece.type === 'rect' && (
        <Svg width={piece.size} height={piece.size * 1.5}>
          <Rect
            x="0"
            y="0"
            width={piece.size}
            height={piece.size * 1.5}
            rx={1.5}
            fill={piece.color}
          />
        </Svg>
      )}

      {piece.type === 'circle' && (
        <Svg width={piece.size} height={piece.size}>
          <Circle
            cx={piece.size / 2}
            cy={piece.size / 2}
            r={piece.size / 2}
            fill={piece.color}
          />
        </Svg>
      )}

      {piece.type === 'heart' && (
        <Svg width={piece.size} height={piece.size} viewBox="0 0 24 24">
          <Path
            d="M 12 21.35 l -1.45 -1.32 C 5.4 15.36 2 12.28 2 8.5 C 2 5.42 4.42 3 7.5 3 c 1.74 0 3.41 0.81 4.5 2.09 C 13.09 3.81 14.76 3 16.5 3 C 19.58 3 22 5.42 22 8.5 c 0 3.78 -3.4 6.86 -8.55 11.54 L 12 21.35 Z"
            fill={piece.color}
          />
        </Svg>
      )}

      {piece.type === 'star' && (
        <Svg width={piece.size} height={piece.size} viewBox="0 0 24 24">
          <Path
            d="M 12 2 L 15 8.5 L 22 9.5 L 17 14.5 L 18 21.5 L 12 18 L 6 21.5 L 7 14.5 L 2 9.5 L 9 8.5 Z"
            fill={piece.color}
          />
        </Svg>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  pieceContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
