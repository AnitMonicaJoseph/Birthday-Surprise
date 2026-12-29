import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { FloatingElement } from '@/types/birthday';

const DECORATIVE_ITEMS: FloatingElement[] = [
  { id: 1, type: 'star', x: 8, y: 12, size: 16, color: '#FFE082', delay: 0, duration: 3200 },
  { id: 2, type: 'heart', x: 88, y: 15, size: 14, color: '#FF80AB', delay: 400, duration: 3800 },
  { id: 3, type: 'sparkle', x: 22, y: 28, size: 18, color: '#B388FF', delay: 200, duration: 3000 },
  { id: 4, type: 'star', x: 92, y: 35, size: 14, color: '#80D8FF', delay: 600, duration: 3500 },
  { id: 5, type: 'heart', x: 6, y: 45, size: 16, color: '#FF4081', delay: 800, duration: 4000 },
  { id: 6, type: 'sparkle', x: 85, y: 56, size: 20, color: '#FFD54F', delay: 300, duration: 3300 },
  { id: 7, type: 'star', x: 12, y: 68, size: 15, color: '#A7FFEB', delay: 500, duration: 3600 },
  { id: 8, type: 'heart', x: 90, y: 76, size: 15, color: '#EA80FC', delay: 700, duration: 3900 },
  { id: 9, type: 'sparkle', x: 25, y: 84, size: 16, color: '#FFAB91', delay: 100, duration: 3100 },
  { id: 10, type: 'star', x: 78, y: 88, size: 18, color: '#FFE57F', delay: 900, duration: 3400 },
];

export const FloatingDecorations: React.FC = () => {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {DECORATIVE_ITEMS.map((item) => (
        <FloatingItem key={item.id} item={item} />
      ))}
    </View>
  );
};

const FloatingItem: React.FC<{ item: FloatingElement }> = ({ item }) => {
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: item.duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: item.duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim, item.duration]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
  });

  const scale = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.85, 1.15, 0.85],
  });

  const opacity = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.45, 0.9, 0.45],
  });

  return (
    <Animated.View
      style={[
        styles.itemContainer,
        {
          left: `${item.x}%`,
          top: `${item.y}%`,
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}>
      {item.type === 'star' && (
        <Svg width={item.size} height={item.size} viewBox="0 0 24 24">
          <Path
            d="M 12 2 L 15 8.5 L 22 9.5 L 17 14.5 L 18 21.5 L 12 18 L 6 21.5 L 7 14.5 L 2 9.5 L 9 8.5 Z"
            fill={item.color}
          />
        </Svg>
      )}

      {item.type === 'heart' && (
        <Svg width={item.size} height={item.size} viewBox="0 0 24 24">
          <Path
            d="M 12 21.35 l -1.45 -1.32 C 5.4 15.36 2 12.28 2 8.5 C 2 5.42 4.42 3 7.5 3 c 1.74 0 3.41 0.81 4.5 2.09 C 13.09 3.81 14.76 3 16.5 3 C 19.58 3 22 5.42 22 8.5 c 0 3.78 -3.4 6.86 -8.55 11.54 L 12 21.35 Z"
            fill={item.color}
          />
        </Svg>
      )}

      {item.type === 'sparkle' && (
        <Svg width={item.size} height={item.size} viewBox="0 0 24 24">
          <Path
            d="M 12 0 C 12 6.63 17.37 12 24 12 C 17.37 12 12 17.37 12 24 C 12 17.37 6.63 12 0 12 C 6.63 12 12 6.63 12 0 Z"
            fill={item.color}
          />
          <Circle cx="12" cy="12" r="2.5" fill="#FFFFFF" />
        </Svg>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    position: 'absolute',
  },
});
