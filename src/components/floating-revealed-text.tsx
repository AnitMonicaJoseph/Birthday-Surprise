import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

interface FloatingRevealedTextProps {
  message: string;
  subMessage?: string;
  isSpecial?: boolean;
  color?: string;
  x: number;
  y: number;
  width: number;
}

export const FloatingRevealedText: React.FC<FloatingRevealedTextProps> = ({
  message,
  subMessage,
  isSpecial = false,
  color = '#4A154B',
  x,
  y,
  width,
}) => {
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.6));
  const [floatAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    // Reveal animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();

    // Subtle gentle floating
    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    float.start();
    return () => float.stop();
  }, [fadeAnim, scaleAnim, floatAnim]);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });

  if (isSpecial) {
    return (
      <Animated.View
        pointerEvents="none"
        style={[
          styles.specialContainer,
          {
            left: x,
            top: y,
            width,
            opacity: fadeAnim,
            transform: [{ translateY }, { scale: scaleAnim }],
          },
        ]}>
        {/* Floating golden sparkle emojis */}
        <View style={styles.sparkleRow}>
          <Text style={styles.sparkleStar}>✨</Text>
          <Text style={styles.sparkleCrown}>👑</Text>
          <Text style={styles.sparkleStar}>✨</Text>
        </View>

        <Text style={styles.specialTitleText}>{message}</Text>
        {subMessage ? (
          <Text style={styles.specialSubtitleText}>{subMessage}</Text>
        ) : null}

        <View style={styles.sparkleRowBottom}>
          <Text style={styles.sparkleHeart}>💖</Text>
          <Text style={styles.sparkleHeart}>⭐</Text>
          <Text style={styles.sparkleHeart}>💖</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.normalContainer,
        {
          left: x,
          top: y,
          width,
          opacity: fadeAnim,
          transform: [{ translateY }, { scale: scaleAnim }],
        },
      ]}>
      {/* Decorative tiny sparkles above text */}
      <Text style={styles.tinySparkle}>✨</Text>
      <Text style={[styles.normalMessageText, { color }]}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  normalContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 25,
    paddingHorizontal: 4,
  },
  tinySparkle: {
    fontSize: 12,
    marginBottom: -2,
    opacity: 0.85,
  },
  normalMessageText: {
    fontFamily: 'System',
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 16,
    letterSpacing: -0.2,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  specialContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
    paddingHorizontal: 8,
  },
  sparkleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sparkleStar: {
    fontSize: 18,
  },
  sparkleCrown: {
    fontSize: 24,
  },
  sparkleRowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  sparkleHeart: {
    fontSize: 14,
  },
  specialTitleText: {
    fontFamily: 'System',
    fontSize: 18,
    fontWeight: '900',
    color: '#C2185B',
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: -0.3,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 8,
  },
  specialSubtitleText: {
    fontFamily: 'System',
    fontSize: 13,
    fontWeight: '700',
    color: '#4E342E',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 4,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
