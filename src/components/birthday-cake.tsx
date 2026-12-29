import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

interface BirthdayCakeProps {
  size?: number;
}

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({ size = 220 }) => {
  const [flickerAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const flicker = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, {
          toValue: 0.85,
          duration: 350,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(flickerAnim, {
          toValue: 1.15,
          duration: 400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(flickerAnim, {
          toValue: 1,
          duration: 300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    flicker.start();
    return () => flicker.stop();
  }, [flickerAnim]);

  const flameScaleY = flickerAnim.interpolate({
    inputRange: [0.85, 1.15],
    outputRange: [0.9, 1.12],
  });

  return (
    <View style={[styles.container, { width: size, height: size * 0.95 }]}>
      <Svg width={size} height={size * 0.95} viewBox="0 0 240 230">
        <Defs>
          {/* Cake Base Gradient */}
          <LinearGradient id="cakeBaseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#FFF0F5" />
            <Stop offset="50%" stopColor="#FFE4EC" />
            <Stop offset="100%" stopColor="#F8BBD0" />
          </LinearGradient>

          {/* Strawberry Frosting Gradient */}
          <LinearGradient id="frostingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#FF80AB" />
            <Stop offset="100%" stopColor="#F50057" />
          </LinearGradient>

          {/* Vanilla Cream Layer */}
          <LinearGradient id="creamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#FFF9C4" />
            <Stop offset="50%" stopColor="#FFFDE7" />
            <Stop offset="100%" stopColor="#FFF59D" />
          </LinearGradient>

          {/* Plate Stand */}
          <LinearGradient id="plateGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#E0E0E0" />
            <Stop offset="50%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#BDBDBD" />
          </LinearGradient>

          {/* Flame Glow */}
          <LinearGradient id="flameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <Stop offset="0%" stopColor="#FF5722" />
            <Stop offset="45%" stopColor="#FF9800" />
            <Stop offset="85%" stopColor="#FFEB3B" />
            <Stop offset="100%" stopColor="#FFFFFF" />
          </LinearGradient>
        </Defs>

        {/* Soft shadow under plate */}
        <Ellipse cx="120" cy="216" rx="95" ry="10" fill="#E8D5DE" opacity={0.6} />

        {/* Cake Stand / Plate */}
        <Path
          d="M 28 206 C 28 200, 212 200, 212 206 C 212 216, 28 216, 28 206 Z"
          fill="url(#plateGrad)"
          stroke="#D1C4E9"
          strokeWidth="1.5"
        />
        <Path
          d="M 95 212 L 105 222 L 135 222 L 145 212 Z"
          fill="url(#plateGrad)"
        />

        {/* BOTTOM CAKE TIER */}
        <Rect
          x="45"
          y="140"
          width="150"
          height="65"
          rx="12"
          fill="url(#cakeBaseGrad)"
        />

        {/* Bottom Tier Cream Ribbon */}
        <Path
          d="M 45 168 Q 60 174, 75 168 Q 90 174, 105 168 Q 120 174, 135 168 Q 150 174, 165 168 Q 180 174, 195 168 L 195 178 Q 180 184, 165 178 Q 150 184, 135 178 Q 120 184, 105 178 Q 90 184, 75 178 Q 60 184, 45 178 Z"
          fill="url(#creamGrad)"
        />

        {/* Bottom Tier Frosting Drips */}
        <Path
          d="M 45 140 C 45 140, 50 158, 62 158 C 72 158, 75 148, 85 148 C 95 148, 98 162, 110 162 C 122 162, 125 150, 135 150 C 145 150, 148 160, 160 160 C 172 160, 175 148, 185 148 C 192 148, 195 140, 195 140 L 45 140 Z"
          fill="url(#frostingGrad)"
        />

        {/* TOP CAKE TIER */}
        <Rect
          x="70"
          y="90"
          width="100"
          height="55"
          rx="10"
          fill="url(#cakeBaseGrad)"
        />

        {/* Top Tier Cream Ribbon */}
        <Path
          d="M 70 112 Q 82 117, 95 112 Q 107 117, 120 112 Q 132 117, 145 112 Q 157 117, 170 112 L 170 118 Q 157 123, 145 118 Q 132 123, 120 118 Q 107 123, 95 118 Q 82 123, 70 118 Z"
          fill="url(#creamGrad)"
        />

        {/* Top Tier Frosting Drips */}
        <Path
          d="M 70 90 C 70 90, 75 106, 85 106 C 94 106, 96 98, 104 98 C 112 98, 114 108, 122 108 C 130 108, 134 98, 142 98 C 150 98, 154 106, 162 106 C 168 106, 170 90, 170 90 L 70 90 Z"
          fill="url(#frostingGrad)"
        />

        {/* Strawberries / Cherries on Tier 1 */}
        <Circle cx="60" cy="138" r="6" fill="#E91E63" />
        <Circle cx="58" cy="136" r="2" fill="#FFFFFF" opacity={0.6} />
        <Circle cx="180" cy="138" r="6" fill="#E91E63" />
        <Circle cx="178" cy="136" r="2" fill="#FFFFFF" opacity={0.6} />

        {/* Sprinkles on Frosting */}
        <Rect x="88" y="96" width="5" height="2" rx="1" fill="#FFEB3B" transform="rotate(25, 88, 96)" />
        <Rect x="120" y="94" width="5" height="2" rx="1" fill="#00E676" transform="rotate(-30, 120, 94)" />
        <Rect x="145" y="97" width="5" height="2" rx="1" fill="#00B0FF" transform="rotate(40, 145, 97)" />
        <Rect x="78" y="146" width="6" height="2.5" rx="1" fill="#FFEB3B" transform="rotate(-20, 78, 146)" />
        <Rect x="115" y="148" width="6" height="2.5" rx="1" fill="#00E676" transform="rotate(15, 115, 148)" />
        <Rect x="155" y="146" width="6" height="2.5" rx="1" fill="#AB47BC" transform="rotate(-35, 155, 146)" />

        {/* CANDLES */}
        {/* Candle 1 (Left) */}
        <Rect x="86" y="58" width="7" height="32" rx="2" fill="#80DEEA" />
        <Path d="M 86 64 L 93 61 M 86 72 L 93 69 M 86 80 L 93 77" stroke="#0097A7" strokeWidth="1.5" />
        <Rect x="89" y="52" width="1" height="6" fill="#424242" />

        {/* Candle 2 (Center - Special Star Candle) */}
        <Rect x="116" y="48" width="8" height="42" rx="2" fill="#FFE082" />
        <Path d="M 116 56 L 124 53 M 116 66 L 124 63 M 116 76 L 124 73" stroke="#FF8F00" strokeWidth="1.8" />
        <Rect x="119.5" y="42" width="1.2" height="6" fill="#424242" />

        {/* Candle 3 (Right) */}
        <Rect x="147" y="58" width="7" height="32" rx="2" fill="#F48FB1" />
        <Path d="M 147 64 L 154 61 M 147 72 L 154 69 M 147 80 L 154 77" stroke="#AD1457" strokeWidth="1.5" />
        <Rect x="150" y="52" width="1" height="6" fill="#424242" />

        {/* CANDLE FLAMES */}
        {/* Left Flame */}
        <G transform="translate(89.5, 42)">
          <Path
            d="M 0 0 C -4 -4, -4 -9, 0 -15 C 4 -9, 4 -4, 0 0 Z"
            fill="url(#flameGrad)"
          />
        </G>

        {/* Center Flame (Taller with golden star glow) */}
        <G transform="translate(120, 32)">
          <Circle cx="0" cy="-8" r="14" fill="#FFD54F" opacity={0.25} />
          <Path
            d="M 0 0 C -5.5 -5, -5.5 -11, 0 -19 C 5.5 -11, 5.5 -5, 0 0 Z"
            fill="url(#flameGrad)"
          />
          {/* Inner bright core */}
          <Path
            d="M 0 -1 C -2.5 -4, -2.5 -7, 0 -12 C 2.5 -7, 2.5 -4, 0 -1 Z"
            fill="#FFFDE7"
          />
        </G>

        {/* Right Flame */}
        <G transform="translate(150.5, 42)">
          <Path
            d="M 0 0 C -4 -4, -4 -9, 0 -15 C 4 -9, 4 -4, 0 0 Z"
            fill="url(#flameGrad)"
          />
        </G>
      </Svg>

      {/* Subtle Animated Glow over Center Flame */}
      <Animated.View
        style={[
          styles.glowWrapper,
          {
            transform: [{ scaleY: flameScaleY }],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  glowWrapper: {
    position: 'absolute',
    top: 15,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFE082',
    opacity: 0.22,
  },
});
